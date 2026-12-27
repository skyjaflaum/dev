# Catalog inference test

From the monorepo root, run the package test with the pinned Node.js 26.14.0 and npm 11.21.3 toolchain:

```sh
npm test --workspace workers/fulcrum--catalog-inference
```

The package test invokes [`run-inference.mjs`](run-inference.mjs), which imports the pinned [`inference-smoke.mjs` fixture](../upstream/scripts/inference-smoke.mjs). The fixture checks seven sample-ratio-mismatch (SRM) vectors from the independent SciPy reference. The empty input requires an exact null. The six numeric results use an absolute tolerance of `1e-12`.

The fixture also compares five Newcombe interval vectors against independent statsmodels results using an absolute tolerance of `1e-8` for each bound.

## Additional fixture assertions

The empty-arm fixture checks that both rates, absolute lift, the SRM p-value, and the interval are `null`. Suppression checks verify that an interval is omitted for an interim phase, insufficient control maturity, a launch warning, SRM warning, and crossover subjects. The threshold checks verify that maturity at the configured minimum of 99 permits an interval when each arm has 100 mature subjects, while a configured minimum of 101 suppresses it. A populated fixture checks absolute lift as `(0.6 - 0.5) * 100` percentage points.

The companion [`check-inference.mjs`](check-inference.mjs) is a separate package check. It strips TypeScript syntax from [`results.ts`](../upstream/workers/report/results.ts), parses the source, and asserts that the module has no runtime import requests. The `check` script enables the VM modules flag for this parser. A passing test command does not run or imply this separate check.

## Fixture and enforcement boundary

All inputs are synthetic objects local to `inference-smoke.mjs`; the test imports the source helper directly. The [`run-inference.mjs` runner](run-inference.mjs) asserts that Node permissions `net`, `fs.write`, and `child` are disabled, replaces `globalThis.fetch` with a throwing counter, and asserts zero calls. The fixture has no fetch call and no external service or deployed Worker dependency. No filesystem-write or child-process fixture is provided.

On success, npm exits zero after all assertions pass and prints `PASS independent SRM and Newcombe vectors, rates, lift, maturity, and suppression gates`, followed by `Completed the original inference fixture with zero fetch attempts`. This result documents the pinned local fixture only. It does not establish broad inference-suite parity, deployed catalog behavior, live service compatibility, or hosted observability evidence.

## Cleanup and scope

The test creates only local in-memory objects and replaces global `fetch` for the duration of its process. It writes no fixture or report file and creates no external resource. No production data, credentials, real delivery, unrestricted traffic, or feature activation is in scope.
