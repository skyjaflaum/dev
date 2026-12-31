# Melange

Melange is a design proposal for a graph authorization service. At the pinned design revision, one Graph Durable Object is proposed as the authority for each independent graph, with admission and operator control at separate boundaries. The proposal does not establish an implementation or hosted behavior; decision owners remain unassigned. See the [design overview](https://github.com/aRustyDev/reba-cf/blob/498547c02ecf404c218d495fcfe551242add5abb/docs/design/README.md), [operation seams](https://github.com/aRustyDev/reba-cf/blob/498547c02ecf404c218d495fcfe551242add5abb/docs/design/seams.md), and [decision register](https://github.com/aRustyDev/reba-cf/blob/498547c02ecf404c218d495fcfe551242add5abb/docs/design/decisions.md) at public pin `498547c02ecf404c218d495fcfe551242add5abb`.

The design keeps schema, tuple mutation, point and bulk checks, relationship reads, watches, and graph administration behind scoped operations. It treats idempotency receipts, revision-bound results, replay, and recovery as explicit contracts. The proposals retain open questions around evaluator choice, runtime qualification, transport, and recovery. They do not authorize enabling the optional Deja integration or other live effects.

The [planned test guide](../../../testing/melange/README.md) describes synthetic local or isolated scenarios, not completed tests. It states that Dev staging has no harness for those scenarios, admission remains disabled at this proof of concept, and the evaluator is embedded in the graph host. Preserve those limits when reporting future results.

The [qualification map](qualification.md) connects the proposed Worker roles to the local tests and the evidence gates for later stages.
