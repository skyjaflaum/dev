# Explicit any type

[Rule catalog](../index.md) · [TS-158.01](../../typescript/strong.md#ts-158-01) · [Review data](../review-results.json)

`ts-refinement-158-01` · **Strong AST-Grep** · Advisory lint · TypeScript / TSX

Report written `any` type tokens left after the direct-return, catch and direct-union checks have claimed theirs.

## Review result

**Independent verdict** · Approved · [Review method](../index.md#independent-review)

- **02-A · Approved with limitations**. The positive predicate is the exact predefined_type any. A negated disjunction delegates direct catch, return and union cases to the shared ownership utilities. Configured scans observed a generic member, return wrapper, direct union operand, and TypeScript angle assertion with distinct ranges and no duplicate same-token owner.
  `ts-refinement-158-01` (5 fresh probes), `ts-refinement-158-01-tsx` (5 fresh probes).
- **02-B · Approved**. The exact predefined_type token is selected. All three exclusions reuse the corresponding owners’ utilities, including return parentheses and leading-pipe singleton handling. The parser variants produced one owner for each tested token.
  `ts-refinement-158-01` (5 fresh probes), `ts-refinement-158-01-tsx` (5 fresh probes).

**Adjudication · ADJ-01**. The exact written any token has a single owner in configured scans. Direct catch and transparently grouped return positions are delegated, as is an unwrapped direct union member. Grouped union members and nested generic tokens remain general-any warnings.

**Independent findings**

- type Call = () => T | (any); has one ts-refinement-158-01 warning on any. Removing the parentheses changes ownership to ts-refinement-402-01 at hint severity. A standalone grouped return uses ts-refinement-133-01 and a catch identifier annotation uses ts-refinement-147-01.

**Catalog verdict** · Approved · [Review method](../index.md#review-method)

Nested occurrences such as the argument of `Promise<any>` still qualify. A variable named `any` or a string containing that word does not.

Related design guidance · [TS-158](../../typescript/partial.md#ts-158)

**What changed**

The exclusion predicates now operate on the exact token. An unlabeled tuple element consisting solely of `any` receives this warning once.

**Where judgment is needed**

Inferred or imported `any` remains invisible. Disabling a specialized check alone would leave its excluded tokens uncovered.

## Running the check

`npm run ast-grep:lint` runs this advisory at `warning`. Findings do not block a pull request.

> Use unknown and narrow the value, or document why this explicit any is needed.

The [authored-source filters](../index.md#file-scope) apply under `workers/` and `packages/`.

## Examples

### Matches

````ts
let x: any
````

The primary snapshot highlights `any`.

### Alternative

````ts
let x: unknown
````

### Outside this check

````ts
try {} catch (err: any) {}
````

## Responding to a finding

Represent an opaque value as `unknown` and narrow it at use sites. Document an unavoidable escape hatch close to the boundary.

This check supplies no `rewrite`, `transform` or `fix`.

## Implementation and evidence

**Rule types** · Atomic · Relational · Composite · Utility

Shared predicates · [`direct-any-catch`](../utilities.md#direct-any-catch) · [`direct-any-return`](../utilities.md#direct-any-return) · [`direct-union-top-type`](../utilities.md#direct-union-top-type) · [`explicit-any`](../utilities.md#explicit-any) · [`singleton-union`](../utilities.md#singleton-union)

| Parser and rule | Native test | Snapshot | Matches | Nonmatches |
| --- | --- | --- | ---: | ---: |
| TypeScript · [`ts-refinement-158-01`](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/rules/typescript/lint/ts-refinement-158-01.yml) | [Cases](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/tests/typescript/ts-refinement-158-01.yml) | [Ranges](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/tests/__snapshots__/ts-refinement-158-01-snapshot.yml) | 12 | 10 |
| TSX · [`ts-refinement-158-01-tsx`](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/rules/tsx/lint/ts-refinement-158-01-tsx.yml) | [Cases](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/tests/tsx/ts-refinement-158-01-tsx.yml) | [Ranges](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/tests/__snapshots__/ts-refinement-158-01-tsx-snapshot.yml) | 12 | 10 |

Integration tests · [Scans](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/integration/scans.test.mjs) · [Diagnostic ownership](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/integration/diagnostic-ownership.test.mjs)

Counts refer to snippets, which can contain several matches. The [verification record](../index.md#verification) separates local tests from the historical batch results.
