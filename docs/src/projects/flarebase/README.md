# Flarebase

Flarebase is a design-stage proposal for controlling migrations on preconfigured D1 targets. The [design index](../../../flarebase/design/index.md) and [seam inventory](../../../flarebase/design/seams.md) define candidate responsibilities and open decisions. They establish no runtime, deployment, production behavior, hosted qualification, or native compatibility.

## Proposed first slice

The design proposes a synthetic scoped caller, one disposable bound target, and one allowlisted migration. Candidate checks include a target receipt, stale-approval and scope-denial cases, invalid-SQL rollback, and lookup after a lost response. These are proposed tests; no test runner or frontend is claimed as implemented. Compatibility and account-specific runtime behavior remain unqualified.

The [Flarebase test plan](../../../testing/flarebase/README.md) is the destination for proposed test coverage and later qualification results. Keep a missing result marked unverified rather than treating the design as a pass. The [license](../../../flarebase/LICENSE) applies to the project material.

## Stage and runtime design

The [roadmap](../../../flarebase/design/roadmap/index.md), [stage reconciliation](../../../flarebase/design/stages/index.md), and [task register](../../../flarebase/design/tasks/index.md) describe proposed work, dependencies, and evidence requirements. The [runtime comparison](../../../flarebase/design/runtime/index.md) sets out the choices to qualify. The [flow and permissions guide](../../../flarebase/design/phase5/index.md) and [observability plan](../../../flarebase/design/observability.md) describe data custody and planned signals.

These documents reflect the [public source revision](https://github.com/aRustyDev/flarebase/tree/05bcbe791efc6dc650db5d51ee043453516ae85c).

## Delivery boundary

This chapter summarizes design only. Any implementation, qualification, and deployment work follows the approved product candidate and is deployed through `aRustyDev/platform`; this document does not authorize provisioning or migration execution.
