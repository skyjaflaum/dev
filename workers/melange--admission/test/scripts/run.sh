#!/usr/bin/env bash
# Run every shell test. Exit non-zero if any fails.
set -uo pipefail
here="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
status=0
for test in "$here"/*.test.sh; do
  printf '\n### %s\n' "$(basename "$test")"
  bash "$test" || status=1
done
exit "$status"
