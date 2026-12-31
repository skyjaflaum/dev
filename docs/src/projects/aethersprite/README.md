# Aethersprite

Aethersprite is described in the imported design as a proposed event-admission and delivery system with public producer ingestion, private administration, and background dispatch. These pages specify boundaries and candidate contracts; they do not claim an implemented Worker or delivery receipt.

## Current status

The pinned design identifies phase 4 Worker contracts as proposed. Native client/source parity, issue W-001, and hosted qualification remain open. The source also says the final corpus review still requires corrections. Treat this as design material until those gates are independently resolved.

No named contract owner is assigned in the imported private administration spec. Producer, operator, and destination signing credentials are separate by design; key distribution, version overlap, revocation, access, and database grants still need qualification.

## Design capsule

- [Worker roles and status](https://github.com/skyjaflaum/dev/blob/8514c6f13b6114372daf4b8ac29403a5a8b64173/docs/aethersprite/design/workers.md)
- [Flows and authority boundaries](https://github.com/skyjaflaum/dev/blob/8514c6f13b6114372daf4b8ac29403a5a8b64173/docs/aethersprite/design/worker-flows.md)
- [Producer API](https://github.com/skyjaflaum/dev/blob/8514c6f13b6114372daf4b8ac29403a5a8b64173/docs/aethersprite/design/worker-producer-api.md)
- [Private administration](https://github.com/skyjaflaum/dev/blob/8514c6f13b6114372daf4b8ac29403a5a8b64173/docs/aethersprite/design/worker-private-admin.md)
- [License](https://github.com/skyjaflaum/dev/blob/8514c6f13b6114372daf4b8ac29403a5a8b64173/docs/aethersprite/LICENSE)

## Architecture and verification

- [Design index](https://github.com/skyjaflaum/dev/blob/8514c6f13b6114372daf4b8ac29403a5a8b64173/docs/aethersprite/design/index.md) and [system design](https://github.com/skyjaflaum/dev/blob/8514c6f13b6114372daf4b8ac29403a5a8b64173/docs/aethersprite/design/system-design.md)
- [Dispatch contract](https://github.com/skyjaflaum/dev/blob/8514c6f13b6114372daf4b8ac29403a5a8b64173/docs/aethersprite/design/worker-dispatch.md), [data flows](https://github.com/skyjaflaum/dev/blob/8514c6f13b6114372daf4b8ac29403a5a8b64173/docs/aethersprite/design/data-flows.md), and [permissions](https://github.com/skyjaflaum/dev/blob/8514c6f13b6114372daf4b8ac29403a5a8b64173/docs/aethersprite/design/permissions.md)
- [Architecture decisions](https://github.com/skyjaflaum/dev/blob/8514c6f13b6114372daf4b8ac29403a5a8b64173/docs/aethersprite/design/architecture-decisions.md), [stage plan](https://github.com/skyjaflaum/dev/blob/8514c6f13b6114372daf4b8ac29403a5a8b64173/docs/aethersprite/design/stage-plan.md), and [roadmap](https://github.com/skyjaflaum/dev/blob/8514c6f13b6114372daf4b8ac29403a5a8b64173/docs/aethersprite/design/roadmap.md)
- [Local testing](https://github.com/skyjaflaum/dev/blob/8514c6f13b6114372daf4b8ac29403a5a8b64173/docs/aethersprite/testing/README.md), including links to the current staging fixtures and pinned historical results

The imported design and the historical local reports come from [the cHook0f source revision](https://github.com/aRustyDev/cHook0f/tree/3d203b4b9dc1435ff72830118588cab55b270a32) under the [MIT license](https://github.com/skyjaflaum/dev/blob/8514c6f13b6114372daf4b8ac29403a5a8b64173/docs/aethersprite/LICENSE). The local reports cover synthetic fixtures. Hosted delivery and operational qualification remain separate gates.
