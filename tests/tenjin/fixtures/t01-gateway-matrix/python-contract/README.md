# Tenjin T01 original Python contracts

The opt-in source archive preserves the original route-catalog, lineage-reference and stock MLflow retry tests from Tenjin `fdf5afc0ed755a925680283030ae3af04acc052a`. The original local MLflow lineage probes remain available alongside the tests. The wire comparison uses the frozen lineage snapshot. [Original T01 tests](https://github.com/aRustyDev/tenjin/tree/fdf5afc0ed755a925680283030ae3af04acc052a/tests/t01)

Restore the files below `original/` in a disposable fixture root, removing each `.fixture` suffix. Install `scripts/p01/requirements.lock` from the pinned wheel archive with hashes enforced. Use Python 3.12.13 and pair the tests with the original T01 Gateway matrix. Keep the local MLflow server restricted to loopback, use disposable SQLite and artifact state, and disable telemetry, hosted webhook delivery and R2 access.

Run `python -B -m unittest discover -s tests/t01 -p 'test_*.py'`, then `python -B scripts/t01/lineage_relations.py` and `python -B scripts/t01/oracle.py`. The wire fixture preserves the recorded absence of the upstream direct Registry model ID. The second oracle checks the model URI and backlink controls. The fixtures establish the upstream client and server baseline for the Gateway contract. They grant no hosted qualification.
