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

The bundle preserves the design snapshot and its references. Consult the [task inventory](../../../civn/design/tasks/index.md) for the proposed work and evidence requirements.

The [observability plan](../../../civn/qualification/observability.md) tracks the later source revision and links its own task, decision, and permissions records.
