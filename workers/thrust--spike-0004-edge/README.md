# Thrust Spike 0004 Edge fixture

![Deploy with Cloudflare status](https://img.shields.io/badge/Deploy%20with%20Cloudflare-local%20fixture-lightgrey)

Edge is the experimental JavaScript Worker used to exercise same-origin routing and service bindings. The copy here retains the original Edge source and the shared computation used by Worker B. The experiment depends on synthetic bindings during tests. This source capture includes no frontend files, deployment configuration, or live routes.

## Local checks

Use Node 26.14.0 and run the Thrust product checks from the monorepo root.

    npm ci --ignore-scripts
    npm run check:product -- thrust

The direct tests cover API and auth echo behavior, in-process and bound computation, space fallback routing, the live route and missing identity assertions. The test process uses mocked bindings and rejects network access.

The experimental source follows the Thrust Edge role’s serving and OBS-v1 conditions. [Entry point](worker/edge/src/index.js) · [Shared helper](worker/shared/logic.js) · [Fixture tests](tests/edge-isolated.test.mjs) · [Source provenance](NOTICE.md) · [AGPL-3.0-only license](LICENSE)

## Original Workerd verifier

Run the opt-in test from the monorepo root on macOS with `sandbox-exec`, Python 3.11 or later, `cryptography`, and Wrangler already available. The verified tool versions are Wrangler 4.170.0 and cryptography 50.0.2. Keep local port 8791 free.

    python3 -B workers/thrust--spike-0004-edge/tests/workerd/run.py

The runner copies the checked-out Edge and Worker B into disposable scratch with the original test configuration. It does not use a Cloudflare account. The original test generates temporary keys, exercises all 11 identity-verifier cases, and shuts its local Worker down. The launcher checks loopback isolation and cleanup. The test stays outside ordinary product checks. Hosted Access, WebSocket negotiation, asset serving and OBS-v1 use their own qualification.
