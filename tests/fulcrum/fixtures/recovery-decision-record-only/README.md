# Fulcrum record-only recovery decision fixture

This opt-in fixture preserves the original local Workerd test and its SQLite audit modules from `aRustyDev/cflag` commit `a84dd4bc8c128f24ffa6f5896b8e58a884a1b0c20a9cb80f4631c8f6fbf02fb1`. The original package lock, [recovery decision design](original/docs/recovery-decision-control.md), and [MIT license](original/LICENSE) are in `original/`.

Run from a disposable copy of `original/` in a loopback-only environment with the npm cache already populated. Make sure port 18818 is available.

```sh
npm ci --offline --ignore-scripts --no-audit --no-fund
node scripts/recovery-decision-runtime-smoke.mjs
```

The original test uses a synthetic credential and a fresh local SQLite audit to record a recovery request, recognize a duplicate after restart, and reject a conflicting request. Keep the hosted recovery controls and authenticated hold path disabled.
