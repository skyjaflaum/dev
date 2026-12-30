# Civ n Compute private gateway fixture

![Deploy with Cloudflare status](https://img.shields.io/badge/Deploy%20with%20Cloudflare-local%20fixture-lightgrey)

This local fixture preserves the TypeScript Compute Worker and its private gateway and runner lifecycle tests
from Terrapod revision `45257031c7e3a568147af6ff154d0b0cb689fdac`. The
[upstream license](LICENSE) is MPL-2.0. The original tests bundle the three source files and replace
the Cloudflare Durable Object base class with a test double.

Run from the monorepo root with the pinned Node and npm versions.

```sh
npm ci --offline --ignore-scripts --no-audit --no-fund
npm run test --workspace workers/civn--compute-private-fixture
```

The test allows esbuild's local child process and uses mock sockets, Durable Object storage, Container ports
and the scheduler. It covers maintenance denial, delayed dispatch and alarm fencing, failed destruction,
gateway authorization and readiness, idle-stop behavior, and fixture upload forwarding. Production bindings,
Container images, and deployment configuration stay with the Terrapod Compute owners. The existing hosted
Compute Worker and its dependencies retain their protection. This test does not qualify the hosted Gateway,
Control, Transfer or external Runner paths.
