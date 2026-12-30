# Original Tenjin T02 D1 witness

This opt-in fixture runs the original Gateway and Core transaction witness from Tenjin commit `fdf5afc0ed755a925680283030ae3af04acc052a` against disposable Workerd D1. It exercises scoped authorization, rollback after an outbox insertion, one unsent revision-pinned row, concurrent Registry versions, one committed version after an SDK response loss, metric deduplication, lineage, and verified credential revocation. The local binding has no sender, receiver, Queue or R2 service.

Use a loopback-only runtime with Node 26.14.0, Miniflare and Workerd `5.20261208.1` and `1.20261208.1`, and Python 3.12 with MLflow 3.18.0 installed from [the original SDK lock](scripts/p01/requirements.lock). Run from the monorepo root with absolute paths to the Miniflare module and Python executable.

```sh
MINIFLARE_MODULE=/absolute/path/to/miniflare/dist/src/index.js \
PYTHON=/absolute/path/to/python3.12 \
sh tests/tenjin/fixtures/t02-d1-original-witness/run-local.sh
```

The launcher assembles the admitted Gateway and Core sources and migration inputs in scratch, then invokes the donor witness in explicit local mode with a clean environment. It removes the scratch layout on exit. The original source and its [MIT license](LICENSE) are preserved. This validates the local transaction and cleanup path. Hosted use requires the release owner's OBS-v1 evidence.
