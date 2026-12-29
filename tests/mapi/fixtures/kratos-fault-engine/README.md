# Kratos local fault-engine fixture

This opt-in fixture preserves the JavaScript Worker and its original direct Workerd test from MaPi commit `45afa4f7c7f115bb88be002035e4c7be387645aa`, under the included [MIT license](original/LICENSE). The driver binds two disposable SQLite Durable Objects and an in-process synthetic Engine. It checks foreign-origin denial, session exchange, a controlled outage during submit and session validation, and recovery after the synthetic Engine returns.

From the monorepo root, use a disposable loopback-only environment with Node 26.14.0 and the pinned npm archives already cached.

```sh
fixture=tests/mapi/fixtures/kratos-fault-engine
scratch=$(mktemp -d)
trap 'rm -rf -- "$scratch"' EXIT
cp -R "$fixture/original/." "$fixture/toolkit/." "$scratch/"
cd "$scratch"
mv src/workers/kratos/fault-engine-local.test.mjs.fixture src/workers/kratos/fault-engine-local.test.mjs
npm ci --offline --ignore-scripts --no-audit --no-fund
node src/workers/kratos/fault-engine-local.test.mjs
```

The replay uses esbuild 0.28.2, Miniflare 5.20261118.0-beta and Workerd 1.20261118.1. Keep the fixture off serving routes.
