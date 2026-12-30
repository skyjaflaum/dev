# Kratos Synthetic Logout Fixture

![Deploy with Cloudflare status](https://img.shields.io/badge/Deploy%20with%20Cloudflare-local%20fixture-lightgrey)

This JavaScript fixture exercises scoped local session closure and logout cleanup using synthetic callbacks and a SQLite Durable Object. Its source is pinned to MaPi commit `45afa4f7c7f115bb88be002035e4c7be387645aa` and carries the MIT license. The fixture exposes test-only actions and belongs in an isolated test environment.

From the repository root, run the package check:

```sh
npm run check --workspace workers/mapi--kratos-logout-fixture
```

The separate original local witness uses Wrangler `4.165.0`, the exact original descriptor in protected scratch, and the unchanged client at its fixed loopback address. Run it in a disposable zero-NIC guest with fresh private SQLite state and offline, pinned dependencies. It checks scope and generation denial, local closure while cleanup is pending, lost-reply replay, unaffected neighboring handles and an authentication race. The expected success marker is `workerd scoped logout: passed`.

Stop the owned local processes and verify listener, temporary descriptor and SQLite cleanup after the run. On an ambiguous or failed attempt, discard the guest state before a reviewed retry. The callbacks are synthetic: these checks do not establish real upstream session invalidation or password verification. The [pinned upstream fixture notes](https://github.com/aRustyDev/MaPi/blob/45afa4f7c7f115bb88be002035e4c7be387645aa/src/workers/kratos/logout-fixture.md) describe the original fixture and adjacent tests.

The Kratos Control and Verifier owners retain their serving holds. Prepare each affected role and verify the exact task, candidate and configuration against OBS-v1 before refinement. Resume an affected slice after independent review of its local result and cleanup and a matching gate pass; Verifier evidence remains open until its own operation is independently verified. First hosted use requires separately authorized isolation and deployed logs, traces and metrics, and serving Workers require an isolated Cloudflare witness before Prototype exit. Preserve existing privacy controls and disabled paths, and record outcomes through the implementation evidence handoff.
