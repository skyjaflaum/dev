---
name: skyaflaum-mapi
description: Develop, review, or migrate MaPi Workers and fixtures in Skyaflaum. Use for Keto routing and generation fences, Kratos identity and sessions, Courier, or local qualification evidence.
---

# MaPi

- In [Keto Control](../../../workers/mapi--keto-control/AGENTS.md), Control authorizes the operator request, Registry owns route and cutover state, and Owner applies the generation fence and durable effects. Review [diagnostics](../../../workers/mapi--keto-diagnostics-tail/README.md) as a separate evidence boundary.
- For Kratos, keep the Browser caller's scope, [IdentityOwner](../../../workers/mapi--identity-owner/README.md) lookup, and database ownership distinct. Use the [Stage A](../../../workers/mapi--kratos-stage-input-fixture/AGENTS.md), [Live Session Reader](../../../workers/mapi--live-session-reader/AGENTS.md), or [Courier relay](../../../workers/mapi--kratos-courier-relay-fixture/AGENTS.md) scope for those paths. The synthetic [logout](../../../workers/mapi--kratos-logout-fixture/AGENTS.md) and [operator proxy](../../../workers/mapi--kratos-operator-proxy/AGENTS.md) fixtures qualify different operations.
- For routing, authorization, storage, or audit changes, identify where the caller selects the project or session, which RPC checks access, and which owner commits the effect. Trace the response back to the caller. For writes, check the linked audit and rollback behavior where the contract requires them. Verify the change through the narrowest harness that reaches the affected boundary, using the matching wrong-scope, denial, or rollback case.
- Start with `npm run check:product -- mapi` and the matching [local fixture](../../../tests/mapi/fixtures/). Record the build, schema, binding, and environment relevant to the result. Keep direct Node, named Workerd, stock Kratos, and hosted observations separate. Prepare evidence for each affected role and preserve its serving or Registry cutover gate.
