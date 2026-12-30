# Aethersprite Queue retry and dead-letter fixture

![Deploy with Cloudflare status](https://img.shields.io/badge/Deploy%20with%20Cloudflare-local%20fixture-lightgrey)

This fixture runs two JavaScript Workers in one workerd instance. The source Worker acknowledges a successful message and retries a deliberately failing message. The sink Worker receives that message after retry exhaustion. Both send receipts to synthetic service bindings inside Miniflare.

- [Source Worker](docs/source-worker.md)
- [Dead-letter sink Worker](docs/dead-letter-sink.md)
- [Original Worker handlers and integration assertions](upstream/mlflow-dlq-provider-fixture.mjs)
- [Pinned upstream fixture and its scope](https://github.com/aRustyDev/cHook0f/blob/3d203b4b9dc1435ff72830118588cab55b270a32/experiments/outbound-hosted/MLFLOW-FIXTURE.md)
- [MIT license](LICENSE)

Run `npm run test --workspace @skyaflaum/aethersprite-mlflow-dlq-fixture` after installing the root lock. The test launcher sets the live R2 flag to zero and confines the Miniflare runtime to loopback. The original integration assertions are unchanged.

The fixture verifies workerd retry exhaustion and acknowledgment behavior. The production dispatch gate requires independent evidence for the actual queue, repair path, receipt, and OBS-v1.
