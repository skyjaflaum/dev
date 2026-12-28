# Deja Backup core fixture

This local test fixture preserves the Backup core and its original unit test bytes at Deja revision `1d04ccca2b7407f7c498922dc1eb4970f8998972`. The fixture keeps the pinned [MIT license](LICENSE) and [BetterStatusPage notice](THIRD_PARTY_LICENSE_BetterStatusPage). The test file moved from `backup.test.ts` to `backup.fixture.ts` so it runs only through the explicit selection below.

The Backup Worker remains deferred in Deja PoC. The fixture uses in-memory R2 and Workflow stubs, synthetic identifiers and intercepted export responses. It contains no serving entrypoint, activation config, valid credentials or real application data. The original export code retains its API URL template. The replay denies network access and filesystem writes, and its mocks handle the export calls without real requests. The broad restore case, which requires another owner's SQL migrations and storage modules, is excluded from this replay. It remains in the original test file with its bytes unchanged.

## Local replay

Run from the checkout root.

```sh
tests/deja/fixtures/backup-core/run.sh
```

Run from the fixture directory.

```sh
./run.sh
```

Both commands require Node.js v26.14.0 on `PATH`. The runner resolves the physical fixture directory, checks the Node executable and version, and clears the inherited environment. It grants read access only to the selector, [permission guard](no-network.mjs), core implementation, and fixture test. The guard loads before the tests and verifies the empty environment and denied network, write, child process, worker, addon, and FFI permissions.

The selector matches eight exact test names, emits TAP through completion, and requires exactly one pass for each name. It rejects failures, skips, todos, and missing, duplicate, or unexpected results. Expect eight passes, zero skips or todos, and `Ambient fetch calls: 0`. The full application restore and Worker runtime checks have separate qualification.
