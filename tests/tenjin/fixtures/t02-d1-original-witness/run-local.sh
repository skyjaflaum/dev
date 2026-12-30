#!/bin/sh
set -eu
umask 077

fixture=$(CDPATH='' cd -- "$(dirname -- "$0")" && pwd)
root=$(CDPATH='' cd -- "$fixture/../../../.." && pwd)
gateway="$root/workers/tenjin--gateway/workers"
core="$root/workers/tenjin--core/workers"
case "${MINIFLARE_MODULE:-}" in /*) test -r "$MINIFLARE_MODULE";; *) exit 2;; esac
case "${PYTHON:-}" in /*) test -x "$PYTHON";; *) exit 2;; esac
node=$(command -v node)
test "$("$node" --version)" = v26.14.0

scratch=$(mktemp -d)
trap 'rm -rf -- "$scratch"' EXIT
mkdir -p "$scratch/home" "$scratch/tmp" "$scratch/workers/core/migrations" \
    "$scratch/workers/gateway" "$scratch/workers/artifacts"
cp -R "$fixture/scripts" "$fixture/docs" "$scratch/"
cp "$gateway/gateway/index.mjs" "$scratch/workers/gateway/"
cmp "$gateway/observability.mjs" "$core/observability.mjs"
cp "$core/observability.mjs" "$scratch/workers/"
cp "$core/artifacts/grant.mjs" "$scratch/workers/artifacts/"
for module in index tracking registry artifacts; do
    cp "$core/core/$module.mjs" "$scratch/workers/core/"
done
for schema in schema tracking artifacts registry; do
    cp "$core/core/$schema.sql" "$scratch/workers/core/"
done
cp "$core/core/migrations/0004_local_transactions.sql" "$core/core/migrations/0005_lineage.sql" \
    "$scratch/workers/core/migrations/"

cd "$scratch"
env -i PATH="$PATH" HOME="$scratch/home" TMPDIR="$scratch/tmp" LANG=C.UTF-8 TZ=UTC \
    SSL_CERT_FILE="${SSL_CERT_FILE:-}" CLOUDFLARE_TELEMETRY_DISABLED=1 CLOUDFLARE_CF_FETCH_ENABLED=false \
    TENJIN_D1_MODE=local TENJIN_R2_LIVE=0 TENJIN_HOSTED_WEBHOOKS=0 \
    MINIFLARE_MODULE="$MINIFLARE_MODULE" PYTHON="$PYTHON" "$node" scripts/t02-d1/witness.mjs
