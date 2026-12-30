# MaPi Kratos Live Session Reader

- Trace verified scope from the Browser caller to the [Reader RPC](upstream/src/workers/kratos/live-session-reader.mjs). Preserve the session, identity, digest, and assurance checks. Keep cookie and key custody with the verifier and the execute-only database routine with its owner.
- Keep stock WhoAmI as the selected path. The [local SQL fixture](upstream/src/workers/kratos/live-session-digest-sql.test.mjs) covers generated SQL and input validation. Follow the [workspace guide](README.md) for native integration and managed database evidence.
