# Deja Gateway Worker

![Deploy with Cloudflare status](https://img.shields.io/badge/Deploy%20with%20Cloudflare-awaiting%20platform%20configuration-lightgrey)

Gateway routes status, monitoring, and operations API requests through service bindings. It checks identity for UI and preview routing, applies role checks to admin requests, and strips reusable Access headers before forwarding. The JavaScript runtime uses the pinned TypeScript entrypoint and shared API scope classifier.

## Local checks

The two pinned fixtures cover preview admission and denial, missing dispatcher handling, private release selection, and application log redaction with synthetic bindings. Run the workspace check and test scripts with Node 26.14.0. The test resolver handles the pinned extensionless import, and the fixture process denies network access. Combined routing and dispatcher tests require their companion services.

## Deployment prerequisites

Platform owns deployment configuration. The pinned reference has no staging routes, workers.dev, or preview URLs enabled. The upstream Deja API owner maintains the shared route classifier. This package temporarily carries its byte-identical pinned copy at `scope.ts` to retain the original Gateway import. Review classifier parity with the API wrapper before updating it. Release requires verification of companion bindings and the actual Access routing configuration. Verify invocation traces, metrics, and automatic redaction with synthetic requests before refinement.

- [Entrypoint](index.ts)
- [Preview fixture](tests/preview.test.mts)
- [Observability fixture](tests/observability.test.mts)
- [Pinned Gateway specification](https://github.com/aRustyDev/status/blob/1d04ccca2b7407f7c498922dc1eb4970f8998972/docs/src/deja-worker-gateway.md)
- [MIT license and BetterStatusPage attribution](LICENSE)
