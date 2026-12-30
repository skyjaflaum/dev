# Naked type-parameter checks

[Rule catalog](../index.md) · [TS-188.01](../../typescript/strong.md#ts-188-01) · [Review data](../review-results.json)

`ts-refinement-188-01` · **Strong AST-Grep** · Opt-in searches · TypeScript / TSX

Inventory a naked type-parameter conditional on a top-level alias, including directly exported aliases and comment trivia. Verify whether distribution is intentional.

## Limitation review

**Latest verdict** · Approved with limitations · 27 December 2026

| Limitation | Disposition | Follow-up |
| --- | --- | --- |
| Only top-level alias with naked unbounded parameter and direct conditional operand. Parenthesized operand, constraints/defaults, multiple parameters, nested checks and namespaces may be excluded. | Document | Document that the checked operand must be a direct, bare use of the single alias parameter. Keep top-level, namespace-local, grouped and tuple-wrapped fixtures separate. |
| Distribution can be intentional. Tuple wrapping changes results for mixed unions, boolean and never. | Type-aware tooling | Compile mixed union, boolean, never and singleton examples to establish intended distribution before suggesting tuple wrapping. |

The structured review records fixtures, diagnostic ranges and the decisions from both review passes. [Review evidence](../review-results.json)

## Repair verification

**Repair review verdict** · Approved with limitations

Both parsers reported a commented, directly exported top-level conditional alias and excluded namespace-local, constrained and tuple-wrapped controls. Whether the type should distribute remains a compiler and design question.

6 original reproducer checks passed. 8 fresh Sol probes. [TypeScript cases](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/tests/typescript/ts-refinement-188-01.yml) · [Tsx cases](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/tests/tsx/ts-refinement-188-01-tsx.yml)

## Original independent review

**Independent verdict** · Changes required · [Review method](../index.md#independent-review)

- **05-A · Changes required**. The repeated parameter binding correctly identifies the direct outer conditional and excludes defaults, constraints and enclosed conditional expressions. The same unrestricted type_alias_declaration pattern reports locally declared aliases in namespace and function bodies, despite the design exclusion for nested aliases.
  `ts-refinement-188-01` (10 fresh probes), `ts-refinement-188-01-tsx` (10 fresh probes).
- **05-B · Changes required**. Both parsers return whole-alias diagnostics with correct binding and report ranges, but the scope in the design says to exclude nested aliases and commented spans. The pattern includes an alias inside a namespace and accepts inline comments within its reported span. These also need adjudication if the exclusions were intended solely for a future rewrite.
  `ts-refinement-188-01` (7 fresh probes), `ts-refinement-188-01-tsx` (8 fresh probes).

**Adjudication · ADJ-03**. The full alias pattern binds the correct parameter and rejects a conditional inside an object type, but it has no top-level declaration guard. Namespace and function-local aliases match in both grammars despite the original nested-alias exclusion.

**Independent findings**

- The namespace alias reported bytes 21–61 in both variants. The function-local alias reported bytes 15–55. The inventory wording describes an outer conditional within its own alias and leaves the lexical nesting boundary unstated.
- The comment-bearing top-level alias also reported its full 0–46 span. The original design names a comment exclusion alongside the proposed replacement. Clarify whether that exclusion should apply to inventory as well as edits.
- The compiler accepts nested and commented aliases. The type assertions verified differences between distributive and tuple-wrapped forms for a mixed union, boolean and never, with identical results for the single-member control.

**Catalog verdict** · Approved with limitations · [Review method](../index.md#review-method)

The checked operand must repeat the declared parameter. Constraints, defaults, extra parameters, nested conditional expressions and tuple wrapping change the match.

Related design guidance · [TS-188](../../typescript/partial.md#ts-188)

**Where judgment is needed**

Distribution can be intentional. Wrapping both operands in tuples changes the result for some unions and for `never`.

## Running the check

`npm run ast-grep:search` enables this check at `info` for that run. The YAML defaults to `off`.

> Review whether this conditional type should distribute over union members.

The [authored-source filters](../index.md#file-scope) apply under `workers/` and `packages/`.

## Examples

### Matches

````ts
type IsText<T> = T extends string ? true : false
````

### Alternative

````ts
type IsText<T> = [T] extends [string] ? true : false
````

### Outside this check

````ts
type Has<X, Y> = X extends Y ? X : never
````


### Direct operand boundary

Only the bare top-level parameter directly on the conditional's left side is in this finding's shape. Parentheses, tuple wrapping, and namespace nesting are quiet:

```ts
type IsText<T> = T extends string ? true : false; // reports
type Grouped<T> = (T) extends string ? true : false; // quiet
type Wrapped<T> = [T] extends [string] ? true : false; // quiet
namespace Local { type IsText<T> = T extends string ? true : false; } // quiet
```

The compiler-level semantic difference is documented in [conditional distribution](../references/compiler-and-types.md#conditional-distribution-ts-18801).

## Compiler evidence

The compiler comparison records the result difference between naked and tuple-wrapped operands: [conditional distribution](../references/compiler-and-types.md#conditional-distribution-ts-18801).

## Responding to a finding

Write type tests for a mixed union, `boolean` and `never`. Wrap the operands only when the whole union must pass one test.

**Automatic edit decision** · No CLI rewrite, YAML `fix`, or transform. Changing distributive behavior changes whole-union semantics and is only appropriate when an author explicitly requests that contract; otherwise retain the current form. Manual review only. See [#40 · Automatic source changes](https://github.com/skyjaflaum/dev/issues/40).

## Implementation and evidence

**Rule types** · Atomic

| Parser and rule | Native test | Snapshot | Matches | Nonmatches |
| --- | --- | --- | ---: | ---: |
| TypeScript · [`ts-refinement-188-01`](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/rules/typescript/search/ts-refinement-188-01.yml) | [Cases](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/tests/typescript/ts-refinement-188-01.yml) | [Ranges](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/tests/__snapshots__/ts-refinement-188-01-snapshot.yml) | 4 | 12 |
| TSX · [`ts-refinement-188-01-tsx`](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/rules/tsx/search/ts-refinement-188-01-tsx.yml) | [Cases](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/tests/tsx/ts-refinement-188-01-tsx.yml) | [Ranges](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/tests/__snapshots__/ts-refinement-188-01-tsx-snapshot.yml) | 4 | 12 |

Integration tests · [Scans](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/integration/scans.test.mjs)

Counts refer to snippets, which can contain several matches. The [verification record](../index.md#verification) separates local tests from the historical batch results.
