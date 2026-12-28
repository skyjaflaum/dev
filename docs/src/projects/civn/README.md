# Civ n

Civ n explores a Cloudflare hosted control plane for selected TerraPod workflows, with an isolated Linux execution environment. The imported design proposes one bounded first lane: an authenticated operator reviews a synthetic OpenTofu plan before an isolated runner applies it. A plan-only run ends after planning.

## Current status

The pinned pages describe a proposal, not an approved architecture, implemented service, or hosted qualification. The first executable lane is synthetic; real provider mutations, credentials, VCS integration, and automated retention remain gated or deferred. The native service remains authoritative for native-owned workspaces. Unsupported API operations must fail clearly; no broad compatibility claim is made.

Owners in the imported material are logical role responsibilities, not named operational assignments. The source explicitly calls for identifying operator owners for unresolved provider, retention, backup, recovery, and cleanup questions before implementation.

## Design capsule

- [System design and current candidate](../../../civn/design/index.md)
- [Initial seams and responsibilities](../../../civn/design/initial-seams.md)
- [Worker roles and common contract](../../../civn/design/workers/index.md)
- [Components and flows](../../../civn/design/workers/flows.md)
- [Gateway role](../../../civn/design/workers/gateway.md)
- [Control role](../../../civn/design/workers/control.md)
- [License](../../../civn/LICENSE)

## Architecture bundle

- [Projected deployment and readiness](../../../civn/design/deployment.html)
- [Trust and authority boundaries](../../../civn/design/boundaries.html)
- [Block decomposition](../../../civn/design/blocks.html)
- [Primary operation blueprint](../../../civn/design/blueprint.html)
- [Data lineage and permissions](../../../civn/design/data-permissions/index.md)
- [Stage plans](../../../civn/design/stages/index.md) and [roadmap](../../../civn/design/roadmap/index.md)
- [Decision record](../../../civn/design/adrs/index.md) and [bundle manifest](../../../civn/design/bundle.json)

The bundle follows the [public main design revision](https://github.com/aRustyDev/hestia/tree/3a28131b75153c5c9e9e19ab2530cf62bb84d5da/docs/src/civ-n). The [earlier design snapshot](https://github.com/aRustyDev/hestia/tree/62959941e62b7859af8cf49612b2cef05668d1ba/docs/src/civ-n) remains available for comparison. The later revision adds observability acceptance to the decision, data, permissions, roadmap, task and Worker records. It uses the same task graph.

Start with the [task inventory](../../../civn/design/tasks/index.md) for dependencies and proposed work. Use the [observability plan](../../../civn/qualification/observability.md) for each role's required checks and the evidence to collect at each stage.
