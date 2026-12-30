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
