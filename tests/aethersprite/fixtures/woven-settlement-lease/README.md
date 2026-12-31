# Woven MLflow settlement lease fixture

This opt-in fixture preserves the original Woven MLflow settlement lease regression and its exact imported PostgreSQL helpers from Aethersprite source `0ec054d6c192f933a63f0e8e7718d7a6371bcc93`. It checks settlement after a transaction waits past the lease, a racing claim and settlement serialization, claim epoch replacement, stale caller clocks, contention on attempt authorization, and the once-only durable receipt for a successful settlement.

The test connects only to `127.0.0.1/fixture`, rejects URL options and requires `TENJIN_R2_LIVE=0` and `TENJIN_REPLAY_ENABLED=0`. Use a fresh disposable PostgreSQL cluster/database for each run and tear it down after the test. Its independent read-only PostgreSQL queries verify durable delivery outcome, attempt receipts, lease claims, and lock waits; it does not prove Worker behavior, Cloudflare telemetry, hosted bindings, external delivery, or production safety.

From repository root, run the original test directly with the pinned local Node/package cache and a disposable PostgreSQL 16 database that is reachable only over loopback. Do not run against a shared or persistent database:

```sh
TENJIN_R2_LIVE=0 TENJIN_REPLAY_ENABLED=0 LOCAL_POSTGRES_URL='postgresql://fixture:FIXTURE_ONLY@127.0.0.1/fixture' node tests/aethersprite/fixtures/woven-settlement-lease/experiments/outbound-hosted/mlflow-settlement-lease-fixture.mjs
```

The fixture path and filename keep it out of ordinary product discovery. No production Worker source, package manifest, root lockfile, or serving configuration is changed.
