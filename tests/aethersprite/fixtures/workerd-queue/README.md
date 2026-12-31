# Aethersprite bundled Workerd Queue fixture

This local fixture exercises the original Producer and Background Workers from cHook0f commit 3d203b4b9dc1435ff72830118588cab55b270a32. The original test queues an admitted delivery, verifies its durable PostgreSQL result, repeats the wakeup after completion, and checks for one receiver effect and two acknowledgement observations. Both Worker closures on the projected Aethersprite staging base match the exact donor blobs listed in input-pins.json. [Original MIT notice](original/LICENSE) · [Original test](original/experiments/outbound-hosted/mlflow-workerd-fixture.mjs)

Use the original offline tool lock and exact donor builder to prepare the two JavaScript bundles. The native test requires an isolated disposable PostgreSQL server at 127.0.0.1, with database fixture and a synthetic role permitted to create and drop the fixture database. In a separately approved offline runtime, set TENJIN_R2_LIVE=0, LOCAL_POSTGRES_URL to the owned fixture connection, and MLFLOW_BUILD_DIR to the donor bundle directory. Run node mlflow-workerd-fixture.mjs from original/experiments/outbound-hosted after installing its unchanged offline package lock. The Postgres, Queue, receiver and permit inputs in this test are local synthetic fixtures. No Cloudflare account, external listener, delivery or serving configuration is needed.

The network-denied host companion is the original node --test check-readback.test.mjs from the same directory. It checks preflight manifests and configuration guards with synthetic inputs. Workerd/PostgreSQL execution remains separately scoped.

## Woven configuration readback companion

The unchanged companion from Woven donor `0ec054d6c192f933a63f0e8e7718d7a6371bcc93` uses the same validator, renderer, and [synthetic example](original/experiments/outbound-hosted/readback.example.json) as the original readback test. Both suites run in the Aethersprite product checks. Run the Woven suite from the repository root with

```sh
node --test --test-reporter=tap tests/aethersprite/fixtures/workerd-queue/original/experiments/outbound-hosted/check-readback.woven.test.mjs
```

The test uses in-memory configuration and synthetic values. It creates no configuration files and makes no network requests.
