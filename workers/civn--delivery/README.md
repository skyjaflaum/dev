# Civ n Delivery Worker

S6 Delivery is a planned private TypeScript outbox consumer. It reads and acknowledges authorized C5 events from S2 Control. S2 remains the source of truth for workspace and run state. The pinned design omits Delivery in PoC, and the observation plan keeps it deferred pending a separate qualification decision.

## Dependencies and qualification

The design requires scoped claim and acknowledgment, authenticated destinations, and stable event IDs. A queue can wake the consumer. The queue carries no authority over state changes.

The pinned source contains the design without a standalone package, entrypoint, or runnable Worker test. Before activation, qualify duplicate delivery, lost acknowledgments, retry limits, and a synthetic destination. Keep credentials and payloads out of audit output.

## Plans and provenance

- [Worker specification](../../.agents/plans/civn/delivery/worker-delivery.md)
- [Runtime assessment](https://github.com/aRustyDev/hestia/blob/3a28131b75153c5c9e9e19ab2530cf62bb84d5da/docs/src/civ-n/runtime/index.md)
- [Observation matrix](https://github.com/aRustyDev/hestia/blob/3a28131b75153c5c9e9e19ab2530cf62bb84d5da/docs/src/civ-n/observability.md#obs-delivery-poc)
- [Source license](../../.agents/plans/civn/delivery/LICENSE)

Deployment is managed through `aRustyDev/platform` when an approved deployment target exists.
