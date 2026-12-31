# Deja Authority bounded-body fixture

This local unit fixture preserves the Operations-side idempotency helper and its original bounded-body test from `aRustyDev/status` at `1d04ccca2b7407f7c498922dc1eb4970f8998972`. The existing module has no imports. It is used in the Operations request path before shared D1 mutation. This fixture exercises the body-size limit, stalled-stream deadlines and cancellation using synthetic streams. The test path ends in `.fixture.ts` to keep the esbuild replay explicit, and its original bytes are unchanged. The original [MIT license](LICENSE) and [BetterStatusPage notice](THIRD_PARTY_LICENSE_BetterStatusPage) are preserved.

Authority remains embedded in Operations. This fixture carries no D1 transaction implementation, application handler, identity issuer, frontend, runtime bindings or deployment configuration. Machine Intake remains deferred under its separate draft-only contract.

## Local replay

Run from this fixture directory using Node.js 26.14.0 and the already installed esbuild 0.28.2. Set `AUTHORITY_ESBUILD` to the executable's absolute path. esbuild bundles the exact module and test into temporary scratch. The existing test runs with Node permissions denying network and application writes.

```sh
(
  set -eu
  umask 077
  : "${AUTHORITY_ESBUILD:?Set AUTHORITY_ESBUILD to local esbuild 0.28.2}"
  fixture=$(pwd -P)
  test "$(env -i "$AUTHORITY_ESBUILD" --version)" = 0.28.2
  test "$(node --version)" = v26.14.0
  scratch_spelling=$(mktemp -d)
  scratch=$(cd "$scratch_spelling" && pwd -P)
  trap 'rm -f -- "$scratch/unit.mjs"; rmdir -- "$scratch"' EXIT
  trap 'exit 130' HUP INT TERM
  env -i "$AUTHORITY_ESBUILD" apps/worker/test/idempotency.fixture.ts \
    --bundle --platform=node --format=esm --target=node26 \
    --tsconfig-raw='{"compilerOptions":{}}' --outfile="$scratch/unit.mjs" --log-level=warning
  env -i "$(command -v node)" --permission \
    --allow-fs-read="$scratch/unit.mjs" --allow-fs-read="$fixture/no-network.mjs" \
    --import "$fixture/no-network.mjs" "$scratch/unit.mjs"
)
```

Expect one passing test covering oversized, stalled and cloned-stalled streams and zero ambient fetch calls. Authority's D1 guard, commit and projection and Machine Intake's scoped draft intake have separate OBS-v1 requirements.
