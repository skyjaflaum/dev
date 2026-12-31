# Tenjin T02 experiment lifecycle and prototype migrations

The original fixtures come from Tenjin `fdf5afc0ed755a925680283030ae3af04acc052a`. The prototype suite runs the ordered migrations against fresh and populated local D1, then verifies retained legacy records, bounded export claims and post-upgrade event behavior. The experiment suite uses the stock MLflow client and the original Gateway and Core to verify rename, scoped search and pagination, soft deletion, restoration and revocation.

Assemble the paths under `original/` in a private fixture root, stripping each `.fixture` suffix. Use the exact staged Gateway, Core and Export modules and SQL named by the two migration manifests and the binding helper. Compare all staged inputs with the donor before copying them to their original `workers/` paths. Keep additional legacy SQL in the test fixture.

Run from that root with the executor isolated to loopback. Use Node 26.14.0, Miniflare 5.20261208.1, Workerd 1.20261208.1 and Python 3.12 with the exact donor lock for MLflow 3.18.0. Set `MINIFLARE_MODULE` and `PYTHON` to the verified local tool inputs.

```sh
node tests/t02-d1/prototype-migrations.mjs
node tests/t02-d1/experiments.mjs
```

Keep synthetic identities, R2, delivery and hosting outside the execution scope. The root lock and runtime configuration are outside this fixture.
