# GuD

GuD is a proposed version control system for repositories of data. Its design describes staging changes, inspecting a candidate, publishing through policy, and giving consumers an immutable revision. The material below is a captured design draft, not runtime evidence or a claim of implementation.

## Product design

The [design overview](../../../gud/design/index.md) and [feature inventory](../../../gud/design/features.md) describe the target product. The inventory includes tenant scoped repositories, workspaces, atomic commits, branches, history, data aware diffs, merge review, validation, and client access. Treat these as proposed capabilities until their own implementation and qualification evidence exists.

The [worker specification index](../../../gud/worker-specs/index.md) links to proposed responsibilities and operations. The [API surface](../../../gud/worker-specs/api.md) and [contracts](../../../gud/worker-specs/contracts.md) describe candidate boundaries and contracts; they do not establish a deployed service or verified interface.

## Governance and delivery planning

The [data governance guide](../../../gud/data-governance/index.md) covers custody, permissions, and bootstrap. The [canonical stage design](../../../gud/stages/canonical/index.md), [roadmap](../../../gud/roadmap/index.md), [task graph](../../../gud/tasks/index.md), and [observability plan](../../../gud/observability.md) describe planned gates and evidence. The [seam inventory and static diagrams](../../../gud/service-seams/production/index.md) show proposed component ownership and integration paths.

Use the [staged design decisions](../../../gud/design/decisions.md) as the project reference. The [donor decision snapshot](https://github.com/aRustyDev/GuD/blob/ce8f85c602872cd36aa296a13e0b5c304d6f5ba7/docs/design/decisions.md) provides the historical context cited by the [architecture decision records](../../../gud/adr/index.md). See the [testing guide](../../../testing/gud/README.md) for test scope and the [license](../../../gud/LICENSE).

The documents derive from the [public source revision](https://github.com/aRustyDev/GuD/tree/ce8f85c602872cd36aa296a13e0b5c304d6f5ba7). The plans describe proposed work and acceptance criteria.
