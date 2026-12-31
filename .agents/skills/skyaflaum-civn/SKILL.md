---
name: skyaflaum-civn
description: Develop, review, or migrate Civ n Workers and fixtures in Skyaflaum. Use for Terrapod Control, Gateway and Transfer boundaries, Broker or Delivery plans, and runner or configuration integration tests.
---

# Civ n

- [Control](../../../workers/civn--control/README.md) owns workspace and run state, leases, receipts, state heads, and the outbox. The pinned runtime embeds HTTP Gateway and fixture Transfer with Control. Consult the [Control specification](../../plans/civn/control/worker-control.md) before changing a boundary, then check the actual entrypoint to see which roles share the runtime.
- The [Gateway plan](../../plans/civn/gateway/worker-gateway.md) covers authorized request adaptation. The [Broker plan](../../plans/civn/broker/worker-broker.md) covers scoped credential issuance, and the [Delivery plan](../../plans/civn/delivery/worker-delivery.md) covers consumption of authorized Control events. Check each independent role's qualification. Evidence for an embedded path applies to that composition.
- For an API change, map the affected client operation across TFE compatibility routes and Terrapod-native routes. Trace callers through redirects, signed URLs, and private bindings where the operation uses them. Exercise the affected request and response contract from the consumer side, including the authorization denial. Follow the [Control instructions](../../../workers/civn--control/AGENTS.md) for route and lifecycle test selection.
- Run `npm run check:product -- civn` for the local product checks. See [Control tests](../../../workers/civn--control/test/README.md) for the correct harness and command for a given operation. [Product integration](../../../tests/civn/) owns separately scoped and opt-in fixtures. Verify the runtime, binding substitutes, and required isolation for the chosen case before using its result.
