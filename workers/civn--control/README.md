# Civ n Control Worker

The pinned Terrapod implementation hosts Control, the HTTP Gateway, and the fixture Transfer paths in one TypeScript Worker. Control owns workspace and run state, phase leases, receipts, state heads, and outbox transitions. The entrypoint also exports the `StateEvents` and `WorkspaceLists` Durable Objects.

The D1 schema is preserved in migration order. The Worker expects D1, R2, Durable Object, queue and scoped service bindings. Broker, Compute, VCS Fixture and native Go Transfer keep their own configuration and owners.

## Local checks

Use Node 26.14.0 and the root npm lockfile. From the monorepo root, run the same commands as Product CI.

```sh
npm ci --ignore-scripts --no-audit --no-fund
npm run check:product -- civn
```

The workspace typecheck covers the selected TypeScript source. The exact upstream tests use synthetic credentials and disposable Miniflare D1 and R2. They cover bounded identity errors, maintenance, scoped admission and claims, receipt replay, interrupted writes, and signed configuration transfer. Run them in a local or CI environment with external networking disabled.

## Deployment

![Deploy with Cloudflare status](https://img.shields.io/badge/Deploy%20with%20Cloudflare-awaiting%20platform%20configuration-lightgrey)

Deployments are owned by `aRustyDev/platform`. The exact Control, Gateway and Transfer OBS-v1 gates and approved binding configuration are required before enabling a serving target.

- [Worker entrypoint](src/index.ts)
- [Worker specification](../../.agents/plans/civn/control/worker-control.md)
- [Pinned Terrapod source](https://github.com/aRustyDev/terrapod/tree/45257031c7e3a568147af6ff154d0b0cb689fdac/cloudflare-poc)
- [Implementation license](LICENSE)
