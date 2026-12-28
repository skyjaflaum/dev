#!/bin/sh

set -eu
umask 077

fail() {
  printf '%s\n' "authority-idempotency: $*" >&2
  exit 1
}

case ${AUTHORITY_ESBUILD-} in
  '') fail 'set AUTHORITY_ESBUILD to the absolute esbuild 0.28.2 executable path' ;;
  /*) ;;
  *) fail 'AUTHORITY_ESBUILD must be an absolute path' ;;
esac
[ -x "$AUTHORITY_ESBUILD" ] || fail 'AUTHORITY_ESBUILD is not executable'

node=$(command -v node 2>/dev/null || true)
[ -n "$node" ] || fail 'node was not found on PATH'
case $node in
  /*) ;;
  *) fail 'node resolved to a non-absolute path' ;;
esac
[ -x "$node" ] || fail 'node is not executable'

esbuild_version=$(env -i "$AUTHORITY_ESBUILD" --version) || fail 'esbuild version check failed'
[ "$esbuild_version" = 0.28.2 ] || fail "expected esbuild 0.28.2, got $esbuild_version"
node_version=$(env -i "$node" --version) || fail 'node version check failed'
[ "$node_version" = v26.14.0 ] || fail "expected Node v26.14.0, got $node_version"

script_path=$0
case $script_path in
  /*) ;;
  *) script_path=$PWD/$script_path ;;
esac
script_dir=$(CDPATH= cd -P "$(dirname "$script_path")" 2>/dev/null && pwd -P) || fail 'cannot resolve physical fixture directory'
fixture=$script_dir

scratch_spelling=
scratch=
cleanup() {
  status=$?
  trap - 0 HUP INT TERM
  if [ -n "$scratch" ]; then
    rm -f "$scratch/unit.mjs" || { [ "$status" -ne 0 ] || status=1; }
    rmdir "$scratch" || { [ "$status" -ne 0 ] || status=1; }
  elif [ -n "$scratch_spelling" ]; then
    rmdir "$scratch_spelling" || { [ "$status" -ne 0 ] || status=1; }
  fi
  exit "$status"
}
trap cleanup 0
trap 'exit 129' HUP
trap 'exit 130' INT
trap 'exit 143' TERM

scratch_spelling=$(mktemp -d "${TMPDIR:-/tmp}/authority-idempotency.XXXXXX") || fail 'cannot create private scratch directory'
scratch=$(CDPATH= cd -P "$scratch_spelling" 2>/dev/null && pwd -P) || fail 'cannot canonicalize private scratch directory'
[ -d "$scratch" ] || fail 'canonical scratch directory is unavailable'

env -i "$AUTHORITY_ESBUILD" "$fixture/apps/worker/test/idempotency.fixture.ts" \
  --bundle --platform=node --format=esm --target=node26 \
  --tsconfig-raw='{"compilerOptions":{}}' --outfile="$scratch/unit.mjs" --log-level=warning
env -i "$node" --permission \
  --allow-fs-read="$scratch/unit.mjs" --allow-fs-read="$fixture/no-network.mjs" \
  --import "$fixture/no-network.mjs" "$scratch/unit.mjs"
