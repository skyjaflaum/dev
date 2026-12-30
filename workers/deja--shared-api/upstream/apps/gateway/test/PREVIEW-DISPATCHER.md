# Preview Dispatcher tests

From the monorepo root, install the locked dependencies with `npm ci --ignore-scripts`. Run the suite from the Shared API workspace so Node can resolve its local `tsx` and `jose`.

```sh
(cd workers/deja--shared-api && node --import tsx --test upstream/apps/gateway/test/preview-dispatcher.test.mts)
```

The [suite](./preview-dispatcher.test.mts) also runs in `npm run check:product -- deja`. Its five original cases check selected routing and cache control, missing and unavailable routes, and candidate and service identity verification. Bindings, credentials, and keys are synthetic. The verifier uses the public key supplied by the test, and the nested helper runs through the fixture. The suite needs no account access, network calls, or deployed Worker.

The [test](https://github.com/aRustyDev/status/blob/1d04ccca2b7407f7c498922dc1eb4970f8998972/apps/gateway/test/preview-dispatcher.test.mts) and [fixture helper](https://github.com/aRustyDev/status/blob/1d04ccca2b7407f7c498922dc1eb4970f8998972/.github/actions/branch-previews/src/verify-candidate.mjs) come from the pinned Status revision. Gateway and Preview observations for serving still require evidence on the exact deployed configuration.
