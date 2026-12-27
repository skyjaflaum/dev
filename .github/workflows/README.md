# Worker CI

For pull requests, the planner compares the merge base with PR head and tests the GitHub merge candidate. On main it compares the push's before and after commits. Selections and reasons are in the Actions summary. Missing diff evidence runs all applicable checks and keeps publishing disabled.

```sh
npm ci --ignore-scripts
node --test ci/*.test.mjs
CI_CHANGED_FILES='["workers/mapi--keto-control/worker/phase1-control.js"]' node ci/plan-affected.mjs
node ci/run-unit.mjs mapi--keto-control
actionlint
```

The [inventory](source-inventory.md) records the project baseline. Existing [Migration checks](migration.yml) remain in service. The **Worker CI gate** requires lint, secret scanning, and all selected jobs.

[Documentation lint](../../docs/ci/documentation-lint.md) checks links and bundle references in tracked documentation across product staging and `main`.

## Enroll a build or suite

Set a Worker workspace build script that writes its self-contained deployment bundle under `dist/`. The entrypoint defaults to `dist/worker.mjs`. Set `skyjaflaum.entrypoint` for an alternate JavaScript entrypoint.

Register each integration `*.integration.test.*` spec and E2E `*.spec.*` journey in the [catalog](../../ci/catalog.json) with its Workers, inputs, and harness. Include the harness and any frontend in the inputs. Each harness exports `start({ workers, scratch, frontend, inputs })`, starts the local stack from verified Worker entrypoints, and returns `{ env, close }`. Use synthetic data and isolated storage. E2E enrollment requires a lockfile-pinned Playwright dependency with a local Chromium project.

## Release a Worker

The initial release allowlist is empty. Have the npm team review the package and notices, list the exact release files in `skyjaflaum.files`, and register the public `@skyjaflaum/*` name with local integration and E2E coverage.

Configure `worker-ci.yml` and protected environment `npm-publish` in npm Trusted Publishing. Enable `WORKER_NPM_PUBLISH` after rehearsal and GitHub qualification. Merge a version bump from a non-`rc/*` PR into `main`. Allow one pending release per Worker. Retry on the same checked run to reconcile the original artifact. A registry version with different integrity blocks release.

[Platform](https://github.com/aRustyDev/platform) owns exact Dev pins, Renovate, hosted smoke checks, and rollback to the previous known-good pin.
