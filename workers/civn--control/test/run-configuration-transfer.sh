#!/bin/sh
set -eu
fail() { printf '%s\n' "run-configuration-transfer: $*" >&2; exit 1; }
[ "$#" -eq 0 ] || fail "this command accepts no arguments"
script_dir=$(CDPATH= cd -P -- "$(dirname -- "$0")" && pwd -P)
worker_dir=$(CDPATH= cd -P -- "$script_dir/.." && pwd -P)
migrations_dir=$(CDPATH= cd -P -- "$worker_dir/migrations" && pwd -P)
[ "$script_dir" = "$worker_dir/test" ] || fail "test directory path mismatch"
[ "$migrations_dir" = "$worker_dir/migrations" ] || fail "migrations directory must be physical and inside the worker"
case "$worker_dir$migrations_dir$script_dir" in *'*'*) fail "wildcard character in physical path is unsafe for Node read permissions" ;; esac
runner="$script_dir/run-configuration-transfer.mjs"
fixture="$script_dir/configuration-transfer.fixture.mjs"
for file in "$runner" "$fixture"; do
  [ -f "$file" ] && [ ! -L "$file" ] || fail "expected regular non-symlink file: $file"
  [ "$(cd -P -- "$(dirname -- "$file")" && pwd -P)/$(basename -- "$file")" = "$file" ] || fail "non-physical file path rejected: $file"
done
for name in 0001_control.sql 0002_managed_runs.sql 0007_configuration_versions.sql 0010_identity.sql 0015_configuration_identity_fence.sql 0018_deleted_workspaces.sql 0021_configuration_transfers.sql; do
  file="$migrations_dir/$name"
  [ -f "$file" ] && [ ! -L "$file" ] || fail "expected regular non-symlink SQL file: $file"
  [ "$(cd -P -- "$(dirname -- "$file")" && pwd -P)/$(basename -- "$file")" = "$file" ] || fail "non-physical SQL path rejected: $file"
done
node_cmd=$(command -v node) || fail "Node is unavailable"
node_bin=$(CDPATH= cd -P -- "$(dirname -- "$node_cmd")" && printf '%s/%s\n' "$PWD" "$(basename -- "$node_cmd")")
node_version=$(env -i "$node_bin" --version) || fail "Node version check failed"
[ "$node_version" = "v26.14.0" ] || fail "requires Node 26.14.0, found $node_version"
[ -n "${CIVN_ESBUILD:-}" ] || fail "set CIVN_ESBUILD to the absolute locked native esbuild executable"
case "$CIVN_ESBUILD" in /*) ;; *) fail "CIVN_ESBUILD must be absolute" ;; esac
[ -x "$CIVN_ESBUILD" ] && [ -f "$CIVN_ESBUILD" ] || fail "CIVN_ESBUILD must be an executable regular file"
case "$CIVN_ESBUILD" in */node_modules/@esbuild/*/bin/esbuild) ;; *) fail "CIVN_ESBUILD must be the installed platform-native @esbuild binary, not a shim" ;; esac
esbuild_version=$(env -i "$CIVN_ESBUILD" --version) || fail "esbuild version check failed"
[ "$esbuild_version" = "0.27.7" ] || fail "CIVN_ESBUILD must report version 0.27.7"
bundle_dir=$(mktemp -d "${TMPDIR:-/tmp}/civn-transfer.XXXXXXXX") || fail "could not create private bundle directory"
cleanup() { rm -rf -- "$bundle_dir"; }
trap cleanup 0
trap 'exit 129' HUP
trap 'exit 130' INT
trap 'exit 143' TERM
bundle_dir=$(CDPATH= cd -P -- "$bundle_dir" && pwd -P)
bundle="$bundle_dir/configuration-transfer.mjs"
case "$bundle" in *'*'*) fail "wildcard character in bundle path is unsafe for Node read permissions" ;; esac
cd "$worker_dir"
env -i "$CIVN_ESBUILD" "$worker_dir/src/configuration-transfer.ts" --bundle --format=esm --platform=node --outfile="$bundle"
[ -f "$bundle" ] && [ ! -L "$bundle" ] || fail "compiled bundle must be a regular, non-symlink file"
env -i "$node_bin" --permission \
  "--allow-fs-read=$runner" "--allow-fs-read=$fixture" "--allow-fs-read=$bundle" \
  "--allow-fs-read=$migrations_dir/0001_control.sql" "--allow-fs-read=$migrations_dir/0002_managed_runs.sql" \
  "--allow-fs-read=$migrations_dir/0007_configuration_versions.sql" "--allow-fs-read=$migrations_dir/0010_identity.sql" \
  "--allow-fs-read=$migrations_dir/0015_configuration_identity_fence.sql" "--allow-fs-read=$migrations_dir/0018_deleted_workspaces.sql" \
  "--allow-fs-read=$migrations_dir/0021_configuration_transfers.sql" "$runner" "$bundle"
