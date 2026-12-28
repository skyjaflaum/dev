# Deja Authority bounded-body fixture

This local unit fixture preserves the Operations-side idempotency helper and its original bounded-body test from `aRustyDev/status` at `1d04ccca2b7407f7c498922dc1eb4970f8998972`. The existing module has no imports. It is used in the Operations request path before shared D1 mutation. This fixture exercises the body-size limit, stalled-stream deadlines and cancellation using synthetic streams. The test path ends in `.fixture.ts` to keep the esbuild replay explicit, and its original bytes are unchanged. The original [MIT license](LICENSE) and [BetterStatusPage notice](THIRD_PARTY_LICENSE_BetterStatusPage) are preserved.

Authority remains embedded in Operations. This fixture carries no D1 transaction implementation, application handler, identity issuer, frontend, runtime bindings or deployment configuration. Machine Intake remains deferred under its separate draft-only contract.

## Local replay

Run `run.sh` from any working directory using Node.js 26.14.0 and the standalone esbuild 0.28.2 executable. Set `AUTHORITY_ESBUILD` to esbuild's absolute path, and keep Node on `PATH` so the runner can resolve and invoke its absolute executable path. The runner validates both tool versions, bundles the exact module and test into private temporary scratch, then runs the existing test with Node permissions denying network and application writes. It does not install or download tools.

```sh
AUTHORITY_ESBUILD=/absolute/path/to/esbuild \
  /absolute/path/to/authority-idempotency/run.sh
```

Expect one passing test covering oversized, stalled and cloned-stalled streams and zero ambient fetch calls. Authority's D1 guard, commit and projection and Machine Intake's scoped draft intake have separate OBS-v1 requirements.
