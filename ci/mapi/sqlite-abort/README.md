# MaPi SQLite cancellation

The MaPi SQLite capability workflow runs this Node-only slice of MaPi's Kratos PoC CI. The [test](sqlite-abort-capability.test.mjs) and [MIT license](LICENSE) preserve the original bytes from [MaPi at 45afa4f](https://github.com/aRustyDev/MaPi/tree/45afa4f7c7f115bb88be002035e4c7be387645aa). The original [Kratos workflow](https://github.com/aRustyDev/MaPi/blob/45afa4f7c7f115bb88be002035e4c7be387645aa/.github/workflows/kratos-poc.yml) ran the fixture alongside other SQLite tests on Node 24.11.1. All three fixture cases passed on that pin and the monorepo's Node 26.14.0.

Run the job locally from the repository root with Node 26.14.0.

    node --test ci/mapi/sqlite-abort/sqlite-abort-capability.test.mjs

The fixture uses synthetic in-memory SQLite to check statement cancellation, rollback at the transaction boundary, and the callback guard. It uses Node built-ins. The workflow runs on pull requests targeting main or MaPi staging when this fixture or workflow changes.
