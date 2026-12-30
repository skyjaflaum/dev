#!/bin/sh
set -eu
umask 077

fail() {
    printf '%s\n' "$1" >&2
    exit 1
}

test "$(uname -s):$(uname -m)" = Linux:aarch64 || fail 'Use a disposable Linux ARM64 guest.'
test "$(id -u)" != 0 || fail 'Run the fixture as an unprivileged guest user.'
test "$(ls -1 /sys/class/net)" = lo || fail 'The guest must have only the loopback interface.'
test "$(node --version)" = v26.14.0 || fail 'Use Node v26.14.0.'
pg_bin=${AETHERSPRITE_FIXTURE_PG_BIN:?Set the absolute PostgreSQL 16.14 bin directory}
cache=${AETHERSPRITE_FIXTURE_NPM_CACHE:?Set the absolute offline npm cache directory}
case "$pg_bin:$cache" in
    /*:/*) ;;
    *) fail 'The PostgreSQL and npm inputs must be absolute paths.' ;;
esac
test -d "$cache/_cacache" && test ! -L "$cache/_cacache" || fail 'The supplied npm cache is incomplete.'
special_cache_entry=$(find "$cache/_cacache" ! -type d ! -type f -print -quit)
test -z "$special_cache_entry" || fail 'The npm cache must contain only directories and regular files.'
"$pg_bin/postgres" --version | grep -Eq '^postgres \(PostgreSQL\) 16\.14([[:space:]]|$)' || fail 'Use PostgreSQL 16.14.'

fixture=$(CDPATH='' cd -- "$(dirname -- "$0")" && pwd -P)
node_bin=$(command -v node)
npm_bin=$(command -v npm)
tool_path=$(dirname -- "$node_bin"):$(dirname -- "$npm_bin"):/usr/bin:/bin
work=$(mktemp -d /tmp/aet-joined-postgres.XXXXXXXX)
data="$work/data"
port=55432

cleanup() {
    status=$?
    trap - EXIT HUP INT TERM
    if test -e "$data/postmaster.pid"; then
        if ! "$pg_bin/pg_ctl" -w -t 15 -D "$data" -m fast stop > "$work/pg-stop.log" 2>&1 ||
           test -e "$data/postmaster.pid"; then
            printf 'The fixture database requires cleanup in %s\n' "$work" >&2
            exit 1
        fi
    fi
    rm -rf -- "$work"
    if test "$status" = 0; then
        printf '%s\n' 'AET_JOINED_FIXTURE_SCRATCH_REMOVED'
    fi
    exit "$status"
}
trap cleanup EXIT
trap 'exit 130' INT
trap 'exit 143' TERM
trap 'exit 129' HUP

mkdir "$work/home" "$work/tmp" "$work/cache" "$work/socket"
export HOME="$work/home" TMPDIR="$work/tmp" LC_ALL=C.UTF-8 TZ=UTC
unset PGDATA PGHOST PGHOSTADDR PGPORT PGDATABASE PGUSER PGPASSWORD PGPASSFILE PGOPTIONS PGSERVICE PGSERVICEFILE
cp -R -P -- "$cache/_cacache" "$work/cache/_cacache"
: > "$work/user-npmrc"
: > "$work/global-npmrc"

isolated() {
    env -i PATH="$tool_path" HOME="$work/home" TMPDIR="$work/tmp" LANG=C.UTF-8 TZ=UTC \
        CI=1 NO_COLOR=1 NO_UPDATE_NOTIFIER=1 CLOUDFLARE_TELEMETRY_DISABLED=1 CLOUDFLARE_CF_FETCH_ENABLED=false \
        WRANGLER_SEND_METRICS=false npm_config_cache="$work/cache" npm_config_offline=true \
        npm_config_userconfig="$work/user-npmrc" npm_config_globalconfig="$work/global-npmrc" "$@"
}

run_step() {
    phase=$1
    shift
    "$@" > "$work/$phase.log" 2>&1 || fail "Fixture stopped during $phase."
}

project=$(isolated "$node_bin" "$fixture/prepare-joined.mjs")
case "$project" in
    "$work/tmp/"*) ;;
    *) fail 'The projected test directory escaped fixture scratch.' ;;
esac
cd "$project/experiments/outbound-hosted"
run_step dependencies isolated timeout -k 5 60 "$npm_bin" ci --offline --ignore-scripts --no-audit --no-fund
run_step dry-build isolated timeout -k 5 60 "$npm_bin" run build

openssl rand -hex 20 > "$work/password"
run_step certificate openssl req -x509 -newkey rsa:2048 -nodes -days 1 \
    -subj /CN=receiver.example.invalid -addext subjectAltName=DNS:receiver.example.invalid,IP:127.0.0.1 \
    -keyout "$work/fixture-key.pem" -out "$work/fixture-cert.pem"
run_step db-init "$pg_bin/initdb" -D "$data" --username=fixture --pwfile="$work/password" \
    --auth=scram-sha-256 --encoding=UTF8 --locale=C.UTF-8
run_step db-start "$pg_bin/pg_ctl" -w -t 20 -D "$data" \
    -o "-p $port -h 127.0.0.1 -k $work/socket -c unix_socket_permissions=0700 -c jit=off" \
    -l "$work/postgres.log" start
password=$(cat "$work/password")

psql_fixture() {
    PGPASSWORD="$password" "$pg_bin/psql" -X -w -v ON_ERROR_STOP=1 -h 127.0.0.1 -p "$port" -U fixture "$@"
}

run_step fixture-databases psql_fixture -d postgres -c 'CREATE DATABASE origin' -c 'CREATE DATABASE receiver'
run_step joined isolated timeout -k 5 80 env \
    AETHERSPRITE_FIXTURE_PORT="$port" AETHERSPRITE_FIXTURE_PASSWORD="$password" \
    AETHERSPRITE_FIXTURE_KEY="$work/fixture-key.pem" AETHERSPRITE_FIXTURE_CERT="$work/fixture-cert.pem" \
    "$node_bin" --test --test-reporter=tap local-smoke.test.mjs
if ! grep -qx '# tests 5' "$work/joined.log" || ! grep -qx '# pass 5' "$work/joined.log"; then
    fail 'The original fixture test totals differ.'
fi
for case_name in \
    'separate login grants and bounded scoped admission with atomic rollback' \
    'actual Queue handler delivers byte-exact signed JSON and ignores duplicate hints' \
    'independent Cron repairs a lost hint and a lost acknowledgment with one binary effect' \
    'an unavailable pinned version leaves the original obligation pending recovery'; do
    grep -Eq "^[[:space:]]+ok [0-9]+ - $case_name\$" "$work/joined.log" || fail 'An original fixture assertion group is missing.'
done

targets="'02000000-0000-4000-8000-000000000002','02000000-0000-4000-8000-000000000004','02000000-0000-4000-8000-000000000005'"
succeeded=$(psql_fixture -At -d origin -c "SELECT count(*) FROM attempt WHERE event_id IN ($targets) AND state='succeeded'")
rollback=$(psql_fixture -At -d origin -c "SELECT count(*) FROM event WHERE event_id='02000000-0000-4000-8000-000000000009'")
published=$(psql_fixture -At -d origin -c "SELECT count(*) FROM outbox JOIN attempt ON outbox.attempt_id=attempt.id WHERE attempt.event_id IN ($targets) AND outbox.published_at IS NOT NULL")
effects=$(psql_fixture -At -d receiver -c "SELECT count(*) FROM effect WHERE event_id IN ($targets)")
test "$succeeded:$rollback:$published:$effects" = 3:0:3:3 || fail 'The independent PostgreSQL readback differs.'
printf '%s\n' 'AET_SQL_READBACK succeeded_attempts=3 rolled_back_events=0 published_outbox=3 receiver_effects=3'
printf '%s\n' 'AET_JOINED_FIXTURE_OK'
