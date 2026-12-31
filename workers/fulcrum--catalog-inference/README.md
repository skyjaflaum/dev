# Fulcrum Catalog inference fixture

![Deploy with Cloudflare status](https://img.shields.io/badge/Deploy%20with%20Cloudflare-local%20fixture-lightgrey)

Catalog job settlement uses this binary inference helper to build report snapshots. The fixture preserves the exact upstream helper and the original independent test vectors. The upstream Fulcrum Catalog owner maintains the canonical source.

## Local validation

Use Node 26.14.0 to run the workspace check and test scripts. The check parses the helper after native type stripping and verifies that it has no JavaScript module dependencies. The test invokes the original inference assertions with network, writes, and subprocesses denied.

The upstream helper references Catalog, Facts, and admin contracts at compile time. Full TypeScript checking and API and Catalog service qualification require their own scoped upstream package. Publication and release follow the owning service's review.

- [Catalog inference helper](upstream/workers/report/results.ts)
- [Original inference fixture](upstream/scripts/inference-smoke.mjs)
- [Pinned upstream report results documentation](https://github.com/aRustyDev/cflag/blob/515bdb5a269d53a62860b32acc1b89834c903e4fa28056cbf4d92aa81e1acc53/docs/src/features/report-results.md)
- [MIT source license](LICENSE)
