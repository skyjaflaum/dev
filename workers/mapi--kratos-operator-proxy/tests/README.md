# MaPi Kratos operator proxy direct test

Use Node 26.14.0 and npm 11.21.3 from the monorepo root with the checked-in package lock.

```sh
npm test --workspace workers/mapi--kratos-operator-proxy
```

The parent checks the exact Node version and rejects every extra argument. It starts a child Node process with an empty environment and exactly three file read grants for the bootstrap, original proxy and original test. The child runs with network, filesystem writes, child processes, workers, addons and FFI denied. On macOS the bootstrap removes only `__CF_USER_TEXT_ENCODING` before asserting that the environment is empty.

Before importing the original fixture, the bootstrap installs a counted throwing global `fetch`. It checks that the fixture made no fetch calls after import, including when the donor catches a fetch failure. The test uses a loopback-shaped request URL and calls the handler in process. It binds no listener, starts no workerd and contacts no operator service. Its mock captures the fixed project, synthetic operator token, list action, limit and empty cursor passed to the binding.

The original fixture expects a projected 200 response, 403 for malformed authorization, and 404 for an added project query, malformed project configuration and a wrong port. The invalid cases must not call the binding. A thrown binding error must return 503 with only the `unavailable` status and must not expose the synthetic token. The parent prints `PASS loopback capacity operator proxy scope, projection and redaction` with one trailing newline only after a successful child exit, no child error or signal, and exact child stdout. Child output is bounded and failures produce a generic redacted parent error.

The [Linux named RPC witness](../README.md#named-rpc-witness) has its own isolation and cleanup requirements. Serving evidence is tracked separately.
