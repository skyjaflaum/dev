# MaPi Kratos Stage A fixed-input fixture

![Deploy with Cloudflare status](https://img.shields.io/badge/Deploy%20with%20Cloudflare-local%20fixture-lightgrey)

This private JavaScript Worker pins a single synthetic session handle for a fixed Stage A scope and exposes named input and scope bindings. It validates the active identity and session around each read, clears the pin after expiry, and keeps the raw handle in instance memory. The original test covers scope and session denials, eviction and restart, and a later pin surviving an older timer. Its server-side browser and session modules supply the original scope checks. [Pinned original entrypoint](https://github.com/aRustyDev/mapi/blob/45afa4f7c7f115bb88be002035e4c7be387645aa/src/workers/kratos/race-stage-input.mjs)

The disabled descriptor is archived as a `.fixture` file. The Workerd test uses synthetic scope and identity bindings and disposable SQLite. Install the pinned toolkit offline and run the test with loopback as the only available network.

```sh
npm run check --workspace workers/mapi--kratos-stage-input-fixture
npm ci --offline --ignore-scripts --no-audit --no-fund --workspaces=false --prefix workers/mapi--kratos-stage-input-fixture/upstream
npm run test:workerd --workspace workers/mapi--kratos-stage-input-fixture
```

Keep the example topology inactive. Kratos Control and Browser session maintainers own the private scope, input and session authority bindings and must obtain matching OBS-v1 before first hosted use and by Prototype exit.
