# T04 tracking artifact listings

This opt-in fixture runs the original T04 artifact listing assertions on the Tenjin Gateway and Core Workers with disposable D1. The original `tracking-list.mjs.fixture` is byte-exact from `tests/t04/tracking-list.mjs` at `fdf5afc0ed755a925680283030ae3af04acc052a`, under the included MIT notice.

The local runner seeds synthetic catalog generations and grants. The assertions check run and logged-model roots, directory rules, pagination, cursor rejection, tombstones, and grant withdrawal and restoration. The runner reads back the catalog row count and restored grant before disposing of D1. It uses no Transfer service, artifact storage, outbound delivery, or external account. The original joined SDK and Browser recovery workflow remains a separate qualification.

From the repository root, use an offline loopback environment with Miniflare `5.20261208.1` and Workerd `1.20261208.1` installed locally. Point `MINIFLARE_MODULE` at the absolute local Miniflare entrypoint, then run

```sh
TENJIN_T04_LOCAL=1 MINIFLARE_MODULE=/absolute/path/to/miniflare/dist/src/index.js \
  node tests/tenjin/fixtures/t04-original-artifact-list/run.mjs
```
