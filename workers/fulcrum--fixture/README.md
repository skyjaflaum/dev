# Fulcrum Fixture

![Deploy with Cloudflare status](https://img.shields.io/badge/Deploy%20with%20Cloudflare-local%20fixture-lightgrey)

This package keeps the pinned Fulcrum Fixture Worker source available for local checks. It follows upstream commit [`515bdb5a269d53a62860b32acc1b89834c903e4fa28056cbf4d92aa81e1acc53`](https://github.com/aRustyDev/cflag/tree/515bdb5a269d53a62860b32acc1b89834c903e4fa28056cbf4d92aa81e1acc53/workers/fixture) under the MIT license in [LICENSE](LICENSE).

The Worker entrypoint is `upstream/workers/fixture/index.ts`. It exports the `FixtureOperations` Durable Object class from `upstream/workers/fixture/managed.ts`. Flagship owns the `FLAGS` binding and assignment evaluation. Capture owns the private RPCs used for exposure and outcome capture.

Run the package checks from the repository root.

```sh
npm run check --workspace workers/fulcrum--fixture
npm run typecheck --workspace workers/fulcrum--fixture
npm run test --workspace workers/fulcrum--fixture
```

The test runs the original synthetic observability harness with an in-memory SQLite database. The stubbed Durable Object base class, namespace helper, and SDK isolate completion receipts, duplicate no-ops, and application log redaction. The upstream integration suites cover the platform bindings and the end-to-end reservation-to-effect path.

The strict TypeScript check requires the adjacent Fulcrum API workspace. A [type-only adapter](types/workers/api/index.d.ts) resolves the pinned Fixture and SDK imports to the [Capture declaration](../fulcrum--api/upstream/workers/api/index.ts). Admit the API source before this Fixture revision so product CI can resolve that path.

The serving configuration, live bindings, and deployment stay with their upstream owners. See the local [Application Worker guide](docs/application-worker.md). Pinned upstream integration references are [managed-sdk-smoke](https://github.com/aRustyDev/cflag/blob/515bdb5a269d53a62860b32acc1b89834c903e4fa28056cbf4d92aa81e1acc53/scripts/managed-sdk-smoke.mjs), the primary integration path, [assignment-smoke](https://github.com/aRustyDev/cflag/blob/515bdb5a269d53a62860b32acc1b89834c903e4fa28056cbf4d92aa81e1acc53/scripts/assignment-smoke.mjs), and [pilot-smoke](https://github.com/aRustyDev/cflag/blob/515bdb5a269d53a62860b32acc1b89834c903e4fa28056cbf4d92aa81e1acc53/scripts/pilot-smoke.mjs).
