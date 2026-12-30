# Fulcrum Recovery Admission fixture

This opt-in fixture preserves the local Recovery Admission Worker, its original capture gate test, and the admission and evidence helper tests from MIT-licensed `aRustyDev/cflag` commit `a84dd4bc8c128f24ffa6f5896b8e58a884a1b0c20a9cb80f4631c8f6fbf02fb1`. The original license, recovery contract and dependency lock are under `original/`. The Worker is disabled by default. The checked-in Worker configuration permits the Recovery Admission test gate only in `local` with test faults enabled.

Use a disposable copy of `original/` with its locked dependencies already in an offline npm cache. Run the original commands inside a loopback-only environment with no Cloudflare credentials. Port 18813 must be available. The capture case creates and deletes temporary local Workerd and SQLite state.

```sh
cd original
npm ci --offline --ignore-scripts --no-audit --no-fund
npm run smoke:recovery-admission
npm run smoke:recovery-evidence
npm run smoke:recovery-capture-gate
```

The helper cases cover admission and evidence comparison in Node. The capture case exercises Recovery Admission, Catalog, Facts and the synthetic Fixture through the original Workerd topology. Keep this fixture out of default discovery and keep the hosted gate disabled.
