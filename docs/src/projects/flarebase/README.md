# Flarebase

Flarebase is a design-stage proposal for controlling migrations on preconfigured D1 targets. The [design index](../../../flarebase/design/index.md) and [seam inventory](../../../flarebase/design/seams.md) define candidate responsibilities and open decisions. They establish no runtime, deployment, production behavior, hosted qualification, or native compatibility.

## Proposed first slice

The design proposes a synthetic scoped caller, one disposable bound target, and one allowlisted migration. Candidate checks include a target receipt, stale-approval and scope-denial cases, invalid-SQL rollback, and lookup after a lost response. These are proposed tests; no test runner or frontend is claimed as implemented. Compatibility and account-specific runtime behavior remain unqualified.

The [Flarebase test plan](../../../testing/flarebase/README.md) is the destination for proposed test coverage and later qualification results. Keep a missing result marked unverified rather than treating the design as a pass. The [license](../../../flarebase/LICENSE) applies to the project material.

## Delivery boundary

This chapter summarizes design only. Any implementation, qualification, and deployment work follows the approved product candidate and is deployed through `aRustyDev/platform`; this document does not authorize provisioning or migration execution.
