---
name: skyaflaum-aethersprite
description: Develop, review, or migrate Aethersprite Workers and fixtures in Skyaflaum. Use for Producer admission, Background dispatch and repair, outbound MLflow fixtures, or the private Admin plan.
---

# Aethersprite

- [Producer](../../../workers/aethersprite--producer/README.md) owns application-scoped event admission. Preserve the transaction boundary for intent, matching, and outbox writes and the scoped treatment of denied and duplicate requests. Read the [Producer plan](../../plans/aethersprite/producer/worker-producer-api.md) for the pinned contract.
- [Background](../../../workers/aethersprite--background/README.md) treats Queue messages as dispatch hints and uses scheduled repair for due work. PostgreSQL owns send starts and settlement. Compare both Workers when changing a shared source copy. Resolve changes with the owner of the pinned outbound adapter, store, origin, or observability helper before updating either copy.
- Choose the smallest useful validation path. The direct [Background cases](../../../workers/aethersprite--background/tests/README.md) exercise retry, receipt, signing, and dispatch decisions with synthetic inputs. Use the [joined PostgreSQL fixture](../../../tests/aethersprite/fixtures/producer-background-postgres/README.md) for transaction or cross-Worker behavior. Queue, receiver, signer, and deployed delivery each need evidence for their own boundaries.
- Keep the opt-in MLflow paths scoped to their fixtures. The [private Admin plan](../../plans/aethersprite/admin/worker-private-admin.md) is a separate role with its own qualification status.
