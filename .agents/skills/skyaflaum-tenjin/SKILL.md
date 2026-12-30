---
name: skyaflaum-tenjin
description: Develop, review, or migrate Tenjin Workers and fixtures in Skyaflaum. Use for the MLflow Gateway, Metadata Core, Transfer and storage boundaries, or lost-reply, export, and webhook fixtures.
---

# Tenjin

- [Gateway](../../../workers/tenjin--gateway/README.md) admits scoped SDK route shapes and forwards through a private binding. [Metadata Core](../../../workers/tenjin--core/README.md) owns downstream authorization, metadata, and publication pointers. [Transfer](../../../workers/tenjin--transfer/README.md) forwards operations within a Core-issued scope. Storage owns provider effects. Trace the operation and contract at each affected boundary before changing a route or grant consumer.
- Run `npm run check:product -- tenjin` for the migrated checks. On branches with Worker CI, use `ci/catalog.json` to identify packed suites for an artifact change. Match evidence to the operation: a repeated metric after acknowledgement loss and a lost reply after a model-version commit exercise different behavior.
- Use the [T02 fault workspace](../../../workers/tenjin--t02-fault-fixture/README.md) for the fault fixture and the [original T02 D1 witness](../../../tests/tenjin/fixtures/t02-d1-original-witness/README.md) for the exact local transaction path. Keep export and webhook fixtures within their documented scope. Preserve disabled delivery and serving holds until the assigned owners have the corresponding evidence.
