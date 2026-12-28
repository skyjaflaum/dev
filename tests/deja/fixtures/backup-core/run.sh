#!/bin/sh

if [ "$#" -ne 0 ]; then
  printf '%s\n' 'Usage: tests/deja/fixtures/backup-core/run.sh' >&2
  exit 64
fi

set -eu

script_dir=$(dirname "$0")
fixture_dir=$(CDPATH= cd -P "$script_dir" && pwd -P)
node_path=$(command -v node)

case "$node_path" in
  /*) ;;
  *) printf '%s\n' 'Error: node must resolve to an absolute executable path' >&2; exit 69 ;;
esac

if [ ! -x "$node_path" ]; then
  printf '%s\n' 'Error: node is not executable' >&2
  exit 69
fi

node_version=$(env -i "$node_path" --version)
if [ "$node_version" != 'v26.14.0' ]; then
  printf '%s\n' "Error: expected Node.js v26.14.0, found $node_version" >&2
  exit 69
fi

exec env -i "$node_path" \
  --permission \
  --allow-fs-read="$fixture_dir/run-selected.mjs" \
  --allow-fs-read="$fixture_dir/no-network.mjs" \
  --allow-fs-read="$fixture_dir/apps/backup/src/core.ts" \
  --allow-fs-read="$fixture_dir/apps/backup/test/backup.fixture.ts" \
  "$fixture_dir/run-selected.mjs"
