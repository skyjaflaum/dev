# Deja Preview fixture policy tests

These 12 original unit tests cover exact-release approval, expiry, fail-closed fallback, release-history isolation, and filtering of shared bindings and secrets.

Run from this directory with Node.js 26 and npm. The fixture has no dependencies to install.

```sh
npm run test:policy
```

The original test and its three helper modules come from the Status repository at commit `1d04ccca2b7407f7c498922dc1eb4970f8998972`, under `.github/actions/branch-previews/src/`. The test filename uses `.test.fixture.mjs` for opt-in discovery. The setup supplies the original installer's legacy ID and its four branch prefixes using a synthetic manifest. The original MIT license is included.

The command runs in-process with read access to this fixture and without Node permissions for network, file writes, or child processes. Inputs, approval records, and credential strings are synthetic. This opt-in suite runs separately from the normal Deja Product checks. Migration qualification additionally runs it with OS-level socket denial. The tests exercise policy decisions without scheduling a preview, starting a Worker, or contacting a provider. Manifest validation and deployed Preview observability require separate verification.
