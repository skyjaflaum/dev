# MaPi Kratos Courier relay fixture

This package preserves the local Courier relay from [MaPi commit `45afa4f7`](https://github.com/aRustyDev/MaPi/tree/45afa4f7c7f115bb88be002035e4c7be387645aa/src/workers/kratos) under the [MIT License](LICENSE).

The [Worker entrypoint](upstream/src/workers/kratos/operator/courier-relay.mjs) handles a scheduled sweep and Queue delivery to its lease handler. A SQLite Durable Object stores the sweep cursor. The Worker sends opaque message IDs from one synthetic PostgreSQL network, claims a lease with the pinned `pg` adapter, and requests retry after every Queue attempt. Provider dispatch and fenced settlement belong to the separately held Courier serving contract. [Courier specification](https://github.com/aRustyDev/MaPi/blob/45afa4f7c7f115bb88be002035e4c7be387645aa/docs/src/kratos/workers/courier.md)

Run the npm checks from the monorepo root on Node 26.14.0.

```sh
npm ci --ignore-scripts --no-audit --no-fund
npm run check --workspace workers/mapi--kratos-courier-relay-fixture
npm run test --workspace workers/mapi--kratos-courier-relay-fixture
```

The unit test exercises the original SQLite scan with a temporary directory and no network permission. The original [PostgreSQL adapter test](upstream/src/workers/kratos/operator/courier-db.test.mjs) requires an isolated synthetic database seeded with the Courier job and [lease table](upstream/src/workers/kratos/courier-lease.sql). The [upstream scheduled and Queue check](https://github.com/aRustyDev/MaPi/blob/45afa4f7c7f115bb88be002035e4c7be387645aa/src/workers/kratos/operator/courier-relay.test.sh) describes the stock Kratos setup, duplicate claim and Durable Object restart checks. Serving Courier requires separate provider and settlement evidence, plus an approved OBS-v1 handoff.
