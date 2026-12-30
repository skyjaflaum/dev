# Documented non-mutation

[Rule catalog](../index.md) · [TS-072.02](../../typescript/partial.md#ts-072-02) · [Review data](../review-results.json)

`ts-refinement-072-02` · **Partial AST-Grep** · Opt-in searches · TypeScript / TSX

Review conventional non-mutation phrases alongside directly written mutable array types. Recognize wrapped documentation lines, complete words, and grouped annotations.

## Limitation review

**Latest verdict** · Approved with limitations · 27 December 2026

| Limitation | Disposition | Follow-up |
| --- | --- | --- |
| Supported non-mutation phrases are lexical. Other phrasings are missed and typographic quoted negations can trigger. | SKILL | Read the whole clause and identify the parameter it describes. Inspect direct writes, mutation through helpers and aliases, and whether the quoted phrase is an example or a promise. |
| Shallow readonly array cannot prevent nested or alias mutation. | Type-aware tooling | Try the three writes in the owning project, across real aliases and element types, and verify whether the consumers need shared mutable data or a deeper constraint. |
| Search targets direct written mutable array types. Readonly and indirect aliases are excluded. | Document | Give grouped and ungrouped mutable positives and readonly T[], `ReadonlyArray<T>` and mutable-alias exclusions. |

The structured review records fixtures, diagnostic ranges and the decisions from both review passes. [Review evidence](../review-results.json)

The shallow-readonly follow-up is checked with a pinned synthetic compiler fixture covering index reassignment, `push`, element-property mutation, and passing a mutable caller array: [`compiler.test.mjs`](https://github.com/skyjaflaum/dev/blob/main/.github/config/type-refinement/tests/compiler.test.mjs).

## Repair verification

**Repair review verdict** · Approved with limitations

An adjacent conventional phrase and direct written mutable array produce a search clue. Phrase and quotation handling are lexical. Typographic curly quotes do not shield the phrase, and array mutation remains a manual review.

12 original reproducer checks passed. 12 fresh Sol probes. [TypeScript cases](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/tests/typescript/ts-refinement-072-02.yml) · [Tsx cases](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/tests/tsx/ts-refinement-072-02-tsx.yml)

## Original independent review

**Independent verdict** · Changes required · [Review method](../index.md#independent-review)

- **16-A · Changes required**. Both parsers recognize the intended direct-array candidates but miss an explicitly supported phrase when it wraps across an ordinary JSDoc continuation. Both also match a phrase prefix within a longer word. The description should identify the exact syntactic and lexical coverage.
  `ts-refinement-072-02` (8 fresh probes), `ts-refinement-072-02-tsx` (8 fresh probes).
- **16-B · Changes required**. An otherwise identical mutable array parameter is missed solely because its written T[] syntax is grouped in parentheses. Both parsers agree. A generator with a matching comment and direct mutable array is also beyond the current declaration predicate despite the broad function wording.
  `ts-refinement-072-02` (8 fresh probes), `ts-refinement-072-02-tsx` (9 fresh probes).

**Adjudication · ADJ-10**. Both grammars miss a supported non-mutation phrase when wrapped by ordinary JSDoc line decoration, match phrase fragments inside longer words, and miss a directly written mutable Array type when grouped.

**Independent findings**

- The case-insensitive regex searches for does not mutate, never mutates or without mutating as unbounded, contiguous substrings. The quoted status and longer-word matches do not establish a promise. Other read-only phrasings are outside the current inventory.
- The predicate requires the immediate child of type_annotation to be an array_type or an unqualified Array generic. The CST confirms that grouping places parenthesized_type between them. Readonly array controls stay silent.
- Only ordinary bodyful declarations and their exports match today. One comment with a genuine typed tag and a supported phrase correctly produced both independent search clues. Partial lint separately produced the 312-01 array-parameter hint.

**Catalog verdict** · Approved with limitations · [Review method](../index.md#review-method)

Already readonly parameter forms stay outside the check.

Related design guidance · [TS-072](../../typescript/partial.md#ts-072)

**Where judgment is needed**

A shallow readonly array cannot protect nested data or prevent mutation through aliases.

## Running the check

`npm run ast-grep:partial:search` enables this check at `info` for that run. The YAML defaults to `off`.

> Review non-mutation documentation against array parameter mutability.

The [authored-source filters](../index.md#file-scope) apply under `workers/` and `packages/`.

## Examples

### Matches

````ts
/** Does not mutate records. */ function summarize(records: RecordRow[]) {}
````

The primary snapshot highlights `/** Does not mutate records. */`.

Grouped direct mutable `RecordRow[]` and ungrouped direct mutable arrays are in scope. `readonly RecordRow[]`, `ReadonlyArray<RecordRow>`, and a mutable alias such as `type Rows = RecordRow[]` stay outside this written-syntax check; silence does not establish immutability.

### Alternative

````ts
/** Does not mutate records. */ function summarize(records: readonly RecordRow[]) {}
````

### Outside this check

````ts
/** Does not mutate records. */ function summarize(records: ReadonlyArray<RecordRow>) {}
````

## Responding to a finding

Check actual writes and callees before making the array type readonly.

This check supplies no `rewrite`, `transform` or `fix`.

## Implementation and evidence

**Rule types** · Atomic · Relational · Composite · Utility

Local predicates · `declaration` · `mutable-array`

| Parser and rule | Native test | Snapshot | Matches | Nonmatches |
| --- | --- | --- | ---: | ---: |
| TypeScript · [`ts-refinement-072-02`](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/rules/typescript/search/ts-refinement-072-02.yml) | [Cases](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/tests/typescript/ts-refinement-072-02.yml) | [Ranges](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/tests/__snapshots__/ts-refinement-072-02-snapshot.yml) | 11 | 12 |
| TSX · [`ts-refinement-072-02-tsx`](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/rules/tsx/search/ts-refinement-072-02-tsx.yml) | [Cases](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/tests/tsx/ts-refinement-072-02-tsx.yml) | [Ranges](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/tests/__snapshots__/ts-refinement-072-02-tsx-snapshot.yml) | 11 | 12 |

Integration tests · [Partial](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/integration/partial.test.mjs)

Counts refer to snippets, which can contain several matches. The [verification record](../index.md#verification) separates local tests from the historical batch results.
