#!/usr/bin/env bash
set -euo pipefail
here="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
# shellcheck source=assert.sh
source "$here/assert.sh"
script="$here/../../scripts/neon-setup.sh"
export FAKE_STATE NEONCTL_BIN="$here/fakes/neonctl" CURL_BIN="$here/fakes/curl" NEON_API_KEY=test-key
FAKE_STATE="$(mktemp -d)"
trap 'rm -rf "$FAKE_STATE"' EXIT

echo "neon-setup: ensure creates everything once"
run_cmd "$script" ensure staging
assert_status "$RC" 0 "ensure succeeds"
calls="$(cat "$FAKE_STATE/calls.log")"
assert_contains "$calls" "projects create --name spicedb-cf-staging --region-id aws-us-east-2 --pg-version 17" "creates the staging project"
assert_contains "$calls" "roles create --project-id proj-123 --name spicedb_app" "creates the app role"
assert_contains "$calls" "databases create --project-id proj-123 --name spicedb --owner-name spicedb_app" "creates the database"
patch="$(cat "$FAKE_STATE/patch-body.json")"
assert_eq "$(jq -r .endpoint.suspend_timeout_seconds <<<"$patch")" "300" "staging may scale to zero"
assert_eq "$(jq -r .endpoint.settings.pg_settings.track_commit_timestamp <<<"$patch")" "on" "enables track_commit_timestamp"
assert_contains "$(cat "$FAKE_STATE/calls.log")" "/endpoints/ep-rw/suspend" "restarts compute so settings apply"
assert_not_contains "$(cat "$FAKE_STATE/calls.log")" "ep-ro" "never touches the read-only endpoint"

echo "neon-setup: ensure is idempotent"
: >"$FAKE_STATE/calls.log"
run_cmd "$script" ensure staging
assert_status "$RC" 0 "second ensure succeeds"
assert_not_contains "$(cat "$FAKE_STATE/calls.log")" "projects create" "does not recreate the project"
assert_not_contains "$(cat "$FAKE_STATE/calls.log")" "roles create" "does not recreate the role"
assert_not_contains "$(cat "$FAKE_STATE/calls.log")" "databases create" "does not recreate the database"

echo "neon-setup: production never scales to zero"
rm -f "$FAKE_STATE/project" "$FAKE_STATE/roles" "$FAKE_STATE/dbs"
run_cmd "$script" ensure production
assert_eq "$(jq -r .endpoint.suspend_timeout_seconds <"$FAKE_STATE/patch-body.json")" "-1" "production suspend timeout is -1"
assert_contains "$(cat "$FAKE_STATE/project")" "spicedb-cf-production" "uses a separate project per environment"

echo "neon-setup: a rejected compute patch only warns"
FAKE_NEON_REJECT_PATCH=1 run_cmd "$script" ensure production
assert_status "$RC" 0 "still succeeds"
assert_contains "$ERR" "Watch API stays disabled" "explains the consequence"

echo "neon-setup: connstr"
run_cmd "$script" connstr production
assert_eq "$OUT" "postgresql://spicedb_app:pw@ep-cool-123.us-east-2.aws.neon.tech/spicedb?sslmode=require" "strips channel_binding, keeps sslmode"
FAKE_CONNSTR='postgresql://u:p@ep-x.neon.tech/db?channel_binding=require&sslmode=require' run_cmd "$script" connstr production
assert_eq "$OUT" "postgresql://u:p@ep-x.neon.tech/db?sslmode=require" "strips a leading channel_binding"
FAKE_CONNSTR='postgresql://u:p@ep-x-pooler.neon.tech/db?sslmode=require' run_cmd "$script" connstr production
assert_status "$RC" 1 "refuses a pooled host"
assert_contains "$ERR" "direct endpoint" "says why"

echo "neon-setup: input validation"
run_cmd "$script" ensure qa
assert_status "$RC" 1 "rejects unknown environments"
(unset NEON_API_KEY; run_cmd "$script" ensure staging; assert_status "$RC" 1 "requires NEON_API_KEY")
DRY_RUN=1 NEON_API_KEY="" run_cmd "$script" ensure staging
assert_status "$RC" 0 "dry run needs no credentials"
assert_contains "$ERR" "dry-run" "dry run says what it would do"
finish
