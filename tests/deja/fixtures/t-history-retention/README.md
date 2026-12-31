# Deja scheduled retention with local D1

This opt-in fixture calls the Full Probe scheduled handler against synthetic data in local Workerd D1. It checks the UTC 14-day cutoff at one millisecond before, exactly at, and one millisecond after the boundary. It also checks rollback after an injected precommit abort and restart and replay after a lost postcommit reply. The fixture verifies that protected notification and action rows and monitor state survive, and each replay adds zero durable effects.

Run from the repository root of a disposable checkout containing the Full Probe and Shared API Workers. Use the guarded loopback-only test profile, a fresh writable temporary directory, Node 26.14.0, npm 11.21.3, and the existing offline npm cache.

```sh
(
  set -eu
  npm ci --offline --ignore-scripts --no-audit --no-fund
  fixture=workers/deja--shared-api/retention-local-fixture.mjs
  test ! -e "$fixture"
  d1_dir=$(mktemp -d)
  trap 'rm -f "$fixture"; rm -rf "$d1_dir"' EXIT
  cp tests/deja/fixtures/t-history-retention/scheduled-retention.mjs.fixture "$fixture"
  node "$fixture" "$d1_dir"
)
```

The fixture prints a single result with 25 applied migrations, two retained results, two durable transitions, two restarts, and two no-op replays. Notifications and actions use synthetic settings and have no delivery bindings. Remove the disposable checkout after the run. The command removes its test copy and owned D1 persistence directory.
