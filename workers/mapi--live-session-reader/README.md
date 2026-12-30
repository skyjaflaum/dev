# MaPi Kratos Live Session Reader

The optional Reader checks a session ID, identity ID, and caller-supplied digest against the pinned scope and assurance policy. The private RPC returns the scoped result, and the default HTTP handler returns 404. The JavaScript entrypoint and shared scope helper are exact copies from the [pinned MaPi source](https://github.com/aRustyDev/MaPi/blob/45afa4f7c7f115bb88be002035e4c7be387645aa/src/workers/kratos/live-session-reader.mjs) under the [MIT license](LICENSE).

The Browser caller owns verified scope selection. The verifier owns cookie material and keys. The database owner owns the execute-only routine, role, schema, and Hyperdrive binding. The Reader stays disabled in the target, with stock WhoAmI as the selected path. See the [Reader specification](https://github.com/aRustyDev/MaPi/blob/45afa4f7c7f115bb88be002035e4c7be387645aa/docs/src/kratos/workers/live-session-reader.md).

Run the local checks from the repository root.

```sh
npm run check --workspace workers/mapi--live-session-reader
npm run test --workspace workers/mapi--live-session-reader
```

The original unit test checks generated SQL text and input validation without running database statements. The [native integration](https://github.com/aRustyDev/MaPi/blob/45afa4f7c7f115bb88be002035e4c7be387645aa/src/workers/kratos/live-session-reader.test.mjs) covers the private Worker and PostgreSQL with synthetic data. The [managed database fixture](https://github.com/aRustyDev/MaPi/blob/45afa4f7c7f115bb88be002035e4c7be387645aa/src/workers/kratos/live-session-managed.test.mjs) and stock WhoAmI parity remain with their owners.
