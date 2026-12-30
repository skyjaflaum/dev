# Deja Probe HTTP-monitor fixture

This local unit fixture uses the exact Deja HTTP assertion and result evaluator, its nineteen original tests, and two shared support modules from `aRustyDev/status` at `1d04ccca2b7407f7c498922dc1eb4970f8998972`. The Probe and CAS owners share the evaluator. The endpoint configuration and API assertion owners retain their production modules. The copies here provide the original source layout for the unit fixture.

The test source filename ends in `.fixture.ts` so the repository's default Node discovery leaves this explicit esbuild replay to the reviewer. The bytes are the original `apps/probe/test/http-monitor.test.ts`. The original MIT [license](LICENSE) and [BetterStatusPage notice](THIRD_PARTY_LICENSE_BetterStatusPage) are preserved.

Deja PoC keeps Probe deferred. This fixture contains only the HTTP evaluator and local test inputs. The Probe entrypoint, scheduled paths, storage and delivery integration, CAS Worker, Wrangler configurations and runtime bindings stay outside the fixture.

## Local replay

Run this from the fixture directory with Node.js 26.14.0 and the already installed esbuild 0.28.2. Set `PROBE_ESBUILD` to that executable's absolute path. The bundle is temporary, and the test process runs with an empty environment and permissions restricted to the bundle and [network guard](no-network.mjs).

```sh
(
  set -eu
  umask 077
  : "${PROBE_ESBUILD:?Set PROBE_ESBUILD to the local esbuild 0.28.2 executable}"
  fixture=$(pwd -P)
  test "$(env -i "$PROBE_ESBUILD" --version)" = 0.28.2
  test "$(node --version)" = v26.14.0
  scratch_spelling=$(mktemp -d)
  scratch=$(cd "$scratch_spelling" && pwd -P)
  trap 'rm -f -- "$scratch/unit.mjs"; rmdir -- "$scratch"' EXIT
  trap 'exit 130' HUP INT TERM
  env -i "$PROBE_ESBUILD" apps/probe/test/http-monitor.fixture.ts \
    --bundle --platform=node --format=esm --target=node26 \
    --tsconfig-raw='{"compilerOptions":{}}' --outfile="$scratch/unit.mjs" --log-level=warning
  env -i "$(command -v node)" --permission \
    --allow-fs-read="$scratch/unit.mjs" --allow-fs-read="$fixture/no-network.mjs" \
    --import "$fixture/no-network.mjs" "$scratch/unit.mjs"
)
```

The expected result is nineteen passed tests with zero ambient fetch calls. The tests use injected responses and exercise HTTP policy and assertion behavior. The Deja Probe disabled-state and OBS-v1 gates use separate evidence, including live grant absence and automatic redaction where applicable.
