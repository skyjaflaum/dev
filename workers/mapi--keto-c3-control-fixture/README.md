# Keto C3 control and proxies

![Deploy with Cloudflare status](https://img.shields.io/badge/Deploy%20with%20Cloudflare-local%20fixture-lightgrey)

This fixture preserves MaPi's C3 operator control, evaluator proxy and loopback relay. The original Node tests verify explicit opt-in, exact synthetic scope, bounded commands and isolated evaluator failure. An opt-in Workerd case connects the unchanged entrypoints through local service bindings and synthetic registry and owner objects. Public MaPi `45afa4f7c7f115bb88be002035e4c7be387645aa` and retained Woven `4df919fbc2acce0df18e8a42060b510ccec6d82e` agree on the original JavaScript closure and MIT notice. [Original Keto source](https://github.com/aRustyDev/mapi/tree/45afa4f7c7f115bb88be002035e4c7be387645aa/src/workers/keto-admin)

Run `npm run check:product -- mapi` to include the four original Node cases. For the separate Workerd witness, install the pinned test toolkit from the reviewed cache using `npm ci --prefix workers/mapi--keto-c3-control-fixture/upstream --workspaces=false --offline --ignore-scripts --no-audit --no-fund`. Then run `npm run test:workerd --workspace @skyaflaum/mapi-keto-c3-control-fixture` in a loopback-only environment.

The Workerd test uses only synthetic bindings. The source has no active deployment descriptor in the monorepo. The generated owner lifecycle and hosted Control and Authority OBS-v1 remain separate.
