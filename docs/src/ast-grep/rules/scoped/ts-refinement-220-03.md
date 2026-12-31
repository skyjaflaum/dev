# Explicit branch return type

[Rule catalog](../index.md) · [TS-220.03](../../typescript/partial.md#ts-220-03) · [Review data](../review-results.json)

`ts-refinement-220-03` · **Partial AST-Grep** · Project-specific checks · TypeScript / TSX

Review a directly exported supported branch body without a written return annotation, including generic declarations. A written predicate or assertion qualifies as an annotation.

## Limitation review

**Latest verdict** · Approved with limitations · 27 December 2026

| Limitation | Disposition | Follow-up |
| --- | --- | --- |
| Only supported two-return direct exported declaration without written annotation is inventoried. Other branch shapes and local functions are missed. | Document | Show a directly exported two-return body, then controls for an additional branch, a local declaration and a written predicate or assertion return. |
| A broad written return annotation can still allow unintended fallback. | Type-aware tooling | Compile the same fallback against the broad and intended narrow return contract and inspect whether the actual caller handles every outcome. |

The structured review records fixtures, diagnostic ranges and the decisions from both review passes. [Review evidence](../review-results.json)

## Repair verification

**Repair review verdict** · Approved with limitations

Both parsers reported the supported two-return body in a generic export. Written predicates and assertions and unexported functions stayed quiet. Other return shapes remain outside the inventory.

2 original reproducer checks passed. 8 fresh Sol probes. [TypeScript cases](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/tests/typescript/ts-refinement-220-03.yml) · [Tsx cases](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/tests/tsx/ts-refinement-220-03-tsx.yml)

## Original independent review

**Independent verdict** · Changes required · [Review method](../index.md#independent-review)

- **12-A · Changes required**. The matcher reports the function declaration range for the intended non-generic body shape in both grammars. A directly exported generic function with the exact design body and no return annotation does not match because the pattern anchors on the whole declaration and does not model the type_parameters field.
  `ts-refinement-220-03` (7 fresh probes), `ts-refinement-220-03-tsx` (8 fresh probes).
- **12-B · Changes required**. The contextual pattern correctly identifies the stated two-return shape in ordinary and async exported declarations, but an otherwise identical generic function is excluded by a named type_parameters child. Both parsers reproduce the miss.
  `ts-refinement-220-03` (8 fresh probes), `ts-refinement-220-03-tsx` (8 fresh probes).

**Adjudication · ADJ-07**. The exact supported two-return body in a directly exported generic function is missed in both parsers even though the original contract has no generic exclusion.

**Independent findings**

- The contextual function pattern omits the named type parameters child. The non-generic control highlights the function declaration without the export keyword.
- Ordinary type and type-predicate annotations stay quiet. The predicate is parsed as a distinct return annotation kind and the current contextual pattern excludes it.

**Catalog verdict** · Approved with limitations · [Review method](../index.md#review-method)

The same branching body in a local function stays outside the public contract check.

Related design guidance · [TS-220](../../typescript/partial.md#ts-220)

**Where judgment is needed**

Other branch shapes can hide incomplete handling. A broad annotation may still allow an unintended fallback.

## Running the check

The YAML defaults to `off`. Run `npm run ast-grep:partial:scoped` after enrollment or preview the example at `hint`. See the [Partial policy guide](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/README.md#partial-checks).

> Declare the public return contract.

The example targets `workers/example--api/src/status.{ts,tsx,mts,cts}`.

To preview this policy in the configured paths, run the following from the repository root.

````sh
./node_modules/.bin/ast-grep scan --filter '^(ts-refinement-220-03|ts-refinement-220-03-tsx)$' --hint=ts-refinement-220-03 --hint=ts-refinement-220-03-tsx
````

### Exported branch boundary examples

The enrolled TypeScript and TSX scans highlight the function from `function` through the closing brace, excluding `export` (zero-based bytes 7–75).

````ts
export function status(ok: boolean) { if (ok) { return 200; } return 503; }
````

An extra conditional, a local function, and a written predicate are quiet. The fixture also exercises the unenrolled case.

````ts
export function extra(ok: boolean, other: boolean) { if (ok) { return 200; } if (other) { return 400; } return 503; }
function local(ok: boolean) { if (ok) { return 200; } return 503; }
export function isText(value: unknown): value is string { if (typeof value === "string") { return true; } return false; }
````

[Configured boundary tests](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/integration/milestone-boundaries.test.mjs).

Compiler evidence uses the synthetic `strict`, `noEmit` fixture project with TypeScript 5.9.3; see [Compiler fixtures](https://github.com/skyjaflaum/dev/blob/main/.github/config/type-refinement/tests/milestone-boundaries.test.mjs) for exact checker observations and diagnostics. The broad `number` fallback accepts `504` while an exhaustive caller rejects the broad result with TS2345; the `200 | 503` contract rejects `504` at the return with TS2322 and permits the exhaustive caller. This does not establish behavior for an enrolled project configuration.

## Examples

### Matches

````ts
export function status(ok: boolean) { if (ok) { return 200 } return 503 }
````

The primary snapshot highlights `function status(ok: boolean) { if (ok) { return 200 } return 503 }`.

### Alternative

````ts
export function status(ok: boolean): number { if (ok) { return 200 } return 503 }
````

### Outside this check

````ts
function status(ok: boolean) { if (ok) { return 200 } return 503 }
````

## Responding to a finding

Declare the intended result at the boundary and test each branch with the project compiler.

This check supplies no `rewrite`, `transform` or `fix`.

Reusable profiles are tracked in [#41 · Project path enrollment profiles](https://github.com/skyjaflaum/dev/issues/41).

## Implementation and evidence

**Rule types** · Atomic · Relational · Composite · Utility

Shared predicates · [`direct-export`](../utilities.md#direct-export)

| Parser and rule | Native test | Snapshot | Matches | Nonmatches |
| --- | --- | --- | ---: | ---: |
| TypeScript · [`ts-refinement-220-03`](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/rules/typescript/scoped/ts-refinement-220-03.yml) | [Cases](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/tests/typescript/ts-refinement-220-03.yml) | [Ranges](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/tests/__snapshots__/ts-refinement-220-03-snapshot.yml) | 5 | 9 |
| TSX · [`ts-refinement-220-03-tsx`](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/rules/tsx/scoped/ts-refinement-220-03-tsx.yml) | [Cases](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/tests/tsx/ts-refinement-220-03-tsx.yml) | [Ranges](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/tests/__snapshots__/ts-refinement-220-03-tsx-snapshot.yml) | 5 | 9 |

Integration tests · [Partial](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/integration/partial.test.mjs)

Counts refer to snippets, which can contain several matches. The [verification record](../index.md#verification) separates local tests from the historical batch results.
