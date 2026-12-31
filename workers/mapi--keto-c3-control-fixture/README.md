# Keto C3 control and proxies

![Deploy with Cloudflare status](https://img.shields.io/badge/Deploy%20with%20Cloudflare-local%20fixture-lightgrey)

This fixture preserves MaPi's C3 operator control, evaluator proxy and loopback relay. The original Node tests verify explicit opt-in, exact synthetic scope, bounded commands and isolated evaluator failure. An opt-in Workerd case connects the unchanged entrypoints through local service bindings and synthetic registry and owner objects. Public MaPi `45afa4f7c7f115bb88be002035e4c7be387645aa` and retained Woven `4df919fbc2acce0df18e8a42060b510ccec6d82e` agree on the original JavaScript closure and MIT notice. [Original Keto source](https://github.com/aRustyDev/mapi/tree/45afa4f7c7f115bb88be002035e4c7be387645aa/src/workers/keto-admin)

Run `npm run check:product -- mapi` to include the four original Node cases. For the separate Workerd witness, install the pinned test toolkit from the reviewed cache using `npm ci --prefix workers/mapi--keto-c3-control-fixture/upstream --workspaces=false --offline --ignore-scripts --no-audit --no-fund`. Then run `npm run test:workerd --workspace @skyaflaum/mapi-keto-c3-control-fixture` in a loopback-only environment.

The Workerd test uses only synthetic bindings. The source has no active deployment descriptor in the monorepo. The generated owner lifecycle and hosted Control and Authority OBS-v1 remain separate.


## Fixture entrypoints and bindings

The [control](upstream/src/workers/keto-admin/c3-fixture-control.mjs), [evaluator](upstream/src/workers/keto-admin/c3-evaluator.mjs), and [C3 relay](upstream/src/workers/keto-admin/c3-smoke-proxy.mjs) expose default Worker handlers. The [synthetic bindings module](upstream/c3-synthetic-bindings.mjs) exports the local `FixtureRegistry` and `FixtureOwner` classes. The C3 relay uses the `C3_CONTROL` service. The local [Workerd harness](upstream/c3-local-workerd.test.mjs) wires that service together with `EVALUATOR`, `PROJECT_REGISTRY`, and `NEXTGEN_APPLICATION`.

The harness supplies fixture configuration under `MAPI_C3_FIXTURE_ENABLED`, `MAPI_C3_CONTROL_TOKEN`, `MAPI_C3_FIXTURE_TOKEN`, `MAPI_C3_FAILURE_ENABLED`, `MAPI_C3_OUTAGE_USER`, `CF_VERSION_METADATA`, `FIXTURE_ORIGIN`, and `FIXTURE_OWNER_TOKEN`. The shared fixture code also declares `MAPI_MAINTENANCE`. The retained generic [smoke proxy](upstream/src/workers/keto-admin/smoke-proxy.js) declares `ADMIN` and `CONTROL`. Those three names are outside the C3 Workerd harness bindings. All values used by the harness are local fixture inputs.

## Offline qualification

Use the approved offline archive set for the frozen lockfiles. The qualified runs used Node `26.14.0` and npm `11.21.3`. The [nested toolkit](upstream/package.json) pins esbuild `0.28.2` and Miniflare `5.20261118.0-beta`; the reviewed lock resolves Workerd `1.20261118.1`.

- Ordinary qualification used a frozen root install with `npm ci --offline --ignore-scripts --no-audit --no-fund`, then `npm run check:product -- mapi` with socket access denied. All 31 Product tests passed, including each of the four original C3 Node cases exactly once. All 16 syntax checks declared in the [fixture manifest](package.json) also passed.
- Separate Workerd qualification used the nested-only offline install and the opt-in selector above. Its single original synthetic case passed. The guard permits IPv4 and IPv6 TCP and UDP loopback and denies non-loopback access. Workerd qualification skipped the root install, Product suite, and generated owner.

Both guarded runs checked their socket boundary before and after execution, preserved both lockfiles, confirmed owned processes had exited, and removed owned scratch. The ordinary and Workerd configurations each still lack Keto Authority and Control OBS-v1 evidence at PoC and Prototype. The fixture remains local-only, with no serving or hosted deployment authority. See the [MIT license](LICENSE).
