# Tenjin T05 Transport Ledgers, rebound after #221

This opt-in fixture preserves the original donor test body from `fdf5afc0ed755a925680283030ae3af04acc052a` and its MIT license. It is pinned to actual Tenjin staging #221 `7a57ba7ad89be6b87e870b2f210ee70ba7a5a1a4` (tree `d0b89e4e449c69929b7cae9225359a05164896e8`) and actual Aethersprite #183 `6e96c958b98047ef39f8e8e160499d6f55f9462f` (tree `67efd04a2b329fe99df3a6aa4d969339a1fb810e`). The test remains opt-in: `transport-ledgers.mjs.fixture` is not discovered by ordinary test runners.

The assembler verifies 13 original input files by SHA-256 and materializes only those files into private scratch. The prior exact PostgreSQL 17.12 / `pg` 8.16.3 run may be reused only if all 13 materialized bytes and the original driver are unchanged. The test uses synthetic identifiers, a disposable local `fixture` database and no receiver, Worker invocation, hosted system or delivery.
