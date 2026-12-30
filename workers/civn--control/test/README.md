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

## Configuration transfer fixture

For this local CIV n control test, set `CIVN_ESBUILD` to the installed platform-native binary for the lockfile's esbuild 0.27.7 package. On macOS arm64, for example, run:

```sh
export CIVN_ESBUILD="$PWD/../../node_modules/@esbuild/darwin-arm64/bin/esbuild"
test/run-configuration-transfer.sh
```

Use `@esbuild/linux-x64/bin/esbuild`, `@esbuild/linux-arm64/bin/esbuild`, or the matching locked Node platform and architecture package on other systems. The wrapper checks Node 26.14.0 and esbuild 0.27.7. It compiles only `src/configuration-transfer.ts` in an environment-clean build invocation, then exits that compiler before starting Node with an empty environment and permissions limited to the selector, fixture, compiled bundle and seven named SQL files. The wrapper removes the private bundle directory on success, failure or handled signal.

The selector runs the three exact cases in one process. They verify ciphertext transfer commit and wrapped-key recording, commit rejection after grant revocation, and commit rejection after workspace deletion. They use in-memory SQLite and local R2 bucket and Broker doubles. The selector checks denied capabilities before fixture import and prints `Ambient fetch calls: 0` only after confirming exactly three passes.

The fixture is adapted from Hestia's `cloudflare-poc/test/configuration-transfer.test.mjs` in donor revision `45257031c7e3a568147af6ff154d0b0cb689fdac` under MPL-2.0. Its test bodies and values are retained, and its esbuild preamble is replaced by loading the wrapper's compiled bundle.

## SQL migration upgrade fixture

Run the focused SQL migration cases from this Worker directory with Node 26.14.0. No dependency install is required for this test.

```sh
node --test --test-timeout=40000 test/migration-upgrade.test.mjs
```

The cases cover migration 0016 compatibility for queued runs and old-style inserts, and preservation of populated 0004-era data through every later migration. They use only in-memory SQLite and close each database after its assertions. They create no persistent fixture data and need no loopback listener or external service. The full Worker suite command above already discovers this test.

The test is copied byte-for-byte from Hestia's `cloudflare-poc/test/migration-upgrade.test.mjs` at donor commit `45257031c7e3a568147af6ff154d0b0cb689fdac` under the [MPL-2.0 license](../LICENSE).

## VCS configure status handoff

Run the focused case from `workers/civn--control` with Node 26.14.0 and the existing locked dependencies installed, including esbuild 0.27.7 and jose 6.2.1.

```sh
node --test --test-concurrency=1 --test-timeout=40000 test/vcs-configure-status.test.mjs
```

The single case uses in-memory SQLite with the Worker's existing SQL migrations and a synthetic fixture transport. It verifies that the VCS status remains `running` through the configure handoff, then publishes `failed` after the configure run fails. The generation assertion checks that the terminal status change creates a new status generation before publication. No external network, real credentials or persistent fixture data are used. The inherited Worker selector, `node --test --test-concurrency=1 --test-timeout=40000 test/*.test.mjs`, includes this file.

Copied byte-for-byte from Hestia's `cloudflare-poc/test/vcs-configure-status.test.mjs` at donor commit `45257031c7e3a568147af6ff154d0b0cb689fdac` (blob `ab9faeedf6fb888de279ad01a51e48a9c583717c`) under the [MPL-2.0 license](../LICENSE).

## VCS connections test

From `workers/civn--control`, run the focused offline test with Node 26.14.0:

```sh
node --test --test-concurrency=1 --test-timeout=40000 test/vcs-connections.test.mjs
```

This test uses the locked `esbuild` 0.27.7 and `jose` 6.2.1 dependencies. It applies `migrations/0034_vcs_connections.sql` to synthetic in-memory SQLite and checks credential write-only responses, credential rotation, rejection with the wrong encryption key, and denial of invalid or non-origin server URLs. It uses synthetic values only. No external network or real credentials are required. The existing `test/*.test.mjs` glob includes this file.

Copied byte-for-byte from Hestia `cloudflare-poc/test/vcs-connections.test.mjs` at donor commit `45257031c7e3a568147af6ff154d0b0cb689fdac` (blob `d26c879c32688b04bb918c2fcfa6fc09c28c9c4c`) under the [MPL-2.0 license](../LICENSE).

## Scheduled drift checks

Run this focused case from the Worker directory with Node 26.14.0 and the repository lockfile dependencies installed:

```sh
node --test --test-concurrency=1 --test-timeout=40000 test/drift.test.mjs
```

The three cases are adapted from Hestia's `cloudflare-poc/test/drift.test.mjs` at donor revision `45257031c7e3a568147af6ff154d0b0cb689fdac`, under the [MPL-2.0 license](../LICENSE). They keep the donor case names and assertions. The first case bounds the SQLite clock window around overlapping calls and checks the stored deadline against the configured 300-second interval. Its batch adapter preserves the sequential SQLite statement effects and returns ordered `{ meta: { changes } }` results in the D1 response shape. Each case applies the Worker's migration SQL to in-memory SQLite and closes the database after its assertions. These cases exercise synthetic scheduling and SQL effects; the existing `test/*.test.mjs` selector includes this file.

## Operator-state local replay

From `workers/civn--control`, run the focused selector with Node 26.14.0 and the repository lockfile dependencies installed using npm 11.21.3 (including esbuild 0.27.7).

```sh
node --test --test-concurrency=1 --test-timeout=40000 test/operator-state.test.mjs
```

The seven cases cover rollback history, stale-plan invalidation, retry convergence, and rejection of competing proposals or stale fences. They check current grants and tokens when reserving, state-read authorization for rollback and receipt lookup, and receipt visibility for current authorized input. An expired reservation case verifies lock release and fence advance.

Each case uses sequential calls and in-memory SQLite in one synthetic workspace. The default Worker selector, `node --test --test-concurrency=1 --test-timeout=40000 test/*.test.mjs`, includes this file.

Copied byte-for-byte from Hestia's `cloudflare-poc/test/operator-state.test.mjs` at donor commit `45257031c7e3a568147af6ff154d0b0cb689fdac` (blob `f1bcb88e5c39f8b2d6c348d7df88b16e4bf6aaa7`) under the [MPL-2.0 license](../LICENSE).

## State lifecycle fixture

Run the focused suite from the Worker directory with Node 26.14.0 and the repository lockfile dependencies installed, including esbuild 0.27.7.

```sh
node --test --test-concurrency=1 --test-timeout=40000 test/state-lifecycle.test.mjs
```

The fixture bundles the real `src/state-lifecycle.ts` entrypoints and uses synthetic in-memory SQLite and `STATE` doubles. It verifies that deletion rejects current and pending state, records a durable deletion audit before reaping the object, marks cleanup complete, returns 404 on repeat deletion, and rejects deletion of a baseline referenced by a queued run. The existing default `test/*.test.mjs` selector includes this fixture. This focused case needs no hosted environment or loopback listener and creates no persistent fixture data.

Copied byte-for-byte from Hestia's `cloudflare-poc/test/state-lifecycle.test.mjs` at donor commit `45257031c7e3a568147af6ff154d0b0cb689fdac` (blob `273c7d388e0d63a7105fbf62986efe6b5a837e77`) under the [MPL-2.0 license](../LICENSE).

## Listener run options

Run the focused case from `workers/civn--control` with Node 26.14.0, esbuild 0.27.7, and locked jose 6.2.1:

```sh
node --test --test-concurrency=1 --test-timeout=40000 test/listener-run-wire.test.mjs
```

The synthetic plan/apply run attribute case checks working directory, plan-only, target and replacement addresses, destroy, refresh-only and refresh flags. It does not start a listener process or service and needs no loopback. The existing default `test/*.test.mjs` selector includes this case.

Copied byte-for-byte from Hestia's `cloudflare-poc/test/listener-run-wire.test.mjs` at donor commit `45257031c7e3a568147af6ff154d0b0cb689fdac` (blob `f9b1d2ab6a59a36105565dcb92a5435f1692bad6`) under the [MPL-2.0 license](../LICENSE).

## VCS provider fixtures

Run the focused suite from `workers/civn--control` with Node 26.14.0 and the repository lockfile dependencies installed, including esbuild 0.27.7 and jose 6.2.1.

```sh
node --test --test-concurrency=1 --test-timeout=40000 test/vcs-providers.test.mjs
```

The four cases cover normal repository URL parsing and the repository allowlist, synthetic provider transport with unknown fork provenance rejected, exact synthetic webhook verification and normalized provenance, and nested GitLab group paths. The tests use only synthetic inputs and a fixture transport. No external network or real credentials are required. The existing default `test/*.test.mjs` selector includes this file.

Copied byte-for-byte from Hestia's `cloudflare-poc/test/vcs-providers.test.mjs` at donor commit `45257031c7e3a568147af6ff154d0b0cb689fdac` (blob `5aad3c8a5282d3f740888194717e7d4e9969d31d`) under the [MPL-2.0 license](../LICENSE).

## TFE log-open framing fixture

Run the focused suite from `workers/civn--control` with Node 26.14.0 and the repository lockfile dependencies installed, including esbuild 0.27.7 and jose 6.2.1.

```sh
node --test --test-concurrency=1 --test-timeout=40000 test/tfe-log-open.test.mjs
```

The synthetic in-memory fixtures verify that a missing first artifact range and a broker 503 each reject before response headers are returned. The donor success case checks the complete framed log response bytes. No live TFE service, broker, storage, external request, or real project data is used. The existing default `test/*.test.mjs` selector includes this fixture.

Copied byte-for-byte from Hestia's `cloudflare-poc/test/tfe-log-open.test.mjs` at donor commit `45257031c7e3a568147af6ff154d0b0cb689fdac` (blob `0773dd6cc64bdd1ba8960f467ee8495d1195f561`) under the [MPL-2.0 license](../LICENSE).

## Configured-run regression fixtures

Run the focused suite from `workers/civn--control` with Node 26.14.0 and the repository lockfile dependencies installed, including esbuild 0.27.7, jose 6.2.1 and aws4fetch 1.0.20.

```sh
node --test --test-concurrency=1 --test-timeout=40000 test/configured-runs.test.mjs
```

The ten cases use synthetic identities and requests, an in-process artifact store double, and in-memory SQLite with the Worker's 40 SQL migrations applied in filename order. They cover archive upload gating, workspace and option validation, plan-only and no-change settlement, OpenTofu runner assignment options, saved-plan approval and locking, token revocation, deleted workspaces, and SQL parameter ordering for linked VCS configure options. The fixture runs locally without OpenTofu, hosted bindings, real credentials or external network access. The existing `test/*.test.mjs` selector includes this suite.

Copied byte-for-byte from Hestia's `cloudflare-poc/test/configured-runs.test.mjs` at donor commit `45257031c7e3a568147af6ff154d0b0cb689fdac` (blob `f3de927ce8c90aea4c9bc6774e48608329886fe1`) under the [MPL-2.0 license](../LICENSE).

## Staging upload session credentials

Run the focused suite from `workers/civn--control` with Node 26.14.0 and the repository lockfile dependencies installed, including esbuild 0.27.7, aws4fetch 1.0.20, and jose 6.2.1.

```sh
node --test --test-concurrency=1 --test-timeout=40000 test/staging-session-token.test.mjs
```

One case exercises three staging upload callers with synthetic temporary credentials. It checks the token’s round trip through the signed URL, the expected hostname and bucket path prefix, the signature format, and the signed conditional-write header. With the token omitted, it verifies the token parameter is absent and the signature changes. The test constructs URLs in memory and requires no running service or R2 access. The existing `test/*.test.mjs` selector includes it.

Copied byte-for-byte from Hestia's `cloudflare-poc/test/staging-session-token.test.mjs` at donor commit `45257031c7e3a568147af6ff154d0b0cb689fdac` (blob `5af9ab08b0954aecc2171b54fcafe92a8d7c0224`) under the [MPL-2.0 license](../LICENSE).

## Qualification challenge fixture

Run the focused case from `workers/civn--control` with Node 26.14.0 and the repository lockfile dependencies installed, including esbuild 0.27.7.

```sh
node --test --test-concurrency=1 --test-timeout=40000 test/qualification-challenge.test.mjs
```

The synthetic case uses an in-process database double. It checks the selected pool and nonce, the expected proof, the `no-store` response header, key non-disclosure, and rejection of missing configuration, an invalid nonce, the wrong method, and an unknown pool. The existing `test/*.test.mjs` selector includes it. Keep the qualification endpoint disabled in serving configurations.

Copied byte-for-byte from Hestia's `cloudflare-poc/test/qualification-challenge.test.mjs` at donor commit `45257031c7e3a568147af6ff154d0b0cb689fdac` (blob `6eaa45971c08259e30549260b8391a30cdc62e1a`) under the [MPL-2.0 license](../LICENSE).

## Configure runner and apply handoff

Run the two integration cases from `workers/civn--control` with Node 26.14.0 and the repository lockfile dependencies installed, including esbuild 0.27.7 and Miniflare 5.20261118.0-beta.

```sh
node --test --test-concurrency=1 --test-timeout=40000 test/configure.test.mjs test/configure-handoff.test.mjs
```

The standalone case checks runner claims, lease and fence handling, artifact upload and readback, cancellation, expiry, and retries. The handoff case drives upstream apply into Configure, checks fence and archive transfer, and verifies state retention on Configure failure. It also checks the disabled route on a separate local fixture instance.

Both cases use local Workerd with temporary D1 and R2. The handoff also uses SQLite-backed Durable Objects and a synthetic Broker binding. Run with loopback access and external egress denied. The cases require no hosted bindings, real credentials, or native runner. The existing `test/*.test.mjs` selector includes both files.

Copied byte-for-byte from Hestia at commit `45257031c7e3a568147af6ff154d0b0cb689fdac` under the [MPL-2.0 license](../LICENSE).

- `cloudflare-poc/test/configure.test.mjs` (blob `9aab3d83eb4be79126a25f1845648a48d26ba84f`)
- `cloudflare-poc/test/configure-handoff.test.mjs` (blob `276dba832a51e8643c652ab3b13ae342354907a7`)

## CLI identity and SAML state

Run the four integration cases from `workers/civn--control` with Node 26.14.0 and the repository lockfile dependencies installed, including esbuild 0.27.7 and Miniflare 5.20261118.0-beta.

```sh
node --test --test-concurrency=1 --test-timeout=40000 test/identity.test.mjs
```

The cases cover loopback redirect validation, browser-bound login state, authorization code consumption, token revocation, PKCE rejection, and SAML browser state and assertion replay. They use local Workerd, disposable D1 with the base Control and identity migrations, and a synthetic SAML Helper binding. The fixture disposes Miniflare after the suite. Run with loopback access and external egress denied. The existing `test/*.test.mjs` selector includes this file.

Copied byte-for-byte from Hestia's `cloudflare-poc/test/identity.test.mjs` at commit `45257031c7e3a568147af6ff154d0b0cb689fdac` (blob `5c8043e6bfa14b4ead7396914536f84dfc5fc580`) under the [MPL-2.0 license](../LICENSE).
