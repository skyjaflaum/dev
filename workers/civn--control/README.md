# Civ n Control Worker

S2 Control is the planned TypeScript command authority for Civ n. The design gives it exclusive responsibility for workspace and run state, phase leases, durable receipts, state heads, and the transactional outbox. Authenticated Gateway, runner, and Transfer callers use scoped commands.

The observation plan records the S2 role as embedded in PoC and assigns hosted qualification from Prototype. The pinned design repository contains the specification without a standalone Control package, entrypoint, or test command. The separate reference fork is documented in the source evidence register.

Qualification covers transactional guards, stale leases, lost replies, and receipt readback. Binding and route names remain pending.

- [Worker specification](../../.agents/plans/civn/control/worker-control.md)
- [Runtime assessment](https://github.com/aRustyDev/hestia/blob/3a28131b75153c5c9e9e19ab2530cf62bb84d5da/docs/src/civ-n/runtime/index.md)
- [PoC observer role](https://github.com/aRustyDev/hestia/blob/3a28131b75153c5c9e9e19ab2530cf62bb84d5da/docs/src/civ-n/observability.md#obs-control-poc)
- [Source license](../../.agents/plans/civn/control/LICENSE)

Deployment is managed through `aRustyDev/platform` when an approved deployment target exists.
