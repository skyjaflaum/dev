# P01 local MLflow oracle

These synthetic captures record an isolated [MLflow 3.18.0 SDK and server](https://github.com/mlflow/mlflow/tree/ba41106d110b67096384da12b6b85473457598db) run. The oracle used Python 3.12.13, a loopback server and receiver, and a disposable SQLite database.

- [SDK readback and error cases](oracle.json) includes server discovery, experiment and run readback, Registry aliases, and errors for a missing run, duplicate experiment and immutable parameter. The recorded fallback PUT after failed discovery is upstream behavior for comparison. Consult the [Tenjin route contract](../../../design/worker-seams/contracts.md#mlflow-3180-public-routes) for the supported operations.
- [Webhook captures](webhooks.json) contains four synthetic envelopes with the exact request body and headers from the local receiver. Two cases include a signature header and two omit it. Treat the bodies and headers as fixed comparison inputs.

The [pinned oracle script](https://github.com/aRustyDev/tenjin/blob/fdf5afc0ed755a925680283030ae3af04acc052a/scripts/p01/oracle.py), [hash-locked requirements](https://github.com/aRustyDev/tenjin/blob/fdf5afc0ed755a925680283030ae3af04acc052a/scripts/p01/requirements.lock), and [donor fixture procedure](https://github.com/aRustyDev/tenjin/blob/fdf5afc0ed755a925680283030ae3af04acc052a/docs/fixtures/p01/README.md) belong to the donor checkout. Use that checkout to reproduce the oracle in an isolated local environment. The imported files preserve the recorded bytes for comparison without running the harness.

See the [T01 route and lineage guide](../t01/README.md) for dependent checks. The [donor MIT notice](../../../LICENSE) accompanies these fixture files.
