# Explicit bare any returns

[Rule catalog](../index.md) · [TS-133.01](../../typescript/strong.md#ts-133-01) · [Review data](../review-results.json)

`ts-refinement-133-01` · **Strong AST-Grep** · Advisory lint · TypeScript / TSX

Identify the `any` token that directly supplies a callable result. Follow transparent grouping and a lone leading union bar, including in function types and call signatures.

## Review result

**Independent verdict** · Approved · [Review method](../index.md#independent-review)

- **01-A · Approved**. The result helper owns the bare any token through grouping and a lone leading union bar in both grammars. Generic, object, predicate and multi-member union positions stayed outside the rule, with distinct rules reporting those other type usages.
  `ts-refinement-133-01` (8 fresh probes), `ts-refinement-133-01-tsx` (9 fresh probes).
- **01-B · Approved**. The shared explicit-any helper selects the token and local at-return recurrence climbs through immediate parenthetical and singleton-union nodes to a direct result field. A multi-operand union, generic container or type-predicate annotation stops that special ownership. Function types, overloads, getters, call signatures, generators and TSX JSX-returning generic arrows all produced the exact any range without duplicate generic-any diagnostics.
  `ts-refinement-133-01` (14 fresh probes), `ts-refinement-133-01-tsx` (15 fresh probes).

**Independent findings**

- Grouped any within a multi-member union was reported by the broad explicit-any rule 158-01 in both grammars, with no 133-01 duplicate. The ownership observation does not establish a defect in 133-01.
- Direct bare results, nested real callable results, and separate catch or parameter tokens retain distinct owners. A grouped operand in a real union remains excluded from this check and receives a single general-any 158-01 warning. Its ungrouped counterpart receives the 402-01 union hint. This overlap observation does not establish a defect in the direct-return rule.
- Reusing direct-any-return in 158-01 and singleton-union in the related explicit-type rules keeps ownership aligned. Both TSX utility references point to their TSX mirrors.

**Catalog verdict** · Approved · [Review method](../index.md#review-method)

A nested `Promise<any>` has a different result shape. Constructor results go to the general explicit-any check. The pilot uses a warning even though the design proposed an error.

Related design guidance · [TS-010](../../typescript/partial.md#ts-010) · [TS-010.01](../../typescript/partial.md#ts-010-01) · [TS-133](../../typescript/partial.md#ts-133)

**What changed**

Return, catch and union predicates now exclude their exact tokens from the general warning. A leading bar alone preserves the return classification.

**Where judgment is needed**

A type alias or an inferred result can still resolve to `any`. The diagnostic cannot establish what callers expect.

## Running the check

`npm run ast-grep:lint` runs this advisory at `warning`. Findings do not block a pull request.

> Give this function a checked result type or return unknown for callers to narrow.

The [authored-source filters](../index.md#file-scope) apply under `workers/` and `packages/`.

## Examples

### Matches

````ts
function f(): ((any)) { return 0 }
````

The primary snapshot highlights `any`.

### Alternative

````ts
function f(): number { return 0 }
````

### Outside this check

````ts
function f(): Promise<any> { return value }
````

## Responding to a finding

Declare the actual result or return `unknown` and require callers to narrow it. Review existing findings before raising severity.

This check supplies no `rewrite`, `transform` or `fix`.

## Implementation and evidence

**Rule types** · Atomic · Relational · Composite · Utility

Shared predicates · [`direct-any-return`](../utilities.md#direct-any-return) · [`explicit-any`](../utilities.md#explicit-any) · [`singleton-union`](../utilities.md#singleton-union)

| Parser and rule | Native test | Snapshot | Matches | Nonmatches |
| --- | --- | --- | ---: | ---: |
| TypeScript · [`ts-refinement-133-01`](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/rules/typescript/lint/ts-refinement-133-01.yml) | [Cases](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/tests/typescript/ts-refinement-133-01.yml) | [Ranges](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/tests/__snapshots__/ts-refinement-133-01-snapshot.yml) | 11 | 10 |
| TSX · [`ts-refinement-133-01-tsx`](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/rules/tsx/lint/ts-refinement-133-01-tsx.yml) | [Cases](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/tests/tsx/ts-refinement-133-01-tsx.yml) | [Ranges](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/tests/__snapshots__/ts-refinement-133-01-tsx-snapshot.yml) | 11 | 10 |

Integration tests · [Scans](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/integration/scans.test.mjs) · [Diagnostic ownership](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/integration/diagnostic-ownership.test.mjs)

Counts refer to snippets, which can contain several matches. The [verification record](../index.md#verification) separates local tests from the historical batch results.
