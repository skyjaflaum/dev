# Aethersprite Woven expanded smoke fixture

This is an opt-in, source-only copy of the original Woven Producer smoke input closure from donor `0ec054d6c192f933a63f0e8e7718d7a6371bcc93`, with its MIT notice retained. Original source bytes and test assertions are preserved; `local-smoke.test.mjs` is renamed `local-smoke.fixture.mjs` only so ordinary test discovery does not execute it.

The legacy `run-smoke.sh` is excluded. It is a host-network and port-mapping launcher and is not part of this fixture's runnable interface. This fixture is not part of default test discovery. To prepare the local synthetic fixture, use Node 26.14.0, npm 11.21.3 and the donor lockfile in the original package directory:

```sh
cd tests/aethersprite/fixtures/woven-expanded-smoke/original/experiments/outbound-hosted
npm ci
npm run build
```

Use a fresh loopback-only PostgreSQL cluster. Create the `origin` and `receiver` databases with the local bootstrap role `fixture`. The test connects as that role to set up schemas and create scoped role accounts. Set `AETHERSPRITE_FIXTURE_PORT` to the PostgreSQL port and `AETHERSPRITE_FIXTURE_PASSWORD` to the disposable role password. Set `AETHERSPRITE_FIXTURE_KEY` and `AETHERSPRITE_FIXTURE_CERT` to the private key and certificate for `receiver.example.invalid`. The test starts its synthetic HTTPS receiver on loopback.

Run the original assertions by naming the renamed entrypoint directly from the repository root. The package's unchanged `npm run smoke` references the donor filename and is intentionally not the invocation for this renamed copy:

```sh
node --test --test-concurrency=1 tests/aethersprite/fixtures/woven-expanded-smoke/original/experiments/outbound-hosted/local-smoke.fixture.mjs
```

This is local fixture evidence only. It does not deploy a Worker or enable a serving role. Remove generated `dist` output, the disposable databases, credentials, TLS material, and scratch after a run. The source archive preserves original package and lock files for review; this fixture does not modify the repository package manifest, root lockfile, or active Worker source.
