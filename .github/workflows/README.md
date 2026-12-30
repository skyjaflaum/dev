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

[Documentation lint](../../docs/src/ci/documentation-lint.md) checks links and bundle references in tracked documentation across product staging and `main`.

## Enroll a build or suite

Set a Worker workspace build script that writes its self-contained deployment bundle under `dist/`. The entrypoint defaults to `dist/worker.mjs`. Set `skyjaflaum.entrypoint` for an alternate JavaScript entrypoint.

Register each integration `*.integration.test.*` spec and E2E `*.spec.*` journey in the [catalog](../../ci/catalog.json) with its Workers, inputs, and harness. Include the harness and any frontend in the inputs. Each harness exports `start({ workers, scratch, frontend, inputs })`, starts the local stack from verified Worker entrypoints, and returns `{ env, close }`. Use synthetic data and isolated storage. E2E enrollment requires a lockfile-pinned Playwright dependency with a local Chromium project.

## Release a Worker

Enroll the Worker ID, its unique namespaced tag slug, and approved public package name in the
[release catalog](../../ci/catalog.json). The Worker needs unit, packed integration and packed E2E
coverage, an explicit package allowlist, and a reviewed initial tag for its current version.
Tenjin Core uses `tenjin-core/v0.1.0` as its cutover baseline.

| Event | Result |
| --- | --- |
| Eligible ordinary PR merges into `main` with `release:<slug>` | After Worker CI passes, prepare or refresh `rc/<slug>/vX.Y.Z`. git-cliff uses the prior Worker tag and its cataloged paths. The PR updates the Worker manifest, lockfile, and changelog, and uses protected auto-merge. |
| Official RC PR merges into `main` | Pack on the exact merged SHA. Both packed suites consume the same per-attempt archive. A successful gate uploads a `qualified-<worker>-<attempt>` artifact with the tested archive and receipts. |
| A reviewer accepts the release qualification | Dispatch [release-candidate.yml](release-candidate.yml) on `main` with the Worker, run ID, attempt, reviewed OBS-v1 packet ID and tarball SHA-256. The protected `worker-release` environment reviews those exact inputs. The job checks the completed main run and creates the annotated protected tag. |
| Namespaced tag is pushed | [release.yml](release.yml) checks the tag and qualification, then publishes an immutable GitHub Release with the exact archive and evidence. |
| Stable GitHub Release is published | [publish.yml](publish.yml) verifies the release and archive, publishes with npm Trusted Publishing, and reads back registry integrity. |

Only one RC version per Worker may be open. To request a release, use a same-repository PR with the
matching release label and a conventional change that affects that Worker. If main advances during RC
preparation or refresh conflicts, reconcile the PR before retrying. For a failed qualification attempt,
rerun all jobs so the build and test artifacts carry the same run attempt. Retain the original package
and approved evidence if a cutover spans the Actions artifact retention window.

### Repository settings before activation

- Make **Worker CI gate** a required check on main, require an up-to-date branch or use a merge queue,
  and enable auto-merge. The release app uses these checks when merging.
- Set creation and update rules for `rc/<slug>/v*` so only the scoped release app manages those refs.
  Use separate creation and update/deletion rules for `<slug>/v*` so the app can create release tags
  and subsequent mutation remains blocked.
- Configure immutable GitHub releases. Restrict the `worker-rc` environment to `main`. Restrict the
  `worker-release` environment to `main` and approved Worker tag patterns, with independent
  required reviewers. Put the app client ID in `WORKER_RELEASE_APP_CLIENT_ID` and its private key
  in the protected environments as `WORKER_RELEASE_APP_PRIVATE_KEY`. Scope the app to this
  repository, with the contents, pull request, and Actions permissions requested by the workflows.
- Use `WORKER_RC_ENABLED` to authorize RC management and keep `WORKER_RELEASE_ENABLED` and
  `WORKER_NPM_PUBLISH` off for pack-only runs. For a release, authorize tag and GitHub Release
  creation separately from npm publication. Configure Trusted Publishing for `publish.yml` and
  the protected `npm-publish` environment with the approved tag patterns.
- `aRustyDev/platform` owns exact Dev pins, hosted authorization, smoke checks, and rollback.

### Local pack-only checks

Run `actionlint` and `node --test ci/*.test.mjs`. In a disposable checkout with an existing namespaced
baseline tag, `node ci/release.mjs prepare <worker>` calculates the version and updates local release
files. The `qualify` and `verify-local` operations use local artifacts. Run the Tenjin packed suites
through the pinned Linux ARM64 loopback launcher to produce fresh OBS-v1 evidence for a new release.
