# Aethersprite Private Administration Worker

This Worker is planned as a private TypeScript service for authorized Aethersprite operators. Its responsibilities include managing registries, subscriptions, destination approvals, credential and key lifecycles, and dispatch controls. The imported source revision contains the specification and a fixture-seeded administration path. A standalone entrypoint and local commands for this Worker are still pending.

## Runtime and dependencies

- The planned data path uses a restricted PostgreSQL configuration role through uncached Hyperdrive.
- The specification leaves the private access mechanism, operator identity, entrypoint routes, schemas, and exact binding names open.
- Runtime acceptance requires negative authorization tests, durable audit readback, dispatch pause and revocation checks, and reconciliation of ambiguous mutations.

## Plans and provenance

- [Worker specification](../../.agents/plans/aethersprite/admin/worker-private-admin.md)
- [Architecture decisions and TypeScript baseline](https://github.com/aRustyDev/cHook0f/blob/3d203b4b9dc1435ff72830118588cab55b270a32/docs/design/architecture-decisions.md#adr-11-typescript-baseline-and-rust-experiments)
- [Source license](../../.agents/plans/aethersprite/admin/LICENSE)

Deployment is managed through `aRustyDev/platform` when this Worker has an approved deployment target.
