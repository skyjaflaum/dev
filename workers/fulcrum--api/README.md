# Fulcrum API Worker

![Deploy with Cloudflare status](https://img.shields.io/badge/Deploy%20with%20Cloudflare-awaiting%20platform%20configuration-lightgrey)

The TypeScript API Worker handles operator commands and report reads. It provides the private Capture entrypoint and hosts two SQLite Durable Objects. Catalog coordinates runs and report claims per project and environment. Facts stores deduplicated events and watermarks per scoped run.

- [API Worker entrypoint](upstream/workers/api/index.ts)
- [API gateway guide](docs/api-gateway.md)
- [Pinned Worker composition](https://github.com/aRustyDev/cflag/blob/515bdb5a269d53a62860b32acc1b89834c903e4fa28056cbf4d92aa81e1acc53/docs/design/phase-04-worker-specs.md)
- [MIT license](LICENSE)

## Local checks

Run `npm ci --ignore-scripts` at the repository root, then `npm run check:product -- fulcrum`. The check type-checks the API closure and runs the original publication telemetry and statistical inference fixtures with networking disabled.

The original [Capture](upstream/scripts/capture-smoke.mjs), [Catalog](upstream/scripts/catalog-smoke.mjs), [Ledger](upstream/scripts/ledger-smoke.mjs), [Report Jobs](upstream/scripts/report-jobs-smoke.mjs), and [Publication](upstream/scripts/publication-smoke.mjs) smokes use the full pinned Fulcrum checkout for the fixture app, local Flagship state, and the separate ReportRunner. From that checkout use the corresponding `npm run smoke:<name>` command in an isolated loopback-only environment with synthetic inputs.

## Deployment gate

Capture, Catalog, and Facts share this one API package. ReportRunner remains a separate service binding. Its source here supplies compile-time types. Publishing remains an embedded API operation, and the separate Publisher proposal stays deferred. Serving requires independent approval of the caller grants, Durable Object custody, publication provider, and exact OBS-v1 evidence.
