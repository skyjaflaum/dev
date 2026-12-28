# Aethersprite

Aethersprite is described in the imported design as a proposed event-admission and delivery system with public producer ingestion, private administration, and background dispatch. These pages specify boundaries and candidate contracts; they do not claim an implemented Worker or delivery receipt.

## Current status

The pinned design identifies phase 4 Worker contracts as proposed. Native client/source parity, issue W-001, and hosted qualification remain open. The source also says the final corpus review still requires corrections. Treat this as design material until those gates are independently resolved.

No named contract owner is assigned in the imported private administration spec. Producer, operator, and destination signing credentials are separate by design; key distribution, version overlap, revocation, access, and database grants still need qualification.

## Design capsule

- [Worker roles and status](../../../aethersprite/design/workers.md)
- [Flows and authority boundaries](../../../aethersprite/design/worker-flows.md)
- [Producer API](../../../aethersprite/design/worker-producer-api.md)
- [Private administration](../../../aethersprite/design/worker-private-admin.md)
- [License](../../../aethersprite/LICENSE)

The first import is intentionally limited to this capsule; other design, qualification, and hosted trial documents remain outside this chapter.
