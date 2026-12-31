# Background helper test

From the monorepo root, run the package test with the pinned Node.js 26.14.0 and npm 11.21.3 toolchain:

```sh
npm test --workspace workers/aethersprite--background
```

The package test invokes `tests/run-helpers.mjs`. That runner selects exactly these six cases by their complete test names:

1. `MLflow signing preserves the exact bytes and unsigned sends omit signature`
2. `malformed identifiers, timestamps, payload and keys are rejected`
3. `bounded exponential retry honors valid delay seconds and HTTP dates`
4. `malformed and inapplicable Retry-After values never escape bounds`
5. `bounded invocation events preserve outcomes, redact errors, and tolerate sink failure`
6. `ordinary dispatch outcomes stay bounded and distinct`

The selected cases come from [`mlflow-profile.test.mjs`](../experiments/outbound-hosted/mlflow-profile.test.mjs), [`mlflow-retry.test.mjs`](../experiments/outbound-hosted/mlflow-retry.test.mjs), and [`observability.test.mjs`](../experiments/outbound-hosted/observability.test.mjs). The [`run-helpers.mjs` runner](run-helpers.mjs) compares completed case names with this pinned list, fails if a case fails or is absent, and prints a completion line only after all six pass.

The opt-in dispatch suite uses a separate command and selects exactly these five cases from `mlflow-retry.test.mjs`:

```sh
npm run test:dispatch --workspace workers/aethersprite--background
```

1. `the Worker sender persists the chosen delay with the current fenced attempt`
2. `a lost response persists an ambiguous fenced retry with the same delivery identity`
3. `private permit and live fence are required before every synthetic send`
4. `permit denial and outage never repeat an ambiguous settlement`
5. `signed and unsigned synthetic deliveries preserve MLflow wire bytes; an unreadable key suppresses sending`

The opt-in command retains the same Node permission flags and runner enforcement. The default command accepts no arguments. Each focused mode accepts its exact flag. Every mode rejects unknown or extra arguments. Selected failures, skips, todos, missing cases and duplicate cases fail the exact completion check. The fixture cases use in-process ledger, permit, signer and receiver doubles. The six-case default command and its selected names remain unchanged. Successful runs print `Completed 6 pinned helper cases with zero fetch attempts`, `Completed 5 pinned dispatch cases with zero fetch attempts`, `Completed 1 pinned queue cases with zero fetch attempts`, `Completed 5 pinned outbound cases with zero fetch attempts`, or `Completed 1 pinned safety cases with zero fetch attempts` for their respective modes.

## Fenced dispatch retry case

From `workers/aethersprite--background`, run the focused case with the pinned Node.js runtime.

```sh
node --permission --allow-fs-read=. ./tests/run-helpers.mjs --dispatch-retry
```

The runner selects the exact case `the Worker sender persists the chosen delay with the current fenced attempt` from [`mlflow-retry.test.mjs`](../experiments/outbound-hosted/mlflow-retry.test.mjs#L28-L38). A synthetic HTTP 429 response supplies `Retry-After: 12`. The store double captures the pending retry, the attempt epoch, and the 12-second delay. The runner prints `Completed 1 pinned dispatch-retry cases with zero fetch attempts` after the case passes.

## Ambiguous dispatch retry case

From `workers/aethersprite--background`, run the focused case with the pinned Node.js runtime.

```sh
node --permission --allow-fs-read=. ./tests/run-helpers.mjs --dispatch-ambiguous
```

The runner selects `a lost response persists an ambiguous fenced retry with the same delivery identity` from [`mlflow-retry.test.mjs`](../experiments/outbound-hosted/mlflow-retry.test.mjs#L39-L48). The receiver double throws to simulate a lost response. The store double captures a pending, ambiguous retry with the original delivery ID, the current attempt epoch, and a three-second delay. The runner prints `Completed 1 pinned dispatch-ambiguous cases with zero fetch attempts` after the case passes.

## Dispatch permit and fence case

From `workers/aethersprite--background`, run the focused case with the pinned Node.js runtime.

```sh
node --permission --allow-fs-read=. ./tests/run-helpers.mjs --dispatch-permit-fence
```

The runner selects `private permit and live fence are required before every synthetic send` from [`mlflow-retry.test.mjs`](../experiments/outbound-hosted/mlflow-retry.test.mjs#L49-L66). The case uses in-process doubles to verify that the receiver is never called across seven scenarios covering unavailable or invalid permits, stale attempts, and a lease too short to send. The runner prints `Completed 1 pinned dispatch-permit-fence cases with zero fetch attempts` after the case passes.

## Ambiguous settlement case

From `workers/aethersprite--background`, run the focused case with the pinned Node.js runtime.

```sh
node --permission --allow-fs-read=. ./tests/run-helpers.mjs --dispatch-settlement-once
```

The runner selects `permit denial and outage never repeat an ambiguous settlement` from [`mlflow-retry.test.mjs`](../experiments/outbound-hosted/mlflow-retry.test.mjs#L68-L83). For both permit denial and permit outage, the store double records a commit and then throws to simulate a lost response. The case expects the original error to propagate, one settlement call, and zero receiver calls. The runner prints `Completed 1 pinned dispatch-settlement-once cases with zero fetch attempts` after the case passes.

## MLflow dispatch wire bytes case

From `workers/aethersprite--background`, run the focused case with the pinned Node.js runtime.

```sh
node --permission --allow-fs-read=. ./tests/run-helpers.mjs --dispatch-wire-bytes
```

The runner selects `signed and unsigned synthetic deliveries preserve MLflow wire bytes; an unreadable key suppresses sending` from [`mlflow-retry.test.mjs`](../experiments/outbound-hosted/mlflow-retry.test.mjs#L85-L110). The receiver double checks that both deliveries preserve the original body bytes and that only the signed delivery includes a signature. A synthetic signer denial holds the delivery before any receiver call. The runner prints `Completed 1 pinned dispatch-wire-bytes cases with zero fetch attempts` after the case passes.

## Queue completion case

From `workers/aethersprite--background` (the Background package directory), run the queue completion case with the pinned Node.js 26.14.0 runtime:

```sh
node --permission --allow-fs-read=. --allow-fs-read=../../node_modules ./tests/run-helpers.mjs --queue
```

The exact `--queue` argument selects only `queue retry is reported as invocation completion, not delivery success` from [`observability.test.mjs`](../experiments/outbound-hosted/observability.test.mjs). It retains the same process permission and zero-fetch guards as the default and dispatch commands. The test uses synthetic data and in-process mocks; it does not use real bindings or perform delivery. This mode rejects unknown and extra arguments and prints `Completed 1 pinned queue cases with zero fetch attempts` only after the exact case passes.

## Outbound response bound case

From `workers/aethersprite--background`, run the focused case with the pinned Node.js runtime.

```sh
node --permission --allow-fs-read=. ./tests/run-helpers.mjs --outbound-response-bound
```

The runner selects `signs original bytes with the exact version and bounds the response` from [`dispatch.test.mjs`](../experiments/outbound-hosted/dispatch.test.mjs#L50-L73). The fixture checks that dispatch signs the original payload with the requested key version, captures 32 bytes of the receiver response, and cancels the stream. The runner prints `Completed 1 pinned outbound-response-bound cases with zero fetch attempts` after the case passes.

## Outbound HTTP 400 settlement case

From `workers/aethersprite--background`, run the focused case with the pinned Node.js runtime.

```sh
node --permission --allow-fs-read=. ./tests/run-helpers.mjs --outbound-http-400
```

The runner selects `HTTP 400 settles as failed and retains the failed telemetry outcome` from [`dispatch.test.mjs`](../experiments/outbound-hosted/dispatch.test.mjs#L75-L82). The receiver double returns HTTP 400. The fixture verifies that dispatch settles the delivery as failed and reports `failed` in telemetry. The runner prints `Completed 1 pinned outbound-http-400 cases with zero fetch attempts` after the case passes.

## Outbound signer hold case

From `workers/aethersprite--background`, run the focused case with the pinned Node.js runtime.

```sh
node --permission --allow-fs-read=. ./tests/run-helpers.mjs --outbound-signer-hold
```

The runner selects `denied, unavailable, malformed and wrong-version signer results are held before send` from [`dispatch.test.mjs`](../experiments/outbound-hosted/dispatch.test.mjs#L84-L97). The signer double returns denials, outages, malformed responses, and wrong-version keys. The fixture expects a held outcome and a timeline containing only the key request. The runner prints `Completed 1 pinned outbound-signer-hold cases with zero fetch attempts` after the case passes.

## Outbound preflight hold case

Run the focused case from `workers/aethersprite--background` with Node.js 26.14.0.

```sh
node --permission --allow-fs-read=. ./tests/run-helpers.mjs --outbound-preflight-hold
```

The runner selects `foreign scope, changed route, wrong leaf and missing bindings hold without I/O` from [`dispatch.test.mjs`](../experiments/outbound-hosted/dispatch.test.mjs#L99-L115). The fixture checks held outcomes with an empty I/O timeline for a foreign scope, a changed receiver route, the wrong key leaf, a missing key version, and a missing receiver binding. It also checks that a non-HTTPS receiver URL is rejected. The runner prints `Completed 1 pinned outbound-preflight-hold cases with zero fetch attempts` after the case passes.

## Outbound lease and ambiguity case

Run the focused case from `workers/aethersprite--background` with Node.js 26.14.0.

```sh
node --permission --allow-fs-read=. ./tests/run-helpers.mjs --outbound-lease-ambiguity
```

The runner selects `a stale lease cannot send, and receiver ambiguity has no settlement` from [`dispatch.test.mjs`](../experiments/outbound-hosted/dispatch.test.mjs#L117-L127). The fixture checks that a stale lease prevents a send, a lost receiver response leaves the attempt unsettled, and a redirect settles as failed. The runner prints `Completed 1 pinned outbound-lease-ambiguity cases with zero fetch attempts` after the case passes.

## Outbound fixture cases

Run the outbound fixture cases from `workers/aethersprite--background` (the Background package directory) with Node.js 26.14.0.

```sh
node --permission --allow-fs-read=. ./tests/run-helpers.mjs --outbound
```

The exact `--outbound` argument selects these five complete test names from [`dispatch.test.mjs`](../experiments/outbound-hosted/dispatch.test.mjs).

1. `signs original bytes with the exact version and bounds the response`
2. `HTTP 400 settles as failed and retains the failed telemetry outcome`
3. `denied, unavailable, malformed and wrong-version signer results are held before send`
4. `foreign scope, changed route, wrong leaf and missing bindings hold without I/O`
5. `a stale lease cannot send, and receiver ambiguity has no settlement`

The runner compares completed names with this pinned five-case list and prints `Completed 5 pinned outbound cases with zero fetch attempts` only after all five pass. The tests use synthetic attempts, keys, clock values, signer and receiver responses, and in-process store and service doubles. Node network permission remains disabled, and the runner replaces ambient `fetch` with a counter that throws if called.

The native-verifier case remains outside this five-case selection even if `HOOK0_TS` and `HOOK0_RUST` are set. This focused fixture command does not build or invoke either native verifier.

## Manual Hook0 interoperability check

In GitHub Actions, run **Aethersprite Hook0 interop (advisory)** from `main`. The workflow runs only on manual dispatch. It builds both Hook0 3.0.0 SDKs from commit `a86915abad97eab05f237788589ec094e7d7f23a` and checks the source archive, Rust driver, Cargo lockfile, and esbuild artifact against recorded digests. The fixture runs in a network-isolated process with synthetic signer, receiver, and store doubles.

Both SDKs must accept exact JSON and binary bodies and reject a one-byte alteration of each body under the original signature and headers. The JSON control changes whitespace and preserves the parsed value. The log records the build digests and each acceptance and rejection result.

To run the same check locally with Node.js 26.14.0 and Rust 1.100.1, run this from the monorepo root on Linux x86-64 with passwordless `sudo` for `unshare`, or Apple Silicon macOS with `sandbox-exec` available.

```sh
bash workers/aethersprite--background/tests/run-hook0-interop.sh
```

## CI test selection

The global migration check calls the workspace `test` script and runs the six default cases. Worker CI selects `test:unit`, which runs those six cases followed by the receipt observer safety case, the queue completion case, the fenced dispatch retry case, the ambiguous dispatch retry case, the dispatch permit and fence case, the ambiguous settlement case, the MLflow dispatch wire bytes case, the outbound response bound case, the outbound HTTP 400 settlement case, the outbound signer hold case, the outbound preflight hold case, and the outbound lease and ambiguity case. Run all eighteen cases from the monorepo root.

```sh
npm run test:unit --workspace workers/aethersprite--background
```

The full five-case dispatch and outbound commands remain available for local runs.

## Receipt observer safety case

From `workers/aethersprite--background` (the Background package directory), run the focused case with the pinned Node.js 26.14.0 and npm 11.21.3 lockfile toolchain and its locked dependencies:

```sh
node --permission --allow-fs-read=. --allow-fs-read=../../node_modules ./tests/run-helpers.mjs --safety
```

The exact `--safety` argument selects only `a failed receipt observer does not retry an acknowledged message` from [`mlflow-fixture-safety.test.mjs`](../experiments/outbound-hosted/mlflow-fixture-safety.test.mjs). It verifies in-process that acknowledgment occurs before receipt observation and that a failed observer does not retry the acknowledged message. The runner requires that exact case to pass and prints `Completed 1 pinned safety cases with zero fetch attempts` on success. Network, filesystem-write, and child-process permissions remain disabled. The selected case makes zero ambient fetch attempts, writes, or child-process calls.

The donor file also contains a separate child-process URL-validation case. The `--safety` runner exercises only the receipt-observer case described above. The child-process case requires its own guarded harness. The receipt-observer check provides local evidence for the selected case.

## Loopback sender denial case

From `workers/aethersprite--background`, run the original focused helper case with Node.js 26.14.0.

```sh
node --permission --allow-fs-read=. ./tests/run-helpers.mjs --local-sender
```

The exact `--local-sender` flag selects only `disabled or missing signing key holds without sending` from [the original test](../experiments/outbound-hosted/mlflow-local-sender.test.mjs). The case covers a missing key, a refused start, and a non-loopback URL. The fixture uses in-process store and key doubles. The runner asserts that network, write and child-process permissions are disabled and requires zero fetch attempts.

The [sender source](../experiments/outbound-hosted/mlflow-local-sender.mjs) and its test match donor commit `3d203b4b9dc1435ff72830118588cab55b270a32` byte for byte under the [MIT license](../LICENSE). This case stays opt-in and verifies the denial behavior with synthetic values.

## Fixture and enforcement boundary

These are local helper tests with synthetic values. Signing uses an in-memory fixture key and byte buffers. Retry tests use a fixed clock and deterministic randomness to verify the backoff calculation. The selected dispatch case verifies outcome labels. Observability tests replace `console.info` with an in-memory collector and use synthetic `Response` objects. They do not contact MLflow, a permit service, a signer, a database, or a deployed Worker.

The runner asserts that Node permissions `net`, `fs.write`, and `child` are disabled. It replaces `globalThis.fetch` with a counter that throws on use and asserts the counter remains zero. The global fetch check applies to the selected helpers. The Node permission check covers process-level network access. No filesystem-write or child-process fixture is provided.

On success, npm exits zero after the six exact names pass and prints `Completed 6 pinned helper cases with zero fetch attempts`. A passing result establishes only these selected local helper behaviors and guards at this pinned revision. It does not establish full package suite parity, deployed behavior, live endpoint compatibility, or hosted observability evidence.

## Cleanup and scope

The fixtures use only in-memory objects and temporary replacements of `globalThis.fetch` and `console.info`; the observability tests restore `console.info` in `finally` blocks. No persistent fixture, generated artifact, or external resource is created. No production data, credentials, real delivery, unrestricted traffic, or feature activation is in scope.

The package's `check` script is separate from this test command. Its result is not implied by this README or by a passing focused helper test.
