# Cygnus planned test guide

These scenarios are plans for a synthetic local or isolated test. Dev staging has no test harness for these scenarios.

## Scoped discovery and version read

Prepare two synthetic mounts with versioned paths and separate path policies. Give the caller discovery and read permission on the first mount. Compare scoped discovery and a requested version with Vault metadata. Verify that discovery exposes only authorized names and that the read returns the requested version. Remove the synthetic paths and credentials, then verify cleanup through the authoritative store.

## Foreign scope denial

Use the first mount's scoped credentials to read a path on the second mount. Expect denial with no value or version disclosed. Read back the second mount's record independently to verify that it stayed unchanged, then remove the synthetic paths and credentials.

## Audit failure withholds value

Configure a synthetic audit sink to fail before a scoped read. Expect the read to fail without returning the record value. Preserve only redacted safe audit evidence such as the request identifier, scope identifier, outcome, and failure class. Read back the record to confirm it was not modified, restore the synthetic sink, and remove the fixtures and credentials.

Read the [Cygnus initial seams at the pinned revision](https://github.com/aRustyDev/cygnus/blob/4d07b6ea9c646b33ca70d7c3d6e164f8ec7c8ab2/docs/design/initial-seams.md).
