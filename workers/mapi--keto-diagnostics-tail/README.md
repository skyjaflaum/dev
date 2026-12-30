# Keto Admin Diagnostics Tail

This source-only fixture is pinned to MaPi commit `45afa4f7c7f115bb88be002035e4c7be387645aa` and covered by the repository's MIT license. The selected Tail handler and its diagnostics helper are JavaScript. The helper also defines unrelated WebAssembly high-water diagnostic functions, but the selected dependency closure imports no Wasm module and contains no WebAssembly runtime import.

The fixture accepts synthetic Tail-shaped events and emits only two bounded projections: a validated Admin-unavailable marker with its producer version and source timestamp, or a revoke-service failure summary with constrained outcome and timestamp. It omits raw request material, event payloads, exception details, and unrelated fields. The tests use synthetic events and a mocked console sink. This fixture does not attach a Tail consumer or read live logs.

## Original tests

Run the two original unit cases with:

```sh
npm run test --workspace workers/mapi--keto-diagnostics-tail
```

The first case checks that only a validated marker and its matching producer version survive projection. The second checks that a revoke failure is summarized without retaining the request or exception. These tests do not exercise a deployed Tail attachment or production event stream.

## Control and Audit ownership and resume

The Keto PoC Control/Audit owner owns this fixture and its privacy boundary. An independent source reviewer verifies the exact source closure and notice; an independent test reviewer verifies both original cases; the plan and result reviewers check scope, privacy, and cleanup. Keep Tail attachment and live log collection withheld.

Prepare the affected Control/Audit roles with OBS-v1 for the exact task, candidate, and configuration. Resume refinement only after the matching observation gate passes and independent review accepts the scoped evidence and cleanup. Keep observation coverage unchanged while review is pending. At every stop, report a redacted outcome, blocker, cleanup before/during/after, and next action.
