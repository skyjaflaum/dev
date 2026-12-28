# Narrowed alias followed by property read

[Rule catalog](../index.md) · [TS-034.01](../../typescript/partial.md#ts-034-01) · [Review data](../review-results.json)

`ts-refinement-034-01` · **Partial AST-Grep** · Opt-in searches · TypeScript / TSX

Review a property read after the qualifying alias guard. Skip comment siblings and trivia in the declaration initializer while preserving statement and callable boundaries.

## Limitation review

**Latest verdict** · Approved with limitations · 27 December 2026

| Limitation | Disposition | Follow-up |
| --- | --- | --- |
| Only a preceding lexical declaration separated by trivia qualifies. Receiver and field repeat, and nested callable returns are excluded. | Document | Document the preceding same-block const or let alias of the same receiver and member, the loose non-null guard and direct return in its consequence. Keep standalone comment, intervening statement and nested callable fixtures. |
| Repeated property reads can observe getters or intervening mutation. A syntactic finding does not prove stable identity. | SKILL | In the SKILL, count reads and inspect the descriptor, Proxy possibility and aliases. Re-run the original and proposed version with a counting getter and a callback or write between the guard and return. Compare both the returned value and the ordered read and write trace. |

The structured review records fixtures, diagnostic ranges and the decisions from both review passes. [Review evidence](../review-results.json)

## Repair verification

**Repair review verdict** · Approved with limitations

Standalone comments between the preceding lexical declaration and the if, and inline initializer comments, preserve the finding. An intervening statement or nested callable breaks the direct sequence.

6 original reproducer checks passed. 6 fresh Sol probes. [TypeScript cases](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/tests/typescript/ts-refinement-034-01.yml) · [Tsx cases](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/tests/tsx/ts-refinement-034-01-tsx.yml)

## Original independent review

**Independent verdict** · Changes required · [Review method](../index.md#independent-review)

- **15-A · Changes required**. The ordered guard, alias and consequence predicates detect the expected basic pattern. Two normal comment placements suppress otherwise identical findings in both parsers, although the const remains the immediately preceding executable statement.
  `ts-refinement-034-01` (12 fresh probes), `ts-refinement-034-01-tsx` (12 fresh probes).
- **15-B · Changes required**. The ordered alias capture, consequence-field boundary and nested-function stop produced the intended if span. A line or block comment before the if causes follows: neighbor to stop at the comment, so a declaration that remains the immediately preceding executable statement is missed in both grammars.
  `ts-refinement-034-01` (11 fresh probes), `ts-refinement-034-01-tsx` (11 fresh probes).

**Adjudication · ADJ-09**. Both parsers miss the intended alias and guard when only a line or block comment separates them. They also miss the same declaration when a block comment follows its initializer assignment operator.

**Independent findings**

- Executable-statement adjacency, the return in the consequence, and the exclusion of nested callable bodies otherwise behave as described in the controls. A return in a direct consequence still reports an if that also has an else.
- A comment sibling breaks the immediate-neighbor relation. The comment immediately before the initializer changes the declaration pattern match despite preserving the initializer and binding.

**Catalog verdict** · Approved with limitations · [Review method](../index.md#review-method)

The receiver and field must repeat the binding expression. A return inside a nested function is excluded.

Related design guidance · [TS-034](../../typescript/partial.md#ts-034)

**Where judgment is needed**

Repeated reads can call a getter or see a change made between the reads.

## Running the check

`npm run ast-grep:partial:search` enables this check at `info` for that run. The YAML defaults to `off`.

> Review a narrowed alias followed by a repeated property read.

The [authored-source filters](../index.md#file-scope) apply under `workers/` and `packages/`.

## Examples

### Matches

````ts
function f() { const a = s.job; if (a != null) { work(); if (a.ok) return s.job; } }
````

The primary snapshot highlights `if (a != null) { work(); if (a.ok) return s.job; }`.

### Alternative

````ts
function f() { const a = s.job; if (a != null) { return a } }
````

### Outside this check

````ts
function f() { const a = s.job; if (a != null) { function bad() { return s.job; } } }
````

## Responding to a finding

If a stable snapshot is required, use the narrowed alias consistently.

This check supplies no `rewrite`, `transform` or `fix`.

## Implementation and evidence

**Rule types** · Atomic · Relational · Composite

Local predicates · `initializer-before`

| Parser and rule | Native test | Snapshot | Matches | Nonmatches |
| --- | --- | --- | ---: | ---: |
| TypeScript · [`ts-refinement-034-01`](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/rules/typescript/search/ts-refinement-034-01.yml) | [Cases](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/tests/typescript/ts-refinement-034-01.yml) | [Ranges](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/tests/__snapshots__/ts-refinement-034-01-snapshot.yml) | 7 | 7 |
| TSX · [`ts-refinement-034-01-tsx`](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/rules/tsx/search/ts-refinement-034-01-tsx.yml) | [Cases](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/tests/tsx/ts-refinement-034-01-tsx.yml) | [Ranges](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/tests/__snapshots__/ts-refinement-034-01-tsx-snapshot.yml) | 7 | 7 |

Integration tests · [Partial](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/integration/partial.test.mjs)

Counts refer to snippets, which can contain several matches. The [verification record](../index.md#verification) separates local tests from the historical batch results.
