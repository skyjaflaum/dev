# Fulcrum Conditional Publisher

The Conditional Publisher is a plans-only Worker. The current API Worker owns publication. If approved for extraction, the Publisher would make a scoped management call for a fixed claimed definition and return its readback to the API. The API keeps claim orchestration and Catalog settlement.

The [pinned runtime assessment](https://github.com/aRustyDev/cflag/blob/515bdb5a269d53a62860b32acc1b89834c903e4fa28056cbf4d92aa81e1acc53/docs/design/phase-06-runtime-analysis.md#worker-and-stage-comparison) keeps JavaScript for HTTP and readback. Fulcrum defers the separate Worker at PoC and Prototype. The P-PUB task requires the isolation decision, private caller restriction, scoped credentials, and rollback qualification.

The separate Worker has no build, test, or deployment command at this source revision. Deployment authority remains with `aRustyDev/platform`.

- [Centralized Worker plan](../../.agents/plans/fulcrum/publisher/conditional-private-publisher.md)
- [MIT license](../../.agents/plans/fulcrum/publisher/LICENSE)
