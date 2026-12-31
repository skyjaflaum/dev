# Tenjin local Webhook fixtures

![Deploy with Cloudflare status](https://img.shields.io/badge/Deploy%20with%20Cloudflare-local%20fixture-lightgrey)

This workspace preserves the pinned JavaScript SDK-administration and transport-permit fixtures. The private synthetic receiver verifies the local test path. The product Webhook Delivery Worker remains deferred, and no serving routes, production receiver or live delivery bindings are configured here.

The fixtures come from [the pinned Tenjin source](https://github.com/aRustyDev/tenjin/tree/fdf5afc0ed755a925680283030ae3af04acc052a/tests/t05) under the [MIT license](LICENSE). Snapshots under `upstream/workers/core` and `upstream/workers/gateway` belong to their original services. They provide the local database and binding contracts used by the tests.

Run the in-memory SQLite tests from the repository root.

```sh
npm run check --workspace workers/tenjin--webhook-fixture
npm run test --workspace workers/tenjin--webhook-fixture
```

The local checks cover transport projection, delivery permits and the internal permit entrypoint. The native CI cases also use local D1, Miniflare, the pinned stock MLflow SDK and synthetic loopback receiver fixtures. The [upstream test guide](https://github.com/aRustyDev/tenjin/blob/fdf5afc0ed755a925680283030ae3af04acc052a/docs/fixtures/t05/synchronous-test.md) describes their isolation. The separate cross-repository transport-ledger test remains with its owners.


## Original T05 comparator

Set `T05_SYNTHETIC_FIXTURE_VALUE` locally from the [pinned original T05 fixture guide](https://github.com/aRustyDev/tenjin/blob/fdf5afc0ed755a925680283030ae3af04acc052a/docs/microservices/testing/t05-fixtures/index.md). Keep the synthetic value local. Disable shell tracing with `set +x` before invoking the comparator. It reads the four-record capture and performs no network or listener work.

```sh
cd workers/tenjin--webhook-fixture/upstream
python3.12 -B fixtures/t05/compare_oracle.py docs/fixtures/p01/webhooks.json --secret "$T05_SYNTHETIC_FIXTURE_VALUE"
```

Expected redacted result: `Compared 4 upstream records: 2 signed, 2 unsigned`.
