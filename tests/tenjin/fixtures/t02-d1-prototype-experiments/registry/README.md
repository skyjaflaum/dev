# Original Tenjin Registry route fixtures

These inputs preserve the Registry route driver, MLflow 3.18.0 client and Registry scope regression from Tenjin `fdf5afc0ed755a925680283030ae3af04acc052a`. They use the MIT notice and migration inputs in the parent fixture.

In the assembled local fixture root, run `node tests/t02/registry-routes.mjs` and `node tests/t02/registry-scope-regression.mjs`. Use the pinned offline Miniflare module, the stock Python SDK, disposable D1 and loopback bindings. Keep R2 and webhook delivery disabled. The first command covers SDK compatibility, cursor isolation, concurrent versions, rollback and revocation. The second checks authorization and durable state across mixed-source Registry mutations. These commands are opt-in.
