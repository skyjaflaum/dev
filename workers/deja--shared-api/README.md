# Deja shared API Worker

![Deploy with Cloudflare status](https://img.shields.io/badge/Deploy%20with%20Cloudflare-awaiting%20platform%20configuration-lightgrey)

The API selector applies the existing Status, Monitoring and Operations scopes before the shared TypeScript handler processes a request. Status reads the published projection. Operations handles authorized mutations with the shared D1 storage adapter. Authority is embedded in this path. Machine Intake and the separate Authority cutover remain held.

- [API selector](upstream/apps/gateway/api.ts) and [shared Worker](upstream/apps/worker/src/index.ts)
- [Status specification](https://github.com/aRustyDev/status/blob/1d04ccca2b7407f7c498922dc1eb4970f8998972/docs/src/deja-worker-status-api.md) · [Operations specification](https://github.com/aRustyDev/status/blob/1d04ccca2b7407f7c498922dc1eb4970f8998972/docs/src/deja-worker-operations-api.md) · [Authority specification](https://github.com/aRustyDev/status/blob/1d04ccca2b7407f7c498922dc1eb4970f8998972/docs/src/deja-worker-authority.md)
- [MIT license](LICENSE) and [BetterStatusPage notice](THIRD_PARTY_LICENSE_BetterStatusPage) from the pinned Status revision.

## Local checks

From the monorepo root, install the reviewed dependencies and run the product check.

```sh
npm ci --ignore-scripts
npm run check:product -- deja
```

The check type-checks the Worker and runs the original Worker-directory tests. The suite uses synthetic identities, SQLite or local D1, and mock service and asset bindings. In an isolated local runtime, set `USE_WORKERS_D1=1` to exercise the original optional D1 transaction cases. The cross-service protected publication fixture needs its separately owned asset build and transport setup. [Upstream fixture](https://github.com/aRustyDev/status/blob/1d04ccca2b7407f7c498922dc1eb4970f8998972/apps/worker/test/deja-protected-publication.mjs)

The original Gateway routing test also runs in the Shared API workspace. It uses mock service and asset bindings to check admin and API routing, authorization denials, and the server-side asset fallback. No frontend files or live asset bindings are needed for the test.

## Release ownership

The Deja release owner must verify the private Gateway, D1, service and asset bindings for the exact candidate before deployment. The stored SQL supports the existing schema and test fixtures. Managed schema changes, publication, external delivery and role activation each require their existing owner review and evidence. Preserve the role's collection limits for credentials, request bodies and signed URLs.

[Deploy with Cloudflare guide](https://developers.cloudflare.com/workers/)
