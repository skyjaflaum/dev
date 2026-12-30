# Protected routing test

Run this fixture from the monorepo root after installing the lockfile dependencies with `npm ci --ignore-scripts`.

```sh
(cd workers/deja--shared-api && node --import tsx --test upstream/apps/gateway/test/obs-routing.test.mts)
```

The Shared API test command includes this case in `npm run check:product -- deja`. The [test](./obs-routing.test.mts) exercises the original Gateway and Preview Dispatcher with synthetic Requests and in-memory Status, identity, flag, and preview bindings. It checks baseline and selected routing, rejection paths, recovery, log redaction, and routing when the log sink fails. It needs no account, credentials, or deployed Worker.

The original Status test is preserved from [the pinned donor revision](https://github.com/aRustyDev/status/blob/1d04ccca2b7407f7c498922dc1eb4970f8998972/apps/gateway/test/obs-routing.test.mts). Gateway, Preview, and Status observations for serving still require evidence on the exact deployed configuration.
