# Kratos capacity operator proxy fixture

![Deploy with Cloudflare status](https://img.shields.io/badge/Deploy%20with%20Cloudflare-local%20fixture-lightgrey)

This package contains the loopback operator proxy from MaPi commit `45afa4f7c7f115bb88be002035e4c7be387645aa`. It is for offline synthetic qualification. The Worker accepts `POST /read` on its configured loopback origin, sends a fixed project and list request to the injected operator binding, and reduces the response to a status and, on success, the configured project. [MIT license](LICENSE) · [Pinned upstream capacity traffic report](https://github.com/aRustyDev/MaPi/blob/45afa4f7c7f115bb88be002035e4c7be387645aa/docs/src/reports/kratos-capacity-traffic-local.md)

## Direct fixture

From the repository root, use the workspace installed from the offline lock with npm lifecycle scripts disabled.

```sh
npm run test --workspace workers/mapi--kratos-operator-proxy
```

The original direct test uses a synthetic operator mock. It checks the fixed project and forwarded request shape, authorization denial, query and wrong-port rejection, invalid project configuration, and redaction after a binding failure. Success prints `PASS loopback capacity operator proxy scope, projection and redaction`.

## Named RPC witness

Run the original `capacity-operator-workerd.test.mjs` separately in a disposable Linux guest with loopback only and zero configured NICs, host shares or socket devices. Place the exact original test beside the pinned proxy in guest scratch. Resolve its import from verified Miniflare `5.20261118.0-beta` and verify workerd and its Linux ARM64 binary at `1.20261118.1`. The witness checks delegation to a synthetic named service, the projected success and denial responses, and wrong-port rejection. Success prints `PASS local workerd operator bridge private RPC and status projection`. Actual operator access, provisioning receipts and authoritative session reads require independent evidence.

Capture only the fixed marker or a redacted failure category. Verify that the witness disposes its local workerd instance. On success or interruption, stop any remaining processes owned by the run and verify removal of the guest and host scratch. Retain the staged worktree, recovery patch and redacted receipt.

## Observation and recovery

Prepare the Kratos Control and Reader observations under OBS-v1 and verify each matching task, candidate and local configuration before refinement. Keep coverage unchanged until independent review accepts the scoped evidence and cleanup. Serving remains held pending its own authorization and deployed evidence.

If an exact tool archive or import path is unavailable, preserve the direct test result and hold the named RPC witness. Restore the approved pin and retry in fresh scratch after verifying cleanup. If the run reaches an actual operator binding or encounters credential material, stop the affected lane and give the coordinator a redacted account before any retry.
