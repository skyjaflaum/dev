# Repeated literal domains

[Rule catalog](../index.md) · [TS-397.01](../../typescript/partial.md#ts-397-01) · [Review data](../review-results.json)

`ts-refinement-397-01` · **Partial AST-Grep** · Opt-in searches · TypeScript / TSX

Inventory a local direct literal union and its same-name sibling const-asserted object. Grouped literal arms and grouped object operands preserve the relationship.

## Limitation review

**Latest verdict** · Approved with limitations · 27 December 2026

| Limitation | Disposition | Follow-up |
| --- | --- | --- |
| Only direct literal union and same-name sibling const-asserted object. Grouped root, nonliteral/singleton union, separate scopes or export wrappers are excluded. | Document | Keep grouped roots, grouped arms, grouped object operands and distinct lexical owners as separate fixtures. |
| Name correlation does not compare object values to union or ensure completeness. Spreads, methods and unrelated values may qualify. | Type-aware tooling | Compare indexed value union membership in both directions and execute collision cases before concluding that the two definitions cover the same values. |

The structured review records fixtures, diagnostic ranges and the decisions from both review passes. [Review evidence](../review-results.json)

## Repair verification

**Repair review verdict** · Approved with limitations

Both parsers reported a direct literal union with a same-name sibling const-asserted object through transparent literal-arm and operand grouping. Singleton and mixed unions, a grouped root, and a separate lexical scope stayed quiet. Domain completeness is outside the name check.

14 original reproducer checks passed. 10 fresh Sol probes. [TypeScript cases](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/tests/typescript/ts-refinement-397-01.yml) · [Tsx cases](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/tests/tsx/ts-refinement-397-01-tsx.yml)

## Original independent review

**Independent verdict** · Changes required · [Review method](../index.md#independent-review)

- **19-A · Changes required**. The standard pair works in both sibling directions and highlights the whole alias. Grouping a literal union arm or grouping the object operand of as const suppresses the diagnostic even though the same directly written domain and companion are present.
  `ts-refinement-397-01` (13 fresh probes), `ts-refinement-397-01-tsx` (13 fresh probes).
- **19-B · Approved with limitations**. The alias name and direct union value fields constrain the anchor. The shared literal-union utility recursively checks arms and filters leading-pipe singleton nodes. The local companion pattern and both sibling directions require the same syntactic name and an as-const object initializer. The search identifies coexisting shapes whose domains may differ.
  `ts-refinement-397-01` (12 fresh probes), `ts-refinement-397-01-tsx` (12 fresh probes).

**Adjudication · ADJ-12**. Both configured parsers miss a grouped literal arm even though the alias value remains a direct union_type node. Both also miss a grouped object literal operand of as const. These preserve the written domain and companion called for in the design. Inline export wrappers and grouping the whole alias value fall outside the original direct AST sibling and value-field shape.

**Independent findings**

- The literal-union utility walks nested union nodes but rejects parenthesized_type arms. Both parsers reject mixed arms and leading-pipe singletons. The old design caveat about alias or object-type arms is stale.
- Inline export wraps each declaration in a separate export_statement, so the declaration nodes are no longer siblings. A separate export list preserves the sibling shape and both parsers report the alias.
- The companion pattern expects an object literal directly under the const assertion and the assertion directly as initializer. The search compares declaration names without checking object values or which domain is authoritative.

**Catalog verdict** · Approved with limitations · [Review method](../index.md#review-method)

Either declaration can appear first. A single leading-bar operand is insufficient.

Related design guidance · [TS-397](../../typescript/partial.md#ts-397)

**Where judgment is needed**

The name match does not compare every object value with the union members.

## Running the check

`npm run ast-grep:partial:search` enables this check at `info` for that run. The YAML defaults to `off`.

> Review same-name type and object declarations that enumerate finite values.

The [authored-source filters](../index.md#file-scope) apply under `workers/` and `packages/`.

## Same lexical owner boundary

`type Phase = 0 | 1; const Phase = { a: 0 } as const;` is a same-owner positive in both parsers. A `Phase` alias inside one function and a `Phase` const inside another function are separate-owner controls and stay quiet. This establishes only the check's lexical co-location shape; it does not prove that the object values cover the union.

## Examples

### Matches

````ts
type Phase = 0 | 1;
const Phase = { a: 0 } as const;
````

The primary snapshot highlights `type Phase = 0 | 1;`.

### Alternative

````ts
const Foo = { a: 'a', b: 'b' } as const; type Foo = (typeof Foo)[keyof typeof Foo]
````

### Outside this check

````ts
function f() { type Phase = 0 | 1; }
function g() { const Phase = { a: 0 } as const; }
````

## Responding to a finding

Compare the actual domains. When one is authoritative, derive the other and test completeness.

This check supplies no `rewrite`, `transform` or `fix`.

## Implementation and evidence

**Rule types** · Atomic · Relational · Composite · Utility

Shared predicates · [`literal-union`](../utilities.md#literal-union) · [`singleton-union`](../utilities.md#singleton-union)

Local predicates · `companion` · `const-object-assertion` · `object-operand`

| Parser and rule | Native test | Snapshot | Matches | Nonmatches |
| --- | --- | --- | ---: | ---: |
| TypeScript · [`ts-refinement-397-01`](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/rules/typescript/search/ts-refinement-397-01.yml) | [Cases](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/tests/typescript/ts-refinement-397-01.yml) | [Ranges](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/tests/__snapshots__/ts-refinement-397-01-snapshot.yml) | 6 | 7 |
| TSX · [`ts-refinement-397-01-tsx`](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/rules/tsx/search/ts-refinement-397-01-tsx.yml) | [Cases](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/tests/tsx/ts-refinement-397-01-tsx.yml) | [Ranges](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/tests/__snapshots__/ts-refinement-397-01-tsx-snapshot.yml) | 6 | 7 |

Integration tests · [Partial](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/integration/partial.test.mjs)

Counts refer to snippets, which can contain several matches. The [verification record](../index.md#verification) separates local tests from the historical batch results.
