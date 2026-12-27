#!/usr/bin/env bash
# Modified by Skyaflaum on 2026-12-27. See README.md and LICENSE.
set -euo pipefail

toolchain="$(python3 -I - "$TOOLCHAIN_FILE" <<'PY'
import re
import sys
import tomllib

try:
    with open(sys.argv[1], "rb") as file:
        config = tomllib.load(file)
except (OSError, ValueError) as error:
    raise SystemExit(f"Cannot read pinned Rust toolchain: {error}") from None

table = config.get("toolchain", {})
channel = table.get("channel") if isinstance(table, dict) else None
if not isinstance(channel, str) or not re.fullmatch(r"[0-9]+\.[0-9]+\.[0-9]+", channel):
    raise SystemExit("The Rust channel must be an exact MAJOR.MINOR.PATCH version.")
print(channel)
PY
)"

arguments=(toolchain install "$toolchain" --profile minimal)
for flag in target component; do
    if [[ "$flag" == target ]]; then
        value="$RUST_TARGETS"
    else
        value="$RUST_COMPONENTS"
    fi
    if [[ -z "$value" ]]; then
        continue
    fi
    if [[ ! "$value" =~ ^[a-zA-Z0-9][a-zA-Z0-9_-]*(,[a-zA-Z0-9][a-zA-Z0-9_-]*)*$ ]]; then
        printf 'Invalid comma-separated Rust %s list.\n' "$flag" >&2
        exit 1
    fi
    IFS=, read -r -a entries <<< "$value"
    for entry in "${entries[@]}"; do
        arguments+=("--$flag=$entry")
    done
done
rustup "${arguments[@]}"
printf 'toolchain=%s\n' "$toolchain" >> "$GITHUB_OUTPUT"
