#!/bin/sh
set -eu
umask 077
scratch=$(mktemp -d "${TMPDIR:-/tmp}/skyaflaum-courier-scan.XXXXXXXX")
scratch=$(CDPATH='' cd "$scratch" && pwd -P)
trap 'rmdir "$scratch"' EXIT
scan="$PWD/upstream/src/workers/kratos"
env -i TMPDIR="$scratch" "$(command -v node)" --permission \
    --allow-fs-read="$scan" --allow-fs-read="$scratch" --allow-fs-write="$scratch" \
    "$scan/courier-scan.test.mjs"
