#!/usr/bin/env bash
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
export CLOUDFLARE_ACCOUNT_ID=aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa CLOUDFLARE_API_TOKEN=token
script="$sandbox/project/scripts/mirror-image.sh"
config="$sandbox/project/wrangler.jsonc"
d_up="sha256:$(printf 'e%.0s' {1..64})"

echo "mirror-image: pulls by tag when unpinned, pushes, and records the pushed digest"
run_cmd "$script" staging
assert_status "$RC" 0 "succeeds"
ref="registry.cloudflare.com/aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa/spicedb@sha256:$(printf 'd%.0s' {1..64})"
assert_eq "$OUT" "$ref" "prints the pushed reference"
assert_contains "$(cat "$config")" "$ref" "writes it into wrangler.jsonc"
assert_contains "$(grep -c "$ref" "$config")" "1" "touches exactly one environment"
assert_contains "$ERR" "not pinned" "warns about the mutable tag"
calls="$(cat "$FAKE_STATE/calls.log")"
assert_contains "$calls" "docker pull --platform linux/amd64 authzed/spicedb:v1.57.1" "pulls linux/amd64"
assert_contains "$calls" "containers push spicedb:v1.57.1" "pushes the locally tagged image"

echo "mirror-image: pulls by digest when pinned"
: >"$FAKE_STATE/calls.log"
printf 'SPICEDB_VERSION=v1.57.1\nSPICEDB_IMAGE_DIGEST=%s\n' "$d_up" >"$sandbox/project/versions.env"
run_cmd "$script" production
assert_status "$RC" 0 "succeeds"
assert_contains "$(cat "$FAKE_STATE/calls.log")" "docker pull --platform linux/amd64 authzed/spicedb@$d_up" "pulls the immutable digest"
assert_not_contains "$ERR" "not pinned" "no warning when pinned"

echo "mirror-image: guardrails"
printf 'SPICEDB_VERSION=v1.57.1\nSPICEDB_IMAGE_DIGEST=\n' >"$sandbox/project/versions.env"
REQUIRE_DIGEST=1 run_cmd "$script" staging
assert_status "$RC" 1 "REQUIRE_DIGEST=1 refuses an unpinned image"
assert_contains "$ERR" "spicedb-pin" "tells you how to pin"
FAKE_ARCH=arm64 run_cmd "$script" staging
assert_status "$RC" 1 "refuses a non-amd64 image"
FAKE_REPORTED_VERSION=v1.0.0 run_cmd "$script" staging
assert_status "$RC" 1 "refuses an image that reports the wrong version"
FAKE_PUSH_NO_DIGEST=1 run_cmd "$script" staging
assert_status "$RC" 1 "fails loudly when the digest cannot be read"
assert_contains "$ERR" "images list" "points at the manual fallback"
run_cmd "$script" qa
assert_status "$RC" 1 "rejects unknown environments"
(unset CLOUDFLARE_API_TOKEN; run_cmd "$script" staging; assert_status "$RC" 1 "requires CLOUDFLARE_API_TOKEN")
finish
