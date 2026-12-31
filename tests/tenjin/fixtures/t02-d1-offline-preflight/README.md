# Tenjin T02 offline preflight fixture

This archive holds nine original code and data files as inert fixture bytes. Restore only those nine files into a disposable tree at the same relative paths, removing the trailing `.fixture` from each filename. Preserve the directory structure. The restored paths are:

- `tests/t02-d1/test_preflight.py.fixture`
- `scripts/t02-d1/preflight.py.fixture`
- `scripts/t02-d1/runner.py.fixture`
- `scripts/t02-d1/manifest.json.fixture`
- `workers/core/schema.sql.fixture`
- `workers/core/tracking.sql.fixture`
- `workers/core/artifacts.sql.fixture`
- `workers/core/registry.sql.fixture`
- `workers/core/migrations/0004_local_transactions.sql.fixture`

After removing `.fixture`, these original paths resolve the test's imports and the five fresh SQL paths named by the manifest. No `original/` directory is used. The suite does not need or include lineage SQL. `README.md` documents the archive; `LICENSE` preserves the donor MIT notice.

## Containment and scope

Use the established offline replay profile. The OS sandbox denies network access and filesystem writes. The Python audit guard denies child process creation. Separately, a SQLite guard must allow only `sqlite3.connect(':memory:')`, reject URI and all file-backed targets, and deny `ATTACH` and extension loading. Independently prove each negative control and prove in-memory FTS5 and trigger support before replay. A Python wrapper alone is not an adequate OS containment boundary. Disable bytecode writes and remove the disposable restore tree after replay.

Keep webhook and R2 features disabled. Do not invoke either module's CLI. In particular, do not call `preflight.prepare` with a truthy lineage argument or pass a string in its place: lineage SQL is outside this scope. Do not invoke Wrangler, a provider, or a hosted service.

## Original test methods

1. `PreflightTest.test_fresh_migrations_and_rollback` — applies the five fresh SQL files and checks atomic fault rollback.
2. `PreflightTest.test_invalid_configuration_denied` — rejects invalid account ID, database name, database UUID, enabled webhook, and enabled R2 settings.
3. `PreflightTest.test_unknown_field_denied` — rejects an unexpected configuration field.
4. `RunnerTest.test_receipt_and_no_delivery_bindings` — checks matching and mismatching D1 receipts and expected private Core/Gateway dictionaries.

Execute only the original unittest discovery after independent containment preflight passes. The runner module can construct dictionaries containing `remote: true`; this archive does not authorize running Wrangler or contacting a provider.
