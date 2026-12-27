# Deja Backup core fixture

This local test fixture preserves the Backup core and its original unit test bytes at Deja revision `1d04ccca2b7407f7c498922dc1eb4970f8998972`. The fixture keeps the pinned [MIT license](LICENSE) and [BetterStatusPage notice](THIRD_PARTY_LICENSE_BetterStatusPage). The test file moved from `backup.test.ts` to `backup.fixture.ts` so it runs only through the explicit selection below.

The Backup Worker remains deferred in Deja PoC. The fixture uses in-memory R2 and Workflow stubs, synthetic identifiers and intercepted export responses. It contains no serving entrypoint, activation config, valid credentials or real application data. The original export code retains its API URL template. The replay denies network access and filesystem writes, and its mocks handle the export calls without real requests. The broad restore case, which requires another owner's SQL migrations and storage modules, is excluded from this replay. It remains in the original test file with its bytes unchanged.

## Local replay

From this fixture directory, use Node.js 26.14.0 to run the eight selected tests. The [permission guard](no-network.mjs) checks environment and capability restrictions before loading the tests.

```sh
fixture=$(pwd -P)
test "$(node --version)" = v26.14.0
env -i "$(command -v node)" --permission \
  --allow-fs-read="$fixture/no-network.mjs" \
  --allow-fs-read="$fixture/apps/backup/src/core.ts" \
  --allow-fs-read="$fixture/apps/backup/test/backup.fixture.ts" \
  --import "$fixture/no-network.mjs" \
  --test-skip-pattern='^a populated application SQL export survives backup verification and isolated restore$' \
  "$fixture/apps/backup/test/backup.fixture.ts"
```

Expect eight passes and zero ambient fetch calls. These are local core tests. The authenticated disabled caller, effective grants, automatic redaction and full restore checks have separate evidence. The fixture does not exercise a Worker invocation or start a real Workflow.
