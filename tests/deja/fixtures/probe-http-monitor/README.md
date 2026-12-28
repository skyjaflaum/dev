# Deja Probe HTTP-monitor fixture

This local unit fixture uses the exact Deja HTTP assertion and result evaluator, its nineteen original tests, and two shared support modules from `aRustyDev/status` at `1d04ccca2b7407f7c498922dc1eb4970f8998972`. The Probe and CAS owners share the evaluator. The endpoint configuration and API assertion owners retain their production modules. The copies here provide the original source layout for the unit fixture.

The test source filename ends in `.fixture.ts` so the repository's default Node discovery leaves this explicit esbuild replay to the reviewer. The bytes are the original `apps/probe/test/http-monitor.test.ts`. The original MIT [license](LICENSE) and [BetterStatusPage notice](THIRD_PARTY_LICENSE_BetterStatusPage) are preserved.

Deja PoC keeps Probe deferred. This fixture contains only the HTTP evaluator and local test inputs. The Probe entrypoint, scheduled paths, storage and delivery integration, CAS Worker, Wrangler configurations and runtime bindings stay outside the fixture.

## Local replay

Run `run.sh` from any working directory with Node.js 26.14.0 on `PATH` and the standalone esbuild 0.28.2 executable available locally. Set `PROBE_ESBUILD` to esbuild's absolute path. The runner bundles the exact test source into private temporary scratch, then runs the existing tests with Node permissions restricted to that bundle and [network guard](no-network.mjs). It does not install or download tools.

```sh
PROBE_ESBUILD=/absolute/path/to/esbuild \
  /absolute/path/to/probe-http-monitor/run.sh
```

Expect nineteen passing tests and zero ambient fetch calls. The tests use injected responses and exercise HTTP policy and assertion behavior. The Deja Probe disabled-state and OBS-v1 gates use separate evidence, including live grant absence and automatic redaction where applicable.
