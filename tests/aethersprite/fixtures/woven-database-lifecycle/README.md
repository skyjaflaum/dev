# Aethersprite Woven database lifecycle fixture

This opt-in fixture preserves the original database lifecycle test and its imported modules from the retained Aethersprite source at `0ec054d6c192f933a63f0e8e7718d7a6371bcc93`. The [MIT license](LICENSE) comes from the same revision. The [Woven database helper](experiments/outbound-hosted/database.mjs) is fixture input. No Worker package imports it.

The unchanged [eight original cases](experiments/outbound-hosted/database-lifecycle.test.fixture.mjs) use EventEmitter clients to exercise success, error precedence, closure timeouts, late errors, transport destruction and falsy rejections. The PostgreSQL client package loads, but the test never connects to a database. No PostgreSQL service, bindings or delivery credentials are needed. The fixture reuses the exact `pg@8.16.3` dependency closure already present in the root lock.

From the repository root, use Node 26.14.0 and npm 11.21.3 with the pinned packages in the local cache. Run the original test with all network sockets denied. On macOS:

```sh
npm ci --offline --ignore-scripts --no-audit --no-fund
/usr/bin/sandbox-exec -p '(version 1) (allow default) (deny network*)' \
  /usr/bin/env -i PATH="$PATH" LANG=C.UTF-8 \
  node --permission --allow-fs-read=. --test --test-isolation=none \
  tests/aethersprite/fixtures/woven-database-lifecycle/experiments/outbound-hosted/database-lifecycle.test.fixture.mjs
```

The fixture suffix keeps these original cases out of ordinary Aethersprite discovery. The test does not qualify the serving Worker, Hyperdrive, a real database transaction or message delivery.
