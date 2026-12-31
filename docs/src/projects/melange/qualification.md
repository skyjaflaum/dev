# Melange qualification map

Use this map when reading the graph authorization proposal or planning a synthetic test. The design revision describes the evidence it expects from each stage. The [staging test guide](../../../testing/melange/README.md) tracks the currently available test scope.

| Boundary | Question for qualification | Pinned design reference |
| --- | --- | --- |
| Graph authority | Does a retry after a lost response return the same authorized receipt? Verify one revision advance and fresh denial after a revoke. | [Graph authority](https://github.com/aRustyDev/reba-cf/blob/498547c02ecf404c218d495fcfe551242add5abb/docs/design/workers/graph.md) |
| Embedded evaluator | On the same synthetic graph revision, do the candidate and pinned comparator agree on allow, deny, and conditional decisions? Exercise an exhausted evaluation budget separately. | [Runtime comparison](https://github.com/aRustyDev/reba-cf/blob/498547c02ecf404c218d495fcfe551242add5abb/docs/design/runtime-analysis.md) |
| Admission | Can a foreign principal or graph selector reach the Graph Worker? Run the scoped success case and verify that the foreign case is denied before lookup. | [Admission design](https://github.com/aRustyDev/reba-cf/blob/498547c02ecf404c218d495fcfe551242add5abb/docs/design/workers/admission.md) |
| Control and recovery | After authority changes, can an earlier Graph generation publish? Confirm the recovery authority, current generation, and fresh denial before admitting requests again. | [Control and recovery design](https://github.com/aRustyDev/reba-cf/blob/498547c02ecf404c218d495fcfe551242add5abb/docs/design/workers/control.md) |

Capture the tested revision, environment, success and failure observations, and independent evidence for each boundary. Check that diagnostic output excludes raw relationship data and subject identities. See the [observability plan](https://github.com/aRustyDev/reba-cf/blob/498547c02ecf404c218d495fcfe551242add5abb/docs/design/observability.md) and the [proposed stage gates](https://github.com/aRustyDev/reba-cf/blob/498547c02ecf404c218d495fcfe551242add5abb/docs/design/stages/reconciled.md).

The Deja integration is conditional. Its owners need to agree on identity mapping, acceptable decision age and revocation delay before enabling protected effects. A joint test must exercise revocation between the check and the effect. See the [bilateral contract proposal](https://github.com/aRustyDev/reba-cf/blob/498547c02ecf404c218d495fcfe551242add5abb/docs/design/slice.md#bilateral-deja-contract-gate).
