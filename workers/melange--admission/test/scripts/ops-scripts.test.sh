#!/usr/bin/env bash
# spicedb-version.sh, migrate.sh and push-secrets.sh
set -euo pipefail
here="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
# shellcheck source=assert.sh
source "$here/assert.sh"
repo="$here/../.."

sandbox="$(mktemp -d)"
trap 'rm -rf "$sandbox"' EXIT
export FAKE_STATE="$sandbox/state"
mkdir -p "$FAKE_STATE" "$sandbox/project/scripts"
cp -R "$repo/scripts/." "$sandbox/project/scripts/"
cp "$repo/wrangler.jsonc" "$repo/versions.env" "$sandbox/project/"
ln -s "$repo/node_modules" "$sandbox/project/node_modules"
export PATH="$here/fakes:$PATH"
digest="sha256:$(printf 'c%.0s' {1..64})"
version_script="$sandbox/project/scripts/spicedb-version.sh"

echo "spicedb-version"
run_cmd "$version_script" show
assert_contains "$OUT" "v1.57.1" "shows the version"
assert_contains "$OUT" "<not pinned>" "shows an unpinned digest"
run_cmd "$version_script" pin
assert_status "$RC" 0 "pin succeeds"
assert_contains "$(cat "$sandbox/project/versions.env")" "SPICEDB_IMAGE_DIGEST=$digest" "records the digest"
assert_contains "$(cat "$sandbox/project/versions.env")" "SPICEDB_VERSION=v1.57.1" "leaves the version alone"
run_cmd "$version_script" bump v1.58.0
assert_status "$RC" 0 "bump succeeds"
assert_contains "$(cat "$sandbox/project/versions.env")" "SPICEDB_VERSION=v1.58.0" "records the new version"
assert_contains "$(grep -c '^SPICEDB_VERSION=' "$sandbox/project/versions.env")" "1" "does not duplicate keys"
run_cmd "$version_script" bump 1.58
assert_status "$RC" 1 "rejects malformed versions"
run_cmd "$version_script" latest
assert_eq "$OUT" "v9.9.9" "reads the latest release tag"

echo "migrate"
migrate="$sandbox/project/scripts/migrate.sh"
export SPICEDB_DATASTORE_CONN_URI="postgres://u:secretpw@ep-x.us-east-2.aws.neon.tech/spicedb?sslmode=require"
run_cmd "$migrate" staging
assert_status "$RC" 0 "migrates with a direct URI"
run_log="$(cat "$FAKE_STATE/run.log")"
assert_contains "$run_log" "datastore migrate head" "runs the migrate command"
assert_contains "$run_log" "authzed/spicedb@$digest" "uses the pinned image"
assert_not_contains "$run_log" "secretpw" "never passes the URI on the command line"
SPICEDB_DATASTORE_CONN_URI="postgres://u:p@ep-x-pooler.us-east-2.aws.neon.tech/spicedb" run_cmd "$migrate" staging
assert_status "$RC" 1 "refuses the pooler"
SPICEDB_DATASTORE_CONN_URI="mysql://x" run_cmd "$migrate" staging
assert_status "$RC" 1 "refuses non-postgres URIs"
(unset SPICEDB_DATASTORE_CONN_URI; run_cmd "$migrate" staging; assert_status "$RC" 1 "requires the URI")

echo "push-secrets"
secrets="$sandbox/project/scripts/push-secrets.sh"
export GATEWAY_API_KEYS="key-one-0123456789,key-two-0123456789" SPICEDB_GRPC_PRESHARED_KEY="preshared"
run_cmd "$secrets" staging
assert_status "$RC" 0 "uploads secrets"
assert_eq "$(jq -r .GATEWAY_API_KEYS <"$FAKE_STATE/secrets.json")" "key-one-0123456789,key-two-0123456789" "sends the gateway keys"
assert_eq "$(jq -r .SPICEDB_DATASTORE_CONN_URI <"$FAKE_STATE/secrets.json")" "$SPICEDB_DATASTORE_CONN_URI" "sends the datastore URI"
assert_eq "$(cat "$FAKE_STATE/secrets.mode")" "600" "temp file is mode 600"
assert_not_contains "$(cat "$FAKE_STATE/calls.log")" "secretpw" "secret values never appear in argv"
(unset GATEWAY_API_KEYS; run_cmd "$secrets" staging; assert_status "$RC" 1 "requires every secret"; assert_contains "$ERR" "GATEWAY_API_KEYS" "names the missing one")
SPICEDB_DATASTORE_CONN_URI="postgres://u:p@ep-x-pooler.neon.tech/db" run_cmd "$secrets" staging
assert_status "$RC" 1 "refuses a pooler URI"
finish
