# Untyped empty local initializers

[Rule catalog](../index.md) · [TS-043.01](../../typescript/partial.md#ts-043-01) · [Review data](../review-results.json)

`ts-refinement-043-01` · **Partial AST-Grep** · Opt-in searches · TypeScript / TSX

Inventory unannotated local identifiers initialized with an empty array or mutable bindings initialized to `null` or `undefined`.

## Review result

**Independent verdict** · Approved with limitations · [Review method](../index.md#independent-review)

- **16-A · Approved with limitations**. The configured search recognizes bare initializer shapes in callable-local identifier declarations. Both parsers distinguish static-block declarations from a callable inside that block. Parenthesized initializers reveal the direct-value boundary, and TypeScript inference still requires manual review.
  `ts-refinement-043-01` (7 fresh probes), `ts-refinement-043-01-tsx` (7 fresh probes).
- **16-B · Approved with limitations**. Both parsers identify the intended bare initializer on an unannotated local identifier and report the declarator. Static block and explicit annotation exclusions held. The mutable nullish branch deliberately treats the written name undefined as a syntactic cue, including when a parameter shadows it.
  `ts-refinement-043-01` (5 fresh probes), `ts-refinement-043-01-tsx` (6 fresh probes).

**Independent findings**

- Direct name, type and value fields exclude binding patterns and explicit type annotations. The shared empty-array utility allows brackets and comments while excluding elisions, spreads and members. The class_static_block stop and callable utility preserve nested real callables.
- Exact declarator anchors and activation behaved the same in TypeScript and TSX.
- Direct name, type and value fields prevent a destructured binding or annotation elsewhere from leaking into the anchor. A class static block stops ancestor search until its own nested callable is present.
- The empty-array utility ignores bracket tokens and comments while rejecting elisions. The overlap with the mapping-loop check intentionally labels distinct nodes.

**Catalog verdict** · Approved with limitations · [Review method](../index.md#review-method)

A module-level empty array and an explicitly typed array are excluded.

Related design guidance · [TS-043](../../typescript/partial.md#ts-043)

**What changed**

F07 and F10. Empty arrays can contain comments. Elements and sparse slots disqualify them. A class static block ends the enclosing function scope, and a nested function starts its own.

**Where judgment is needed**

Later writes, use sites and compiler options determine how the type evolves.

## Running the check

`npm run ast-grep:partial:search` enables this check at `info` for that run. The YAML defaults to `off`.

> Review an untyped empty local initializer.

The [authored-source filters](../index.md#file-scope) apply under `workers/` and `packages/`.

## Examples

### Matches

````ts
function f() { const jobs = []; jobs.push(readJob()) }
````

The primary snapshot highlights `jobs = []`.

### Alternative

````ts
function f() { const values: Job[] = [] }
````

### Outside this check

````ts
const values = []
````

## Responding to a finding

Inspect the first writes and reads. Add an element or union annotation when the intended contract is unclear.

This check supplies no `rewrite`, `transform` or `fix`.

## Implementation and evidence

**Rule types** · Atomic · Relational · Composite · Utility

Shared predicates · [`callable-boundary`](../utilities.md#callable-boundary) · [`empty-array`](../utilities.md#empty-array)

| Parser and rule | Native test | Snapshot | Matches | Nonmatches |
| --- | --- | --- | ---: | ---: |
| TypeScript · [`ts-refinement-043-01`](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/rules/typescript/search/ts-refinement-043-01.yml) | [Cases](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/tests/typescript/ts-refinement-043-01.yml) | [Ranges](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/tests/__snapshots__/ts-refinement-043-01-snapshot.yml) | 6 | 10 |
| TSX · [`ts-refinement-043-01-tsx`](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/rules/tsx/search/ts-refinement-043-01-tsx.yml) | [Cases](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/tests/tsx/ts-refinement-043-01-tsx.yml) | [Ranges](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/tests/__snapshots__/ts-refinement-043-01-tsx-snapshot.yml) | 6 | 10 |

Integration tests · [Partial](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/integration/partial.test.mjs)

Counts refer to snippets, which can contain several matches. The [verification record](../index.md#verification) separates local tests from the historical batch results.
