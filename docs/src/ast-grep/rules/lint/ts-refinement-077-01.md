# Explicit outer nullable alias

[Rule catalog](../index.md) · [TS-077.01](../../typescript/strong.md#ts-077-01) · [Review data](../review-results.json)

`ts-refinement-077-01` · **Strong AST-Grep** · Advisory lint · TypeScript / TSX

Follow an alias value through immediate union members and parentheses. Report the alias if a branch spells `null` or `undefined`.

## Review result

**Independent verdict** · Approved with limitations · [Review method](../index.md#independent-review)

- **01-A · Approved with limitations**. Both grammars followed exactly the alias value and direct union or grouping operands, reporting one warning for the alias. The matcher cannot infer whether absence is unwanted in the domain contract, so the warning is appropriate only with the named-present-value policy.
  `ts-refinement-077-01` (7 fresh probes), `ts-refinement-077-01-tsx` (8 fresh probes).
- **01-B · Approved with limitations**. The outer alias value is selected directly. Recursive checks descend one child level at a time only under union_type and parenthesized_type and accept the exact literal_type spellings. The diagnostic covers the alias declaration and keeps all nested tuple, callable, mapped, conditional and generic cases outside scope. Whether a valid explicit-absence contract should move to its callers depends on project policy.
  `ts-refinement-077-01` (8 fresh probes), `ts-refinement-077-01-tsx` (9 fresh probes).

**Independent findings**

- A lone leading bar and transparent grouping work in both parsers. The distinct absorbing-union hint can independently report unknown in a nullable alias without duplicating the same range.
- The local recursive helper precisely bounds the grammar. Its current single consumer gives no reason to promote it to a shared helper.

**Catalog verdict** · Approved · [Review method](../index.md#review-method)

Each recursive step crosses one wrapper. A nullable property, generic argument, function result or intersection operand does not make the outer alias nullable.

Related design guidance · [TS-077](../../typescript/partial.md#ts-077)

**Where judgment is needed**

A domain may intentionally model absence as part of its public contract. Indirectly nullable aliases require type information.

## Running the check

`npm run ast-grep:lint` runs this advisory at `warning`. Findings do not block a pull request.

> Move the explicit null or undefined branch to the use site if this alias names a present value.

The [authored-source filters](../index.md#file-scope) apply under `workers/` and `packages/`.

## Examples

### Matches

````ts
type Position = number | null | undefined
````

### Alternative

````ts
type Position = number
````

### Outside this check

````ts
type Member = { offset: number | null }
````

## Responding to a finding

If the name means a present value, put absence on the lookup or boundary that can fail. Review consumers before changing exported aliases.

This check supplies no `rewrite`, `transform` or `fix`.

## Implementation and evidence

**Rule types** · Atomic · Relational · Composite · Utility

Local predicates · [`explicit-nullish-type`](../utilities.md#ts-refinement-077-01-explicit-nullish-type)

| Parser and rule | Native test | Snapshot | Matches | Nonmatches |
| --- | --- | --- | ---: | ---: |
| TypeScript · [`ts-refinement-077-01`](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/rules/typescript/lint/ts-refinement-077-01.yml) | [Cases](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/tests/typescript/ts-refinement-077-01.yml) | [Ranges](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/tests/__snapshots__/ts-refinement-077-01-snapshot.yml) | 5 | 7 |
| TSX · [`ts-refinement-077-01-tsx`](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/rules/tsx/lint/ts-refinement-077-01-tsx.yml) | [Cases](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/tests/tsx/ts-refinement-077-01-tsx.yml) | [Ranges](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/tests/__snapshots__/ts-refinement-077-01-tsx-snapshot.yml) | 5 | 7 |

Integration tests · [Scans](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/integration/scans.test.mjs)

Counts refer to snippets, which can contain several matches. The [verification record](../index.md#verification) separates local tests from the historical batch results.
