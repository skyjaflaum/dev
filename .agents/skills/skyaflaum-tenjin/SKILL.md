---
name: skyaflaum-tenjin
description: Develop, review, or migrate Tenjin Workers and fixtures in Skyaflaum. Use for the MLflow Gateway, Metadata Core, Transfer and storage boundaries, or lost-reply, transport ledger, export, and webhook fixtures.
---

# Tenjin

- [Gateway](../../../workers/tenjin--gateway/AGENTS.md) admits scoped SDK route shapes and forwards through a private binding. [Metadata Core](../../../workers/tenjin--core/AGENTS.md) owns downstream authorization, metadata, and publication pointers. [Transfer](../../../workers/tenjin--transfer/README.md) forwards operations within a Core-issued scope. Storage owns provider effects. Trace the operation and contract at each affected boundary before changing a route or grant consumer.

## Choose evidence for the operation

- Run `npm run check:product -- tenjin` for the migrated checks. Use the [CI catalog](../../../ci/catalog.json) to select the packed integration tests for an artifact boundary change and verify the Core, Transfer, and storage sides of the operation.
- Use the [T02 fault workspace](../../../workers/tenjin--t02-fault-fixture/AGENTS.md) for its SDK lost-reply case. For guarded D1 writes and outbox atomicity, follow the [original T02 D1 witness](../../../tests/tenjin/fixtures/t02-d1-original-witness/README.md). Identify which request lost its acknowledgment and reconcile persisted metadata and any owed outbox row. A repeated metric and an ambiguous model-version allocation require separate assertions.
- For Tenjin and Aethersprite settlement and replay containment, use the [T05 transport ledgers fixture](../../../tests/tenjin/fixtures/t05-transport-ledgers/AGENTS.md) and verify the inputs on both sides. Use a sender or receiver fixture when the claim concerns outbound delivery. Keep the export and webhook fixtures within their documented scope and preserve serving holds until their owners have the corresponding evidence.
