# T02 synthetic credential custody fixture

This directory is an inert, opt-in custody copy of the original T02 fixture sources. The `.fixture` suffix keeps the two originals outside ordinary test discovery. They are preserved verbatim and are not importable test modules. Nothing here changes Worker code, runtime configuration, package or lock files, workflows, or CI activation.

## Original cases

The preserved test module contains exactly these cases:

- `FixtureCredentialTest.test_rejects_invalid_expiry`
- `FixtureCredentialTest.test_scoped_short_lived_credential`
- `FixtureCredentialTest.test_unique_secrets_and_scopes`

For a local replay, use a disposable scratch directory. Copy the two `.fixture` files back to their original relative paths as `scripts/t02-d1/fixture_credentials.py` and `tests/t02-d1/test_fixture_credentials.py`. Materialize the four SQL inputs below from the exact admitted Core paths into `workers/core/` and verify every SHA-256 before execution:

- `workers/tenjin--core/workers/core/schema.sql` → `workers/core/schema.sql`; SHA-256 `aa7dc9fbf8aaf3c5c27ce699e8bd1dabbb4e839a6b59e6b38921ba6f3aaae849`
- `workers/tenjin--core/workers/core/tracking.sql` → `workers/core/tracking.sql`; SHA-256 `2ea19f1b396e87e8f60c54531146f583f3698a3964d763e01843e61c7216443e`
- `workers/tenjin--core/workers/core/artifacts.sql` → `workers/core/artifacts.sql`; SHA-256 `95b29e38f92813f261d2811405bcea94954036c57ae78871271cf52f8cae770a`
- `workers/tenjin--core/workers/core/registry.sql` → `workers/core/registry.sql`; SHA-256 `38a11198595e04131a9293d03a3b840ff920377840442aab65248ff7fd7f7224`


The original cases use only in-memory SQLite. The reviewed replay denies network and filesystem writes at the OS boundary; its Python audit denies subprocesses, alternate SQLite connection targets, and extension API calls. The SQLite authorizer denies SQL `ATTACH` and `load_extension()`. It retains no generated credential material. Do not execute the `.fixture` files from this directory or treat the synthetic values as secrets or real credentials.
