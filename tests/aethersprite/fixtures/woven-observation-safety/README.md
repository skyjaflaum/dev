# Woven observation-safety fixture

This opt-in fixture retains the original nine-case test from the private cHook0f source revision `0ec054d6c192f933a63f0e8e7718d7a6371bcc93`. The exact source inputs are listed in `input-pins.json`. The corresponding [MIT notice](../woven-database-lifecycle/LICENSE) and three helper modules come from the independently reviewed Woven Database Lifecycle scope. Three more modules come from the staged Background Worker. The private Background module here is fixture input.

Use a disposable checkout containing both scopes, Node 26.14.0, npm 11.21.3 and a preseeded package cache. From the checkout root, install with `npm ci --offline --ignore-scripts --no-audit --no-fund`. In a socket-denied shell, assemble the exact donor layout under a fresh, separately owned scratch directory. Set `scratch` to that directory's absolute path.

```sh
workspace="$(pwd -P)"
python3 -B tests/aethersprite/fixtures/woven-observation-safety/prepare.py "$workspace" "$scratch/overlay"
ln -s "$workspace/node_modules" "$scratch/overlay/node_modules"
(
  cd "$scratch/overlay" &&
  node --permission --allow-fs-read=. --allow-fs-read="$workspace/node_modules" \
    --test --test-isolation=none --test-reporter=tap \
    experiments/outbound-hosted/observation-safety.test.mjs
)
```

Remove the owned overlay after the run. The PostgreSQL client loads through the original import graph. The cases use in-process stores and service bindings for deadlines, acknowledgement, observer failure and settlement. They require no database connection, production bindings or delivery credentials.
