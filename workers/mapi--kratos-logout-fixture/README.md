# Kratos Synthetic Logout Fixture

![Deploy with Cloudflare status](https://img.shields.io/badge/Deploy%20with%20Cloudflare-local%20fixture-lightgrey)

This JavaScript fixture exercises scoped local session closure and logout cleanup using synthetic callbacks and a SQLite Durable Object. Its source is pinned to MaPi commit `45afa4f7c7f115bb88be002035e4c7be387645aa` and carries the MIT license. The fixture exposes test-only actions and belongs in an isolated test environment.

From the repository root, run the package check:

```sh
npm run check --workspace workers/mapi--kratos-logout-fixture
```

The separate original local witness uses Wrangler `4.165.0`, the exact original descriptor in protected scratch, and the unchanged client at its fixed loopback address. Run it in a disposable zero-NIC guest with fresh private SQLite state and offline, pinned dependencies. It checks scope and generation denial, local closure while cleanup is pending, lost-reply replay, unaffected neighboring handles and an authentication race. The expected success marker is `workerd scoped logout: passed`.

The witness teardown includes the listener, temporary descriptor, and SQLite state. The synthetic callbacks cover local closure and cleanup. Real upstream session invalidation and password verification require separate evidence. The [pinned upstream fixture notes](https://github.com/aRustyDev/MaPi/blob/45afa4f7c7f115bb88be002035e4c7be387645aa/src/workers/kratos/logout-fixture.md) describe the original fixture and adjacent tests.

The Kratos Control and Verifier owners retain their serving holds. Verifier qualification requires independent proof of its own operation. Hosted serving has separate isolation and observability requirements.
