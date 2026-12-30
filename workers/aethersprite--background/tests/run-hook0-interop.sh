#!/usr/bin/env bash
set -euo pipefail

worker=$(cd -- "$(dirname -- "${BASH_SOURCE[0]}")/.." && pwd -P)
node_bin=$(command -v node)
test "$("$node_bin" --version)" = v26.14.0
case "$(rustc --version)" in
    'rustc 1.100.1 '*) ;;
    *) printf 'Hook0 interop requires Rust 1.100.1\n' >&2; exit 1 ;;
esac

platform=$(uname -s):$(uname -m)
case "$platform" in
    Linux:x86_64)
        esbuild_platform=linux-x64
        esbuild_sha512=baa64c4cbaffcd1fde7788c81a7c122e468798f8ce8c9be79ba4d5562b406b4f122d2f59d1533cc08471ee059b241e7f279e18b883089c3aae5b262f40b66483
        isolate=(sudo -n unshare --net --setgid "$(id -g)" --setuid "$(id -u)" --)
        ;;
    Darwin:arm64)
        esbuild_platform=darwin-arm64
        esbuild_sha512=377ce5fa5c470a27e022570c50fe74d7a11291e4232e3ffde7d471c4d608b61220f82407227ba316e5de59b58c8274e8e1ca795d51ea14f9a9caef49eb90b562
        isolate=(/usr/bin/sandbox-exec -p '(version 1)(allow default)(deny network*)')
        ;;
    *) printf 'Unsupported Hook0 interop platform: %s\n' "$platform" >&2; exit 1 ;;
esac
"${isolate[@]}" /usr/bin/true

scratch=$(mktemp -d "${RUNNER_TEMP:-${TMPDIR:-/tmp}}/aethersprite-hook0.XXXXXXXX")
trap 'rm -rf -- "$scratch"' EXIT
mkdir -p "$scratch/probe/hook0" "$scratch/probe/src" "$scratch/tmp"

fetch_pinned() {
    local url=$1 file=$2 bits=$3 digest=$4
    curl --disable --fail --silent --show-error --location --proto '=https' --proto-redir '=https' \
        --retry 2 --max-time 90 --output "$file" "$url"
    printf '%s  %s\n' "$digest" "$file" | shasum -a "$bits" -c -
}

hook0=a86915abad97eab05f237788589ec094e7d7f23a
donor=31fc12fb2298c40de0225a4e637b755150513384
probe_url="https://raw.githubusercontent.com/aRustyDev/cHook0f/$donor/experiments/outbound-local/native"
printf 'Hook0 SDK source %s, Rust driver source %s, esbuild 0.25.12\n' "$hook0" "$donor"
fetch_pinned "https://codeload.github.com/hook0/hook0/tar.gz/$hook0" "$scratch/hook0.tar.gz" 256 \
    f8784fc3f61d1b8d732c41accd02b239106fcee7108a3e4d258b6a621285ec1b
fetch_pinned "$probe_url/Cargo.lock" "$scratch/probe/Cargo.lock" 256 \
    f1616ed80ad8648e8e40192232bc190df32d3ea9fa4c8836ce70c7582ec2e4b5
fetch_pinned "$probe_url/Cargo.toml" "$scratch/probe/Cargo.toml" 256 \
    5e974cf262fc717e20ebf558706639b3868c449c32df98f30db72c06d345e23f
fetch_pinned "$probe_url/src/main.rs" "$scratch/probe/src/main.rs" 256 \
    c392a7271509951f30c5567bcb86de7166b653cbe94321b82f50d06d439d068e
fetch_pinned "https://registry.npmjs.org/@esbuild/$esbuild_platform/-/$esbuild_platform-0.25.12.tgz" \
    "$scratch/esbuild.tgz" 512 "$esbuild_sha512"
tar -xzf "$scratch/hook0.tar.gz" --strip-components=1 -C "$scratch/probe/hook0"
tar -xzf "$scratch/esbuild.tgz" -C "$scratch" package/bin/esbuild
"$scratch/package/bin/esbuild" "$scratch/probe/hook0/clients/typescript/src/index.ts" \
    --bundle --platform=node --format=cjs --outfile="$scratch/hook0-client.cjs"
CARGO_HOME="${CARGO_HOME:-$scratch/cargo}" CARGO_TARGET_DIR="$scratch/target" \
    cargo build --locked --manifest-path "$scratch/probe/Cargo.toml"

rust_probe="$scratch/target/debug/aethersprite-hook0-probe"
shasum -a 256 "$scratch/hook0-client.cjs" "$rust_probe"
case_name='both pinned native verifiers accept canonical secret text for exact JSON and binary'
cd -- "$worker"
"${isolate[@]}" /usr/bin/env -i TMPDIR="$scratch/tmp" \
    HOOK0_TS="$scratch/hook0-client.cjs" HOOK0_RUST="$rust_probe" \
    "$node_bin" --permission --allow-fs-read="$scratch" --allow-fs-read="$worker" --allow-child-process \
    --test --test-isolation=none --test-reporter=tap --test-name-pattern="^$case_name$" \
    experiments/outbound-hosted/dispatch.test.mjs | tee "$scratch/result.tap"

grep -Fx "ok 1 - $case_name" "$scratch/result.tap"
grep -Fx '# tests 1' "$scratch/result.tap"
grep -Fx '# skipped 0' "$scratch/result.tap"
grep -Fx '# Ambient fetch attempts: 0' "$scratch/result.tap"
for payload in JSON binary; do
    grep -Fx "# TypeScript and Rust accepted exact synthetic $payload" "$scratch/result.tap"
    grep -Fx "# TypeScript and Rust rejected altered synthetic $payload" "$scratch/result.tap"
done
