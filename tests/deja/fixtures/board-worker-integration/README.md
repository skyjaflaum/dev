# Deja Board browser fixtures

The two opt-in Playwright suites use the Board assets from the pinned Status checkout. The eleven-case Board suite uses intercepted status and management responses. It covers reader access, incident publication and maintenance, Access sign-in recovery, and draft preservation across refreshes and conflicting writes. The separate integration case reaches the staged Shared API Worker and disposable D1. It covers missing assertions, viewer denial, operator draft isolation, public incident publication, and scheduled maintenance.

Run these browser suites separately from ordinary Deja Product CI. The ordinary product checks use the monorepo's standard test discovery.

Use a loopback-only local environment that denies non-loopback IPv4 and IPv6, Node 26.14.0, npm 11.21.3, a populated npm cache, and Chromium headless shell revision 1228 from Playwright 1.61.1. Set absolute paths for `STATUS_CHECKOUT` and `BOARD_CHROMIUM_PATH`. Before running, verify the SHA-256 of the macOS ARM64 headless shell is `11e393326c7d20a7c56641a7c65def33ea9c280da3b0b74cf8563b07989a0ee3`. The Worker integration uses synthetic bindings, a temporary D1 database and an in-process Access fixture. The donor checkout must contain Status commit `1d04ccca2b7407f7c498922dc1eb4970f8998972`.

From the monorepo root, run in a disposable loopback-only sandbox with a clean environment. Verify loopback works and non-loopback TCP and UDP are denied before starting. Use a populated, integrity-checked npm cache with offline installation. The commands assemble the original layout in a fresh scratch directory.

```sh
set -eu
: "${STATUS_CHECKOUT:?Set the absolute Status checkout path}"
: "${BOARD_CHROMIUM_PATH:?Set the verified local Chromium executable path}"
fixture="$PWD/tests/deja/fixtures/board-worker-integration"
staged="$PWD/workers/deja--shared-api/upstream"
scratch=$(mktemp -d)
git -C "$STATUS_CHECKOUT" archive 1d04ccca2b7407f7c498922dc1eb4970f8998972 \
  tsconfig.base.json apps/board/index.html apps/board/package.json \
  apps/board/src apps/board/tsconfig.json apps/board/vite.config.ts \
  | tar -xf - -C "$scratch"
mkdir -p "$scratch/apps/board/tests" "$scratch/apps/worker" \
  "$scratch/apps/probe/src" "$scratch/apps/api/src/workers"
cp "$fixture/package.json" "$fixture/package-lock.json" "$scratch/"
cp "$fixture/playwright.config.ts" "$scratch/apps/board/"
cp "$fixture/board.spec.fixture.ts" "$scratch/apps/board/tests/board.spec.ts"
cp "$fixture/worker-integration.spec.fixture.ts" "$scratch/apps/board/tests/worker-integration.spec.ts"
cp -R "$staged/apps/worker/src" "$staged/apps/worker/migrations" "$scratch/apps/worker/"
cp "$staged/apps/probe/src/http-monitor.ts" "$scratch/apps/probe/src/"
cp "$staged/apps/api/src/workers/assertionRules.ts" "$scratch/apps/api/src/workers/"
npm --prefix "$scratch" ci --offline --ignore-scripts --no-audit --no-fund
PLAYWRIGHT_SKIP_BROWSER_DOWNLOAD=1 BOARD_CHROMIUM_PATH="$BOARD_CHROMIUM_PATH" \
  npm --prefix "$scratch" run test:e2e --workspace @bsp/board -- \
    board.spec.ts --reporter=line
PLAYWRIGHT_SKIP_BROWSER_DOWNLOAD=1 BOARD_CHROMIUM_PATH="$BOARD_CHROMIUM_PATH" \
  npm --prefix "$scratch" run test:e2e --workspace @bsp/board -- \
    worker-integration.spec.ts --reporter=line
```

After the run, verify Chromium, Workerd and the runner have exited, repeat the network checks, and remove the owned scratch directory and disposable D1 state. Keep failed scratch contained until its processes can be accounted for.

The fixture's lock selects the original donor versions for the Board workspace and its toolchain. Both original specs use `board.test`. The Board suite fulfills its responses inside Playwright. The integration suite routes requests through local Workerd and supplies the synthetic Access assertion and JWKS within the fixture. Run the [Shared API product checks](../../../../workers/deja--shared-api/README.md#local-checks) separately.

[MIT license](LICENSE) · [BetterStatusPage notice](THIRD_PARTY_LICENSE_BetterStatusPage)
