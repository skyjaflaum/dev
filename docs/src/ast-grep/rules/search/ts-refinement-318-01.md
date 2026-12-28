# Repeated inline types

[Rule catalog](../index.md) · [TS-318.01](../../typescript/partial.md#ts-318-01) · [Review data](../review-results.json)

`ts-refinement-318-01` · **Partial AST-Grep** · Opt-in searches · TypeScript / TSX

Find repeated inline object types on sibling properties.

## Review result

**Independent verdict** · Approved with limitations · [Review method](../index.md#independent-review)

- **18-A · Approved with limitations**. Both grammars report each later sibling property with the same direct inline object shape, including repeated shape spelling with different whitespace. Nested generics, separate sibling lists and reordered members stayed clear.
  `ts-refinement-318-01` (6 fresh probes), `ts-refinement-318-01-tsx` (6 fresh probes).
- **18-B · Approved with limitations**. The ordered capture and sibling traversal find repeated direct inline object syntax within one property list at the later properties. Whitespace variation matched, while identical underlying members with different comments or trailing punctuation did not. The latter is consistent with the intended narrow syntax comparison.
  `ts-refinement-318-01` (8 fresh probes), `ts-refinement-318-01-tsx` (8 fresh probes).

**Independent findings**

- The ordered all binds SHAPE through an immediate property type annotation, then follows previous siblings using the same local utility. It reports the current property declaration and can report multiple later siblings in one list.
- A status/payload advisory and a type-alias advisory can report larger ranges in the same input. Their guidance has different ownership from the repeated-property result.
- The local inline-object helper restricts matches to property_signature/type_annotation/object_type. Ordered all binds $SHAPE before follows traverses earlier siblings. A readonly optional prior property and later required property can have identical inline shapes.
- Three identical sibling shapes yielded two non-overlapping later-property diagnostics. Adjacent declarations with equal types yielded none.

**Catalog verdict** · Approved with limitations · [Review method](../index.md#review-method)

The property names may differ and unrelated members may intervene. Changing an inner field breaks structural equality.

Related design guidance · [TS-318](../../typescript/partial.md#ts-318)

**Where judgment is needed**

Identical inline shapes may describe different concepts, and reordered shapes can escape the search.

## Running the check

`npm run ast-grep:partial:search` enables this check at `info` for that run. The YAML defaults to `off`.

> Review repeated sibling inline object types for a shared named type.

The [authored-source filters](../index.md#file-scope) apply under `workers/` and `packages/`.

## Examples

### Matches

````ts
type Pair = { input: { id: string }; count: number; output: { id: string } }
````

The primary snapshot highlights `output: { id: string }`.

### Alternative

````ts
type Ref = { id: string }; type Pair = { input: Ref; output: Ref }
````

### Outside this check

````ts
type Different = { input: { id: string }; output: { id: number } }
````

## Responding to a finding

Extract a named type only if the properties have the same owner and should evolve together.

This check supplies no `rewrite`, `transform` or `fix`.

## Implementation and evidence

**Rule types** · Atomic · Relational · Composite · Utility

Local predicates · [`inline-object`](../utilities.md#ts-refinement-318-01-inline-object)

| Parser and rule | Native test | Snapshot | Matches | Nonmatches |
| --- | --- | --- | ---: | ---: |
| TypeScript · [`ts-refinement-318-01`](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/rules/typescript/search/ts-refinement-318-01.yml) | [Cases](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/tests/typescript/ts-refinement-318-01.yml) | [Ranges](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/tests/__snapshots__/ts-refinement-318-01-snapshot.yml) | 2 | 2 |
| TSX · [`ts-refinement-318-01-tsx`](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/rules/tsx/search/ts-refinement-318-01-tsx.yml) | [Cases](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/tests/tsx/ts-refinement-318-01-tsx.yml) | [Ranges](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/tests/__snapshots__/ts-refinement-318-01-tsx-snapshot.yml) | 2 | 2 |

Integration tests · [Partial](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/integration/partial.test.mjs)

Counts refer to snippets, which can contain several matches. The [verification record](../index.md#verification) separates local tests from the historical batch results.
