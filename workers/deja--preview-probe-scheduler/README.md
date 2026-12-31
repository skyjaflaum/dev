# Deja Preview Probe Scheduler

![Deploy with Cloudflare status](https://img.shields.io/badge/Deploy%20with%20Cloudflare-local%20fixture-lightgrey)

This Worker sources preview probe ticks for a selected schema branch. The scheduler calls the private feature probe only while an execution lease remains current. The Fence Worker checks Flagship and the release inventory, blocks stale or draining releases, and releases the lease after the request. The feature probe belongs to the Deja Probe workspace. [Scheduler](upstream/runtime/preview-probe-scheduler.mjs) · [Fence](upstream/runtime/preview-fence.mjs)

The original source is Status commit `1d04ccca2b7407f7c498922dc1eb4970f8998972`. Source, test modules and the in-memory SQLite schema retain their paths relative to the original branch-preview controller. The controller builds the scheduler with esbuild 0.25.12 and sends the exact Fence source to Wrangler with `--no-bundle`. The controller owns the private Worker and binding configuration and requires release-specific approval. [Original configuration source](https://github.com/aRustyDev/status/blob/1d04ccca2b7407f7c498922dc1eb4970f8998972/.github/actions/branch-previews/src/fixture-scheduling-config.mjs) · [Original scheduler bundler](https://github.com/aRustyDev/status/blob/1d04ccca2b7407f7c498922dc1eb4970f8998972/.github/actions/branch-previews/src/trusted-wrappers.mjs) · [Deja Probe specification](https://github.com/aRustyDev/status/blob/1d04ccca2b7407f7c498922dc1eb4970f8998972/docs/src/deja-worker-probe.md) · [MIT license](LICENSE)

## Local checks

Use Node 26.14.0 and npm 11.21.3. From the repository root, run the workspace build and the original 13-case suite. The build verifies the in-memory scheduler bundle and the import-free Fence input. The suite uses in-memory SQLite and synthetic in-process service bindings.

```sh
npm ci --offline --ignore-scripts --no-audit --no-fund
npm run build --workspace @skyaflaum/deja-preview-probe-scheduler
npm run test --workspace @skyaflaum/deja-preview-probe-scheduler
```

Preview scheduling and serving stay disabled for this migration. First hosted use requires exact role observations, independently verified route and binding custody, and disabled-role evidence for the approved candidate.

After verification, the build writes the Scheduler bundle to `dist/worker.mjs` for Worker CI. This generated file stays in the local build directory. The controller continues to use the original Fence source directly.
