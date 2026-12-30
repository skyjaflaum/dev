# MaPi Keto Control adapter

- Follow the [Control entrypoint](worker/phase1-control.js) from operator authorization through Registry route resolution to the Owner RPC. Forward the Registry's project and generation unchanged. Keep moving routes rejected and durable fence, hold, and reopen effects with the Owner.
- Use the [direct fixture](scripts/test-phase1-control.mjs) for denial, forwarding, and moving-route checks. Use the [workspace guide](README.md#local-checks) to distinguish its in-memory bindings from Registry and Owner integration. Record the source, policy digest, migration, and selected Worker configuration when those inputs are part of the qualification evidence.
