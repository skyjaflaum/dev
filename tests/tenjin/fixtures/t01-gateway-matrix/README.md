# Tenjin T01 Gateway and Core fixture

The archived inputs are the original Tenjin tests and contract data from `fdf5afc0ed755a925680283030ae3af04acc052a`. The dispatch program checks 66 route contracts with a controlled Core boundary. The full matrix runs Gateway and Core together with local D1, then exercises lost replies using the stock MLflow 3.18.0 client.

Assemble a scratch source tree using the paths under `original/`, removing each `.fixture` suffix. Copy Gateway’s `workers/gateway/index.mjs` and `workers/observability.mjs`, and the original Core module and SQL closure from the staged Worker directories at their matching `workers/` paths. The two observation module copies must match. Verify original body and mode hashes before running.

Use a loopback-only Linux ARM64 environment with Node 26.14.0, Miniflare 5.20261208.1, Workerd 1.20261208.1 and Python 3.12 with the locked MLflow 3.18.0 client. Set `MINIFLARE_MODULE` to the installed Miniflare entrypoint and `PYTHON` to the isolated SDK interpreter. Run from the assembled source directory.

```sh
node tests/t01/gateway-matrix.mjs > gateway-matrix.json
node tests/t01/dispatch.mjs gateway-matrix.json > dispatch.json
```

Use synthetic fixture credentials only. The tests need no artifact storage, delivery binding or hosted endpoint. The retained test data and MIT notice are separate from Worker source admission and hosted OBS-v1.
