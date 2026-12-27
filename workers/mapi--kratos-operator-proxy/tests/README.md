# MaPi Kratos operator proxy direct test

Run the direct synthetic test from the monorepo root with Node 26.14.0, npm 11.21.3 and the checked-in package lock.

```sh
npm test --workspace workers/mapi--kratos-operator-proxy
```

This command invokes the original test script directly. Its request uses a loopback-shaped URL and calls the handler in process. It does not bind a loopback listener, start workerd or contact an operator service. The mock captures the exact fixed project, operator token, list action, limit and empty cursor passed to the binding.

The assertions expect a successful projected response for the valid request, 403 for malformed authorization, and 404 for an added project query, malformed project configuration and a wrong port. The invalid cases must not call the binding. A thrown binding error must return 503 with only the `unavailable` status, without exposing the synthetic token. Success prints `PASS loopback capacity operator proxy scope, projection and redaction` and exits with status 0. The script creates no persistent fixture; confirm the process exits.

The separate Linux workerd witness has additional isolation and cleanup requirements. Follow the [named RPC witness instructions](../README.md#named-rpc-witness). Passing this direct test does not pass that witness or establish hosted evidence.
