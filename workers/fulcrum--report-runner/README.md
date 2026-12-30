# Fulcrum ReportRunner fixture

![Deploy with Cloudflare status](https://img.shields.io/badge/Deploy%20with%20Cloudflare-local%20fixture-lightgrey)

This local fixture package preserves the private ReportRunner Worker source and its two direct Node tests from `aRustyDev/cflag` at `515bdb5a269d53a62860b32acc1b89834c903e4fa28056cbf4d92aa81e1acc53`. The original source and fixture paths are preserved under `upstream/`.

ReportRunner processes a Catalog claim, reads a scoped Facts watermark and aggregate, and returns a settlement to Catalog. Catalog owns durable job state and finalization. The original Worker imports shared naming, Facts and Catalog modules. Their owners must provide the pinned paths before standalone type checking or bundling. This fixture package has no serving configuration.

## Local checks

Use Node 26.14.0 and npm 11.21.3 with TypeScript 5.9.3 available in the local npm cache. Run from the repository root.

```sh
npm ci --offline --ignore-scripts --no-audit --no-fund
npm run check:product -- fulcrum
```

The workspace check parses the original TypeScript. The two upstream tests transpile the entrypoint and invoke it with synthetic Catalog and Facts doubles and restricted Node permissions. The direct test covers completion, a stale claim, a dependency failure and recovery. The scheduled test calls the handler at a fixed time and checks watermark reuse, stale and unclaimed work, and the terminal response values. These results apply to the local fixtures. Scheduled dispatch, a durable Catalog lease and finalization, and joined telemetry still require qualification.

- [Runner source](upstream/workers/report/index.ts)
- [Direct Runner test](upstream/scripts/runner-observability-test.mjs)
- [Direct scheduled-handler test](upstream/scripts/scheduled-observability-test.mjs)
- [Upstream ReportRunner specification](https://github.com/aRustyDev/cflag/blob/515bdb5a269d53a62860b32acc1b89834c903e4fa28056cbf4d92aa81e1acc53/docs/design/phase-04-worker-specs.md)
- [Upstream observation requirements](https://github.com/aRustyDev/cflag/blob/515bdb5a269d53a62860b32acc1b89834c903e4fa28056cbf4d92aa81e1acc53/docs/design/observability.md#obs-runner-poc)
- [Original MIT license](LICENSE)
- [Query Runner and report jobs](docs/query-runner.md)
- [Report results and checks](docs/report-results.md)
