# Tenjin T05 transport ledgers fixture

- Keep the `transport-ledgers.mjs.fixture` body opt-in. Assemble it into owned scratch with [the original assembler](prepare-ledgers.py) and [both product trees in the input manifest](input-pins.json). Reuse the PostgreSQL observation only when all 13 materialized inputs and the original driver match. If they change, run a fresh isolated witness for the reviewed inputs.
- Use the pinned driver, in-memory SQLite and disposable loopback PostgreSQL `fixture` database. Check committed receipt projection for success and exhaustion, duplicate admission, stale attempts, and late dispatch. Keep the test free of Worker invocations, Queue, receivers, and delivery. Verify scratch and database cleanup.
- Select replay expectations from the reviewed pin. Use the contained mode for the retained pair and check that a prepared replay remains undispatchable after policy withdrawal. Reserve `--legacy-replay` for an explicitly pinned pre-containment checkout.
