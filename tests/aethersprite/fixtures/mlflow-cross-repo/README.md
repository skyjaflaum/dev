# Original Aethersprite and Tenjin MLflow fixture

This opt-in fixture preserves the original runner from cHook0f `3d203b4b9dc1435ff72830118588cab55b270a32` under its [MIT license](original/LICENSE). The [original guide](https://github.com/aRustyDev/cHook0f/blob/3d203b4b9dc1435ff72830118588cab55b270a32/experiments/outbound-hosted/MLFLOW-FIXTURE.md) specifies the local invocation. `input-pins.json` records the exact donor, source rows and Tenjin companion. The sender file must already be present from the separately reviewed original sender scope. Stage that prerequisite and recheck source pins before claiming staged parity.

Inside a disposable network-disabled Linux ARM64 environment with Node 26.14.0 and a private PostgreSQL 17 cluster, populate a new directory from the pinned workspaces. Set `overlay` to a fresh child of an owned scratch directory, `workspace` to the Aethersprite monorepo root and `tenjin` to the exact pinned Tenjin source. Use a preseeded npm cache, a dedicated synthetic database named `fixture` bound only to 127.0.0.1 and empty npm user/global configuration.

```sh
python3 -B "$workspace/tests/aethersprite/fixtures/mlflow-cross-repo/prepare.py" \
  "$workspace" "$tenjin" "$overlay"
cd "$overlay/aethersprite/experiments/outbound-hosted"
npm ci --omit=dev --offline --ignore-scripts --no-audit --no-fund
TENJIN_REPO="$overlay/tenjin" TENJIN_R2_LIVE=0 \
  LOCAL_POSTGRES_URL="$local_fixture_url" node mlflow-cross-repo.mjs
```

The two HTTP receivers bind loopback. The original assertions exercise SQLite admission and PostgreSQL receipts, signed and unsigned requests, policy withdrawal before a send, a dropped local response and a 429 retry. Use synthetic inputs only. Confirm the temporary fixture schema is gone, stop the disposable database and remove the owned scratch after the run.
