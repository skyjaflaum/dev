# Tenjin T06 retry consumer model

This opt-in model uses the original `tests/t06/retry-consumer.test.mjs` and `tests/t06/workflow-restart.mjs` from Tenjin commit `b49c79a7e8fcdc386903a03a0bf49eb4863fc655`. The original test body uses the `.fixture.mjs` filename suffix here to keep execution opt-in. See the [original MIT notice](original/LICENSE).

Use Node.js 26 from an isolated offline checkout. Run this command from this fixture directory.

```sh
cd original
node --permission --allow-fs-read="$PWD" --test --test-isolation=none tests/t06/retry-consumer.fixture.mjs
```

The test reads the retry and alarm consumer functions as text and passes synthetic subprocess replies to them. It checks identity and history continuity, deadlines, duplicate JSON keys, fail-closed parsing, and redacted diagnostics. The retained `workflow-restart.mjs` is a source input for the test. This fixture qualifies the local reply model only. Workflow restart, probe subprocesses, D1, scheduled execution, delivery and hosting remain outside this check.
