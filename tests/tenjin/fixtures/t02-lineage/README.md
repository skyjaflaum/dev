# Original Tenjin T02 Lineage fixture

The [original Workerd driver](original/tests/t02/lineage.mjs.fixture) and [SDK test](original/tests/t02/lineage_sdk.py.fixture) exercise the Gateway, Core and D1 with the stock MLflow client. The tests cover lineage associations, the original Registry URI, invalid transaction inputs, a fixture-only revocation race, and expired and revoked credentials. They come from Tenjin commit `fdf5afc0ed755a925680283030ae3af04acc052a` under the included [MIT license](LICENSE). The runner's revocation injection affects only the temporary module held in Workerd memory.

From a matching monorepo checkout, prepare a new destination inside owned mode-`0700` scratch. The assembler validates the exact inputs against [the manifest](input-pins.json) and restores the donor-relative paths.

```sh
python3 -I -B tests/tenjin/fixtures/t02-lineage/prepare-lineage.py /absolute/private/scratch/project
```

In the reviewed disconnected Linux ARM64 test environment, use Node `26.14.0` and the loopback-only adapter for Miniflare `5.20261129.0-beta` and Workerd `1.20261129.1`. Set `MINIFLARE_MODULE` to that adapter and `PYTHON` to the pinned local Python `3.12.13` wrapper with dependencies from the included requirements lock and reviewed offline wheelhouse. In the materialized project run `node tests/t02/lineage.mjs` and retain the two bounded PASS lines. Keep the generated seed identifier and raw logs in disposable scratch. The test stays opt-in and does not change staged runtime source or the separate T02 Fault fixture. Hosted observations remain required for serving.
