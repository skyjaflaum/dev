# Tenjin P02 tracking fixture

This opt-in fixture preserves the original tracking tests, run instructions, SDK lock and MIT notice from Tenjin `fdf5afc0ed755a925680283030ae3af04acc052a`. The two original hosts exercise the same stock MLflow 3.18.0 client. The SQLite harness additionally verifies that foreign and revoked credentials cannot write tags, and the Workerd harness verifies the Gateway service binding and D1.

Use a fresh private fixture root. Copy the paths under `original/` to that root, removing each `.fixture` suffix. From the staged Workers, copy `workers/gateway/index.mjs` and `workers/observability.mjs` under `workers/tenjin--gateway`, and `workers/core/{index,tracking,registry,artifacts}.mjs`, `workers/core/{schema,tracking}.sql` and `workers/artifacts/grant.mjs` under `workers/tenjin--core`. Preserve their paths relative to each Worker package. Check the copied files against the pinned source before running.

Run with network access restricted to loopback. Use Node 26.14.0, Miniflare 5.20261208.1, Workerd 1.20261208.1 and Python 3.12 with the exact `scripts/p01/requirements.lock`. Set `MINIFLARE_MODULE` and `PYTHON` to those local inputs and disable MLflow telemetry and delivery. [Original P02 notes](original/docs/fixtures/p02/README.md.fixture)

```sh
node tests/p02/sdk.mjs
node tests/p02/workerd.mjs
```
