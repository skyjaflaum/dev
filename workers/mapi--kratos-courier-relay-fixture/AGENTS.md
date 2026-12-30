# MaPi Kratos Courier relay fixture

- Trace the [relay](upstream/src/workers/kratos/operator/courier-relay.mjs) from the SQLite sweep cursor through the opaque Queue ID to the PostgreSQL lease claim. Preserve the retry-after-claim behavior while provider dispatch and fenced settlement remain with the serving Courier.
- Pick the [fixture check](README.md) that exercises the changed boundary. The default SQLite scan uses local disposable state. The [lease adapter test](upstream/src/workers/kratos/operator/courier-db.test.mjs) requires isolated synthetic PostgreSQL. Record scheduled and Queue behavior separately from each direct fixture result.
