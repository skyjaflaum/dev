# Aethersprite Woven original observability fixture

This opt-in test preserves the original Woven donor `0ec054d6c192f933a63f0e8e7718d7a6371bcc93` assertions. This opt-in fixture uses the archived runtime inputs from Expanded Smoke, which landed on Aethersprite staging through #315. Verify the retained input pins against the stage under test. Its [MIT notice](../woven-expanded-smoke/original/LICENSE) applies.

For a private isolated run, copy the 14 pinned source inputs from `../woven-expanded-smoke/original/` with their `experiments/outbound-hosted/` and `experiments/outbound-local/` paths intact into owner-only scratch. Copy `observability.test.fixture.mjs` to `experiments/outbound-hosted/observability.test.mjs` there. Compare each mode and hash with the exact donor and copy the pinned `experiments/outbound-hosted/package.json` and `experiments/outbound-hosted/package-lock.json` from `../woven-expanded-smoke/original/` into that same scratch directory. The 14 source inputs are:

- `experiments/outbound-hosted/background.mjs`
- `experiments/outbound-hosted/body.mjs`
- `experiments/outbound-hosted/database.mjs`
- `experiments/outbound-hosted/dispatch.mjs`
- `experiments/outbound-hosted/local-deadline.mjs`
- `experiments/outbound-hosted/mlflow-dispatch.mjs`
- `experiments/outbound-hosted/mlflow-profile.mjs`
- `experiments/outbound-hosted/mlflow-retry.mjs`
- `experiments/outbound-hosted/mlflow-store.mjs`
- `experiments/outbound-hosted/observability.mjs`
- `experiments/outbound-hosted/ordinary-retry.mjs`
- `experiments/outbound-hosted/producer.mjs`
- `experiments/outbound-local/origin.mjs`
- `experiments/outbound-local/signature.mjs`

With Node 26.14.0 and npm 11.21.3, an integrity-verified local cache containing the pinned `pg@8.16.3` closure, and OS-level denial of all sockets, run from the scratch `experiments/outbound-hosted` directory:

```sh
npm ci --offline --ignore-scripts --no-audit --no-fund --omit=dev
node --test observability.test.mjs
```

Confirm socket denial before and after, use a scrubbed environment, and remove scratch and process descendants afterward. This fixture does not enable serving or delivery; OBS-v1 observation and independent review remain required. No test result is asserted here.
