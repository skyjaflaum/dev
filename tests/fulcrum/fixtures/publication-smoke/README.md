# Fulcrum publication smoke fixture

This opt-in integration test exercises the Fulcrum API publication operation with Catalog claims, Facts storage, Capture, and a synthetic local Flagship provider. It uses the original cflag assertions and synthetic identities. [Original publication script](../../../../workers/fulcrum--api/upstream/scripts/publication-smoke.mjs)

The assembler verifies the already migrated API, Fixture, SDK, and ReportRunner inputs in place and copies them into their original cflag paths. It also restores the seven pinned support files under their original names in the disposable directory. The exact cflag package lock lives there alongside the original launcher and local Worker composition. Ordinary monorepo checks use the API workspace's telemetry and inference tests. [Input pins](input-pins.json) · [Fulcrum API instructions](../../../../workers/fulcrum--api/README.md) · [MIT license](../../../../workers/fulcrum--api/LICENSE)

## Assemble the fixture

From the monorepo root, create a new owner-only scratch directory and assemble the 31 verified files. This step uses Python 3.11 or newer and can run without a guest or package tools.

```sh
umask 077
scratch=$(mktemp -d /tmp/fulcrum-publication.XXXXXXXX)
scratch=$(cd "$scratch" && pwd -P)
python3 -I -B tests/fulcrum/fixtures/publication-smoke/prepare-publication.py "$scratch/cflag"
```

Pass `--npm-cache /absolute/path/to/cache` to the same command in a fresh scratch directory to verify all 58 historical Linux ARM64 archives before it creates the donor tree. A missing archive is reported with its exact dependency and locked version. The assembler makes no network requests and installs no tools.

## Run the original smoke

Run under the reviewed zero-NIC Linux ARM64 fixture supervisor with an isolated, disposable unprivileged account. Keep only loopback available and ports 18794 and 18795 free. Supply Node 26.14.0, npm 11.21.3, the reviewed libatomic input, and an owned writable cache populated from the 58 pinned archives. Use the `--npm-cache` preflight during assembly.

Set `node_bin` to the pinned Node toolchain's absolute `bin` directory and `npm_cache` to that verified owned cache. With the source reassembled as `"$scratch/cflag"`, use short-lived home and temporary directories outside the monorepo.

```sh
mkdir -m 700 "$scratch/home" "$scratch/tmp"
cd "$scratch/cflag"
run_fixture() {
    env -i PATH="$node_bin:/usr/bin:/bin" HOME="$scratch/home" TMPDIR="$scratch/tmp" \
        XDG_CONFIG_HOME="$scratch/home" LANG=C.UTF-8 CI=1 TZ=UTC NO_UPDATE_NOTIFIER=1 \
        CLOUDFLARE_TELEMETRY_DISABLED=1 WRANGLER_SEND_METRICS=false \
        npm_config_cache="$npm_cache" npm_config_offline=true \
        npm_config_userconfig=/dev/null npm_config_globalconfig=/dev/null "$@"
}
run_fixture timeout -k 4 60 npm ci --offline --ignore-scripts --no-audit --no-fund
run_fixture timeout -k 5 90 npm run smoke:publication
```

The lock pins cf 1.0.0-rc.7, Vite 8.4.0, Miniflare 5.20261127.1-beta, Workerd 1.20261127.1 and JOSE 6.2.19. The original harness supplies a loopback provider, enables its synthetic failure injection, and gives the server and local registry unique state. Preserve the original working directory throughout the replay.

Expect exit zero and `PASS publication intent, ledger, reconciliation, conflict, lease fencing and launch warning`. The assertions cover durable intent and Facts ledger before the provider write, a lost response followed by restart and confirmation without a second create, replay and confirmed capture, missing and conflicting publication, the launch-warning boundary, stale-lease fencing and isolation between environments. The supervisor must independently verify both ports closed and no fixture-owned process, temporary cflag state, or disposable account remaining. Remove only the owned scratch after readback. A guest timeout or ambiguous teardown is a failed replay.

The fixture has no deployment entry point. A successful local replay does not complete API, Catalog, Facts, or Capture OBS-v1.
