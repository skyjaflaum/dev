---
name: skyaflaum-mapi
description: Develop, review, or migrate MaPi Workers and fixtures in Skyaflaum. Use for Keto Control and diagnostics, Kratos identity routing, or local operator proxy, fault, and logout evidence.
---

# MaPi

- In [Keto Control](../../../workers/mapi--keto-control/README.md), Control authorizes the operator request, Registry owns route and cutover state, and Owner applies the generation fence and durable effects. Trace the project and generation across the handoff and preserve rejection during route movement. Review [diagnostics](../../../workers/mapi--keto-diagnostics-tail/README.md) as a separate evidence boundary.
- For Kratos, keep the Browser caller's scope, [IdentityOwner](../../../workers/mapi--identity-owner/README.md) lookup, and database ownership distinct. The synthetic [logout](../../../workers/mapi--kratos-logout-fixture/README.md) and [operator proxy](../../../workers/mapi--kratos-operator-proxy/README.md) fixtures qualify different operations. Prepare evidence separately for the affected roles and keep the Registry cutover and Kratos serving gates with their owners.
- Start with `npm run check:product -- mapi` and the matching [local fixture](../../../tests/mapi/fixtures/). Before using a test as evidence, check the configured entrypoint, RPC binding, and environment selected by the actual harness. Direct Node tests, named Workerd witnesses, and serving observations cover different configurations.
