# MaPi Kratos admin proxy fixture

This fixture preserves the MaPi loopback helper used by the Kratos Browser Session direct-revocation scenario. The helper forwards a `DELETE` for a UUID session path when the request uses the expected loopback origin and has no query. Other requests return 404 before the binding is called. Authorization and revocation belong to the downstream service. This fixture is local only. It has no deployment configuration or deploy command.

The [exact JavaScript source](admin-proxy.mjs) and [MIT notice](LICENSE) come from MaPi revision `45afa4f7c7f115bb88be002035e4c7be387645aa`. The source uses only Web APIs and the `KRATOS_ADMIN` binding supplied by the consumer. The test harness supplies an in-memory implementation with two synthetic sessions. Its fixture assertion header is test data.

## Run the unit test

Use the repository's pinned Node.js 26.14.0. From the repository root, run:

```sh
node --test tests/mapi/fixtures/kratos-admin-proxy/admin-proxy.test.mjs
```

The [test](admin-proxy.test.mjs) starts the [fixture runner](run.mjs) with an empty environment and filesystem access limited to the two input files. The runner verifies the source checksum and restricts network, filesystem writes, and child processes before importing the helper. It exercises nine cases covering forwarding, request shape, the stub's authorization decision, and a missing binding. The test starts no listener and uses no account, credential, remote service, or real session. The current product and global migration checks discover it through the MaPi test directory.

The direct handler test covers the proxy contract with a synthetic binding. Browser Session validation, Engine effects and journal, Worker telemetry, and hosted qualification require their own evidence.
