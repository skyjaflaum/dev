# Tenjin Metadata Core

![Deploy with Cloudflare status](https://img.shields.io/badge/Deploy%20with%20Cloudflare-awaiting%20platform%20configuration-lightgrey)

Metadata Core is the private JavaScript Worker behind Tenjin’s MLflow metadata routes. The entrypoint is [workers/core/index.mjs](workers/core/index.mjs). It dispatches Tracking, Registry and artifact-state calls. This source package preserves the exact six-module runtime closure and the [MIT license](LICENSE). The [pinned upstream Core plan](https://github.com/aRustyDev/tenjin/blob/fdf5afc0ed755a925680283030ae3af04acc052a/.agents/plans/tenjin/workers/core.md) describes ownership and the remaining rollout gates.

In a serving deployment, Core uses D1 for metadata and private Transfer for artifact operations. Cursor, grant and profile routing configuration belongs to the platform owners. The grant and observability modules match the pinned Tenjin source and retain that upstream ownership. The four base SQL files and three migrations here are the input set for the local Registry test. The fixture does not define the deployment migration sequence.

## Local checks

Use Node.js 26.14.0 and run the Tenjin product check from the monorepo root.

```sh
npm ci --offline --ignore-scripts --no-audit --no-fund
npm run check:product -- tenjin
```

The [original Registry tests](tests/t04/external-registry.test.mjs) run against in-memory SQLite with network and filesystem writes denied. Two cases cover scoped external reference handling and mutual exclusion between managed artifact pins and purge claims. The [upstream joined integration suite](https://github.com/aRustyDev/tenjin/blob/fdf5afc0ed755a925680283030ae3af04acc052a/tests/integration/r2-workerd.mjs) needs separate Core, Transfer and R2 bindings in a verified isolated environment. The Core D1 transaction and outbox observation remains open.

The [original observation test](test/observability.test.mjs) exercises the shared invocation helper with synthetic responses and an in-memory log sink. It checks bounded outcomes, error redaction and continued request handling when the log sink fails. The normal Core test command includes it.
