# Deja Preview fixture policy tests

These 12 original unit tests cover exact-release approval, expiry, fail-closed fallback, release-history isolation, and filtering of shared bindings and secrets.

Run from this directory with Node.js 26 and npm. The fixture has no dependencies to install.

```sh
npm run test:policy
```

The original test and its three helper modules come from the Status repository at commit `1d04ccca2b7407f7c498922dc1eb4970f8998972`, under `.github/actions/branch-previews/src/`. The test filename uses `.test.fixture.mjs` for opt-in discovery. The setup supplies the original installer's legacy ID and its four branch prefixes using a synthetic manifest. The original MIT license is included.

The command runs in-process with read access to this fixture and without Node permissions for network, file writes, or child processes. Inputs, approval records, and credential strings are synthetic. This opt-in suite runs separately from the normal Deja Product checks. Migration qualification additionally runs it with OS-level socket denial. The tests exercise policy decisions without scheduling a preview, starting a Worker, or contacting a provider. Manifest validation and deployed Preview observability require separate verification.

## Preview release inventory

Run the three original release-contract tests from this directory with Node.js 26 and npm.

```sh
npm run test:inventory
```

The cases cover branch selectors, release generations, and rejection of stale inventory writes. The third case runs the original SQL schema in in-memory SQLite behind an injected fetch adapter. The fixture uses synthetic credentials and the same branch policy bootstrap. Node permissions allow reads from this directory, and migration qualification uses OS-level socket denial. Hosted D1 behavior has its own verification.

The original release-contract test, inventory adapter, and SQL schema come from the same Status commit and source directory. The test uses the opt-in `.test.fixture.mjs` suffix and runs separately from the policy and ordinary Product suites.

## GitHub branch queries and dispatch requests

From this directory with Node.js 26 and npm, run the five original GitHub adapter cases.

```sh
npm run test:github-branches
```

The tests cover branch lookup and deletion, pagination, exact-commit CI results, stale success rejection, and eligibility checks for preview dispatch. Each case supplies an in-memory fetch mock. It uses synthetic credentials and workflow names and performs no GitHub requests. The fixture's Node permissions allow local reads only. Migration qualification also denies OS sockets.

The adapter and test come from the same Status commit and source directory. The test's opt-in suffix keeps it outside ordinary Product discovery. The shared synthetic setup provides the two workflow names used to build request URLs. The policy and inventory commands remain available above.

## Release lifecycle and cleanup

From this directory with Node.js 26 and npm, run the nine original cases.

```sh
npm run test:lifecycle
```

The suites check abandoned release cleanup and retry markers, retained release grace periods and protection of active releases, and branch retirement after propagation. They use an in-memory inventory and injected clocks and callbacks. Callback assertions check the order and outcome of simulated operations. These tests make no provider requests and change no flags, bindings, or resources.

The six source files come from the same Status commit and source directory. The opt-in suffix keeps these cases outside ordinary Product discovery. Node permissions allow local reads only, and migration qualification also denies OS sockets.

## Release coordination and recovery

From this directory with Node.js 26 and npm, run the six release-coordinator cases and three candidate-recovery cases.

```sh
npm run test:recovery
```

The cases cover resource inventory recorded before activation, interrupted activation, changed or deleted branch heads, and retries that reuse a prepared or active release. They share the synthetic installation setup and supply in-memory stores and callbacks for preparing, activating, and checking published candidates. The command exercises local fixture behavior with read-only Node permissions. Migration qualification also denies OS sockets.

The four source and test files come from the Status commit and source directory listed above. The `.test.fixture.mjs` suffix keeps the cases opt-in. The Preview Worker and its serving observations have separate qualification.

## Branch Preview reconciliation

From this directory with Node.js 26 and npm, run the ten original reconciliation cases.

```sh
npm run test:reconcile
```

The cases cover CI and preview dispatch decisions, retired and recreated branches, abandoned preparation, and interrupted activation. Injected callbacks simulate subscriber revocation and execution drain, including independent failures and a branch recreated during cleanup. The in-memory inventory and synthetic installation setup keep the tests local. Node permissions allow local reads only, and migration qualification also denies OS sockets.

The reconciler and test come from the Status commit and source directory listed above. The `.test.fixture.mjs` suffix keeps the suite opt-in. Deployed Preview behavior is verified separately.
