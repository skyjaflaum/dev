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

## Browser adapter unit tests

The two unchanged assertion files come from MaPi commit `192ec1245d933b5bf09586c6b5abeca1a687f48f` and run against the staged [Browser Adapter](original/src/workers/kratos/browser-adapter.mjs). They use synthetic in-memory storage, service and authority bindings. The assertions cover scoped flow admission, interrupted submit recovery, serialization, and request and response compatibility. The two files report one Node test result each.

Run the focused suite from the repository root with Node 26.14.0 in a network-denied local environment.

```sh
fixture=tests/mapi/fixtures/kratos-fault-engine/original/src/workers/kratos
node --test --test-reporter=tap \
  "$fixture/browser-adapter.test.mjs" \
  "$fixture/browser-compatibility.test.mjs"
```

The ordinary `npm run check:product -- mapi` command discovers both unit files. The Workerd fault-engine replay above remains a separate opt-in command. The unit tests require only Node and exercise the injected mocks without serving requests.
