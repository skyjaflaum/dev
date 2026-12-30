# Tenjin Export local fixture

![Deploy with Cloudflare status](https://img.shields.io/badge/Deploy%20with%20Cloudflare-local%20fixture-lightgrey)

This workspace preserves the [pinned Tenjin T06 Export source and tests](https://github.com/aRustyDev/tenjin/tree/fdf5afc0ed755a925680283030ae3af04acc052a/tests/t06) under the [MIT license](LICENSE). It covers the local Workflow, private export access, object writes, and recovery. The synthetic Worker hosts and D1/R2 bindings are defined by the tests. The package carries no serving configuration.

Core owns admission, the privilege checks, export state, and the production schema. The Core schema files in this workspace are exact copies used by the original fixture. Production Export remains deferred.

Run the unit suite from the repository root.

```sh
npm run check --workspace workers/tenjin--export-fixture
npm run test --workspace workers/tenjin--export-fixture
```

The native Workflow, R2 restart, scheduled recovery, and private-access cases require the isolated Workerd runner described in the [pinned fixture guide](https://github.com/aRustyDev/tenjin/blob/fdf5afc0ed755a925680283030ae3af04acc052a/docs/fixtures/t06/README.md). The [recovery qualification](https://github.com/aRustyDev/tenjin/blob/fdf5afc0ed755a925680283030ae3af04acc052a/docs/t06-local-recovery.md) distinguishes explicit recovery and takeover from automatic restart of the original Workflow. Scheduled cleanup retires local ledger state and preserves the stored objects.
