# Deja private authority Worker

This plan defines a conditional private Worker for Deja's D1 runtime authority. The stage plan selects JavaScript or TypeScript for the host. Authority remains embedded over shared D1 during PoC and Prototype. A standalone cutover requires independent qualification.

The proposed service limits each caller to named permitted commands. The design keeps mutation, applicable audit and outbox changes, and the receipt in one guarded batch. Exact entrypoint routes, bindings, and callable schemas remain open.

The pinned source includes this specification and embedded components. A standalone authority package and local test command remain pending. Future qualification must prove caller isolation, receipt parity, one-writer fencing, and compatible rollback.

- [Worker specification](../../.agents/plans/deja/authority/worker-authority.md)
- [Stage reconciliation](https://github.com/aRustyDev/status/blob/1d04ccca2b7407f7c498922dc1eb4970f8998972/docs/src/deja-stage-reconciliation.md)
- [Runtime analysis](https://github.com/aRustyDev/status/blob/1d04ccca2b7407f7c498922dc1eb4970f8998972/docs/src/deja-runtime-analysis.md)
- [Observation matrix](https://github.com/aRustyDev/status/blob/1d04ccca2b7407f7c498922dc1eb4970f8998972/docs/src/deja-observability.md#obs-authority-poc)
- [Source license](../../.agents/plans/deja/authority/LICENSE)

Deployment is managed through `aRustyDev/platform` when an approved deployment target exists.
