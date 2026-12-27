# CIV n control maintenance mode test

Run the focused case from this Worker directory with Node 26.14.0 and the repository lockfile installed with npm 11.21.3.

```sh
node --test --test-timeout=40000 test/maintenance-mode.test.mjs
```

The [maintenance case](maintenance-mode.test.mjs) bundles the real control entrypoint with esbuild and runs it in Miniflare. Miniflare supplies the local loopback origin. No database, storage binding, external service or real project data is needed. The test disposes each Miniflare instance in `finally`.

The active configuration expects `/healthz` to return 200. The paused configuration expects 503 and `Retry-After: 60`, and rejects the runner claim, transfer commit and TFE run POST routes. The scheduled wrapper must complete while paused. The queue wrapper must retry its synthetic event once and must not acknowledge it. Hosted telemetry and production queue drain need separate fixtures.

For the full Worker suite, run separately from the monorepo root.

```sh
npm test --workspace workers/civn--control
```

Allow the local loopback listener before starting either command. A sandbox that denies the bind reports `EPERM`. After a run, confirm the test process exited and no test-owned Miniflare process remains. No persistent fixture data is created.
