# Aethersprite Producer Worker

![Deploy with Cloudflare status](https://img.shields.io/badge/Deploy%20with%20Cloudflare-awaiting%20platform%20configuration-lightgrey)

The Producer admits approved events for an authenticated application scope. The trial exposes the two POST aliases for /api/v1/event and returns scoped results for rejected or duplicate submissions. The pinned JavaScript entrypoint retains its relative imports and uses the ORIGIN PostgreSQL binding through the existing adapter. Its source plan keeps intent, matching, and outbox changes in the authorized transaction.

## Local validation

This workspace uses Node 26.14.0 and pg 8.16.3. Run the check and test workspace scripts after installing the approved destination dependencies. The unit fixture covers guarded replay activation and rejection of the legacy replay route. A positive durable admission test also needs the isolated PostgreSQL origin, the exact SQL schema and grants, and the shared synthetic harness. The database and Producer OBS-v1 gates remain open.

The Background Worker, receiver, SQL fixtures, and shared configuration generator have separate ownership. Optional fixture and delivery paths use their existing controls. Deployment is managed through aRustyDev/platform when an approved target exists.

- [Worker entrypoint](experiments/outbound-hosted/producer.mjs)
- [Replay containment test](experiments/outbound-hosted/mlflow-replay-containment.test.mjs)
- [Worker plan](../../.agents/plans/aethersprite/producer/worker-producer-api.md)
- [Source license](LICENSE)
- [Pinned runtime assessment](https://github.com/aRustyDev/cHook0f/blob/3d203b4b9dc1435ff72830118588cab55b270a32/docs/design/runtime-analysis.md)
