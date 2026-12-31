# Aethersprite MLflow Worker fixture

This opt-in test runs the original Producer and Background entrypoints against disposable PostgreSQL. The donor uses synthetic Tenjin permit, receiver and signer bindings. It checks the old-schema upgrades, scoped admission, dispatch receipts, retries, ambiguous results and scheduled repair. The fixture is from cHook0f commit `3d203b4b9dc1435ff72830118588cab55b270a32`. [Original fixture](original/experiments/outbound-hosted/mlflow-worker-fixture.mjs) · [Exact inputs](input-pins.json) · [MIT notice](original/LICENSE)

Reconstruct the original checkout paths from this fixture and the pinned Worker and test files in the monorepo. The donor CI uses Node 24.22.3 and PostgreSQL 17 Alpine. The retained private replay tools use Node 26.14.0 and Debian PostgreSQL 17.12. Record the environment with the result. In the isolated Linux guest use the original npm cache and a disposable PostgreSQL database named `fixture` on IPv4 loopback. Set `LOCAL_POSTGRES_URL` to that fixture connection before invocation. [Donor CI step](https://github.com/aRustyDev/cHook0f/blob/3d203b4b9dc1435ff72830118588cab55b270a32/.github/workflows/mlflow-local.yml#L24-L61)

```sh
python3 tests/aethersprite/fixtures/mlflow-worker/prepare.py "$SCRATCH/original"
cd "$SCRATCH/original/experiments/outbound-hosted"
npm ci --offline --ignore-scripts --no-audit --no-fund
TENJIN_R2_LIVE=0 node mlflow-worker-fixture.mjs
```

The original fixture emits a single success marker and removes its temporary schemas. Verify zero remaining `fixture_` and `legacy_` schemas independently before shutting down PostgreSQL. This fixture is separate from the Workerd Queue test and the cross-repository Tenjin smoke. It supplies local evidence for Producer, Dispatch and Repair. Hosted role qualification follows the respective OBS-v1 gates.
