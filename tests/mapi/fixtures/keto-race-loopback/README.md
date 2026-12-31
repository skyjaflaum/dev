# MaPi Keto local race fixture

This opt-in fixture preserves the original MaPi race relay, smoke relay and evaluator Worker with the two original relay tests. The Workerd check uses a disposable SQLite `AdminRaceHold` and synthetic service bindings. It checks loopback authorization, a single scoped hold, release and terminal state, and redirect handling through the smoke relay.

Use Node 26.14.0, npm 11.21.3 and a populated npm cache in a loopback-only environment. From the monorepo root, run:

```sh
fixture=tests/mapi/fixtures/keto-race-loopback
npm --prefix "$fixture" ci --workspaces=false --offline --ignore-scripts --no-audit --no-fund
npm --prefix "$fixture" test --workspaces=false
```

The direct relay tests use synthetic Node bindings. The Workerd test uses the real relay, evaluator and hold object with local doubles for the upstream evaluator, Admin and Control. The fixture has no deployment manifest or actual credentials. Its [MIT license](LICENSE) comes from the recorded MaPi source revision. The serving evaluator, owner, grants and hosted OBS-v1 remain under their separate review.
