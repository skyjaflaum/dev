# Aethersprite Background Worker

Background handles Queue hints for scoped dispatch and runs scheduled repair for due work. PostgreSQL remains authoritative for send starts and settlement. Retention is deferred. The optional MLflow fixture remains off.

## Source ownership

The Aethersprite upstream outbound maintainers own the shared database adapter, MLflow store, origin adapter, and observability helper. This workspace temporarily carries byte-identical copies to keep the pinned imports intact. Coordinate changes through the upstream owner and verify Producer and Background parity before updating these files.

## Local checks

The syntax check parses all pinned JavaScript files, and the test script runs the four pinned observation and retry-delay cases with network, write, and subprocess permissions denied. Queue, scheduled repair, database, signer, receiver, and delivery paths need separate observation before serving. Platform owns deployment configuration.

- [Background entrypoint](experiments/outbound-hosted/background.mjs)
- [Observation tests](experiments/outbound-hosted/observability.test.mjs)
- [Retry-delay tests](experiments/outbound-hosted/mlflow-retry.test.mjs)
- [Pinned dispatch specification](https://github.com/aRustyDev/cHook0f/blob/3d203b4b9dc1435ff72830118588cab55b270a32/docs/design/worker-dispatch.md)
- [MIT source license](LICENSE)
