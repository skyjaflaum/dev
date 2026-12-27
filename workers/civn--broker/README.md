# Civ n Broker Worker

S4 Broker is the planned private TypeScript issuer for Civ n. It issues C4 credentials only after S2 Control has recorded the phase intent and acquired permits. The design assigns issuance audit to Broker and keeps run-state authority with Control.

The PoC models a synthetic TypeScript issuer in the embedded lane. Live provider issuance remains gated. The observation plan calls for hosted qualification from Prototype. The pinned design repository has a specification and no standalone Broker package, entrypoint, or executable tests.

## Dependencies and qualification

The Worker depends on scoped identity and a current private Control contract. Verify expired or revoked claims, duplicate issuance, and uncertain responses with synthetic fixtures. Keep token bytes and live keys outside telemetry and this migration.

- [Worker specification](../../.agents/plans/civn/broker/worker-broker.md)
- [Runtime assessment](https://github.com/aRustyDev/hestia/blob/3a28131b75153c5c9e9e19ab2530cf62bb84d5da/docs/src/civ-n/runtime/index.md)
- [PoC observer role](https://github.com/aRustyDev/hestia/blob/3a28131b75153c5c9e9e19ab2530cf62bb84d5da/docs/src/civ-n/observability.md#obs-broker-poc)
- [Source license](../../.agents/plans/civn/broker/LICENSE)

Deployment is managed through `aRustyDev/platform` when an approved deployment target exists.
