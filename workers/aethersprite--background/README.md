# Aethersprite Background Worker

![Deploy with Cloudflare status](https://img.shields.io/badge/Deploy%20with%20Cloudflare-awaiting%20platform%20configuration-lightgrey)

Background handles Queue hints for scoped dispatch and runs scheduled repair for due work. PostgreSQL remains authoritative for send starts and settlement. Retention is deferred. The optional MLflow fixture remains off.

## Source ownership

The Aethersprite upstream outbound maintainers own the shared database adapter, MLflow store, origin adapter, and observability helper. This workspace temporarily carries byte-identical copies to keep the pinned imports intact. Coordinate changes through the upstream owner and verify Producer and Background parity before updating these files.

## Local checks

The syntax check parses all pinned JavaScript files. The test script runs six observation, retry-delay and signing profile cases with network, write and subprocess permissions denied. The signing profile uses synthetic bytes and a fixture key. Queue, scheduled repair, database, signer, receiver and delivery paths need separate observation before serving. Platform owns deployment configuration.

- [Background entrypoint](experiments/outbound-hosted/background.mjs)
- [Observation tests](experiments/outbound-hosted/observability.test.mjs)
- [MLflow signing profile tests](experiments/outbound-hosted/mlflow-profile.test.mjs) from the [original local transport workflow](https://github.com/aRustyDev/cHook0f/blob/3d203b4b9dc1435ff72830118588cab55b270a32/.github/workflows/mlflow-local.yml)
- [Retry-delay tests](experiments/outbound-hosted/mlflow-retry.test.mjs)
- [Pinned dispatch specification](https://github.com/aRustyDev/cHook0f/blob/3d203b4b9dc1435ff72830118588cab55b270a32/docs/design/worker-dispatch.md)
- [MIT source license](LICENSE)
