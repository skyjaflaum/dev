---
name: skyaflaum-aethersprite
description: Develop, review, or migrate Aethersprite Workers and fixtures in Skyaflaum. Use for Producer admission, Background dispatch and repair, outbound MLflow fixtures, or the private Admin plan.
---

# Aethersprite

- [Producer](../../../workers/aethersprite--producer/AGENTS.md) owns application-scoped admission. Trace both Workers when a change affects which work admission commits or what dispatch can start.
- [Background](../../../workers/aethersprite--background/AGENTS.md) treats Queue messages as dispatch hints and uses scheduled repair for due work. PostgreSQL owns send starts and settlement. Compare both Workers when changing a shared source copy. Resolve changes with the owner of the pinned outbound adapter, store, origin, or observability helper before updating either copy.

## Choose evidence for admission and delivery

- Start with `npm run check:product -- aethersprite`. Use the direct Producer workspace case for replay route containment and the [Background cases](../../../workers/aethersprite--background/tests/README.md) for dispatch, signing, retry, and receipt decisions.
- Use the [joined PostgreSQL fixture](../../../tests/aethersprite/fixtures/producer-background-postgres/README.md) for atomic rollback, byte-exact delivery, and recovery from a lost Queue hint or acknowledgment. Keep the original schema, grants, and locked harness. Verify committed events, attempts, and outbox rows, then check the receiver effect separately.
- For a compatibility change, choose cases from the [Producer plan](../../plans/aethersprite/producer/worker-producer-api.md) against the current implementation. Use native client and direct route cases to distinguish a first duplicate, a retry after an ambiguous commit, and a foreign collision. Reuse the same event ID and bytes on the retry and check scoped readback when the contract supplies it. Primary-loss durability needs a separate rehearsal that reconciles post-backup receipt evidence with the restored payload and owed work.
- Keep the opt-in MLflow paths scoped to their fixtures. Use the [T05 ledgers scope](../../../tests/tenjin/fixtures/t05-transport-ledgers/AGENTS.md) when changing the Tenjin projection boundary. The [private Admin plan](../../plans/aethersprite/admin/worker-private-admin.md) has its own qualification status.
