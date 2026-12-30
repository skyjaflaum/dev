# MaPi Keto Phase 1 Control adapter

The private JavaScript adapter authenticates the operator request, resolves the current project route through the Registry, and forwards the exact project and generation to the Owner. The Registry owns route and cutover state. The external Owner owns the durable generation fence, hold and reopen effects. New Registry cutover remains held pending independent archive proof.

## Local checks

Use Node 26.14.0. From the monorepo root:

```sh
npm ci --offline --ignore-scripts --no-audit --no-fund
npm run check:product -- mapi
```

The original unit test uses in-memory Registry and Owner substitutes. It exercises denied callers, route and generation forwarding, and rejection while a route is moving. The test runs with network, filesystem writes and subprocesses denied. Registry and Owner integration, archive proof and operational telemetry require separate evidence.

## Deployment

![Deploy with Cloudflare status](https://img.shields.io/badge/Deploy%20with%20Cloudflare-awaiting%20platform%20configuration-lightgrey)

Deployment ownership stays with `aRustyDev/platform`. The package contains the private adapter and its local tests. Approved private bindings, role telemetry and the exact Control OBS-v1 gate remain prerequisites for a serving target.

- [Worker entrypoint](worker/phase1-control.js)
- [Original direct test](scripts/test-phase1-control.mjs)
- [Pinned phase 1 runtime documentation](https://github.com/aRustyDev/MaPi/blob/45afa4f7c7f115bb88be002035e4c7be387645aa/docs/phase1-runtime.md)
- [MIT notice](LICENSE)
