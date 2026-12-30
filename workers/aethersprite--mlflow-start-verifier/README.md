# Aethersprite MLflow Start Verifier

![Deploy with Cloudflare status](https://img.shields.io/badge/Deploy%20with%20Cloudflare-local%20fixture-lightgrey)

This JavaScript Worker is a private fixture binding for Tenjin’s send-permit Worker. It checks that the presented delivery start matches a committed, current PostgreSQL attempt. The fixture returns a bounded status and leaves the ledger read-only.

- [Worker entrypoint](upstream/experiments/outbound-hosted/mlflow-start-verifier.mjs)
- [Synthetic ledger schema](upstream/experiments/outbound-hosted/mlflow-store.sql)
- [Original fixture and scope](https://github.com/aRustyDev/cHook0f/blob/3d203b4b9dc1435ff72830118588cab55b270a32/experiments/outbound-hosted/MLFLOW-FIXTURE.md)
- [Pinned cross-repository test](https://github.com/aRustyDev/cHook0f/blob/3d203b4b9dc1435ff72830118588cab55b270a32/experiments/outbound-hosted/mlflow-integrated-fixture.mjs)
- [MIT license](LICENSE)

Run `npm ci --ignore-scripts` in the monorepo root and `npm run check:product -- aethersprite`. Local Node tests check the disabled default, caller requirements and bounded request handling with network permission disabled.

The original cross-repository test uses Tenjin revision `e22965b44227ffe749f78682985f44c671f9cb36`. Its CI workflow pins the complete test command and fixture setup. Use isolated PostgreSQL, loopback-only Workerd, synthetic bindings and `TENJIN_R2_LIVE=0`. [Upstream integration workflow](https://github.com/aRustyDev/cHook0f/blob/3d203b4b9dc1435ff72830118588cab55b270a32/.github/workflows/mlflow-tenjin-local.yml)

Keep the fixture disabled by default. An authorized serving release requires its own reviewed caller binding, durable authority, receiver controls and OBS-v1 evidence.
