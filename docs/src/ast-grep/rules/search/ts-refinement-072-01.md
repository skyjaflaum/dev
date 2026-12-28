# Typed JSDoc parameter tags

[Rule catalog](../index.md) · [TS-072.01](../../typescript/partial.md#ts-072-01) · [Review data](../review-results.json)

`ts-refinement-072-01` · **Partial AST-Grep** · Opt-in searches · TypeScript / TSX

Review a conventional braced parameter tag beside an immediately following typed bodyful function or generator. Check tag-to-parameter correspondence separately.

## Limitation review

**Latest verdict** · Approved with limitations · 27 December 2026

| Limitation | Disposition | Follow-up |
| --- | --- | --- |
| Conventional braced adjacent tags and typed bodyful functions are a lexical clue. Tags need not correspond to actual parameters or explain them. | SKILL | List compiler-parsed names and declared formals, including optional or destructured parameters, and check what each description claims against the actual use. |
| Intervening declarations, untyped and signature-only forms and unconventional JSDoc syntax fall outside this search. | Document | Place the supported adjacent typed function or generator beside an intervening declaration and a signature-only control. |

The structured review records fixtures, diagnostic ranges and the decisions from both review passes. [Review evidence](../review-results.json)

## Repair verification

**Repair review verdict** · Approved with limitations

Reports conventional braced parameter tags beside adjacent implemented typed functions and generators, including tags TypeScript recognizes in fenced examples. A reviewer compares tag names with actual formals.

6 original reproducer checks passed. 12 fresh Sol probes. [TypeScript cases](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/tests/typescript/ts-refinement-072-01.yml) · [Tsx cases](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/tests/tsx/ts-refinement-072-01-tsx.yml)

## Original independent review

**Independent verdict** · Changes required · [Review method](../index.md#independent-review)

- **16-A · Changes required**. The rule correctly anchors an adjacent JSDoc-looking comment to an implemented typed function. It also matches inline code spelling a braced @param within a comment without any actual parameter tag. Both parsers reproduce this beyond the intended manual signature comparison.
  `ts-refinement-072-01` (7 fresh probes), `ts-refinement-072-01-tsx` (7 fresh probes).
- **16-B · Changes required**. A backticked code example containing @param text is reported even though TypeScript parses zero JSDoc tags. The original JSDoc-tag contract and message make this false positive actionable. Plain and exported declarations with real tags passed, and a real generator tag was missed.
  `ts-refinement-072-01` (5 fresh probes), `ts-refinement-072-01-tsx` (6 fresh probes).

**Adjudication · ADJ-10**. Both grammars report JSDoc comments containing braced @param text in inline code and embedded in prose even when the TypeScript parser emits zero tag nodes. The structural search describes genuine parameter tags.

**Independent findings**

- The regex searches the full comment for an unanchored substring. The real multiline tag and the lookalikes are all reported, but TypeScript parses only the real control as an attached param tag.
- The declaration predicate checks for any typed required or optional parameter of an ordinary bodyful function or an export wrapping one. The tag can name an untyped parameter. Manual name and type comparison is part of the design.
- Generators use a distinct declaration kind and are skipped even with a real parsed typed tag. Signature-only, untyped and nonadjacent declarations are outside the current candidate shape.

**Catalog verdict** · Approved with limitations · [Review method](../index.md#review-method)

The rule recognizes adjacency. An unrelated intervening declaration breaks the link.

Related design guidance · [TS-072](../../typescript/partial.md#ts-072)

**Where judgment is needed**

It cannot verify that the tag describes the same parameter or understand full JSDoc syntax.

## Running the check

`npm run ast-grep:partial:search` enables this check at `info` for that run. The YAML defaults to `off`.

> Review typed JSDoc parameter tags alongside typed parameters.

The [authored-source filters](../index.md#file-scope) apply under `workers/` and `packages/`.

## Examples

### Matches

````ts
/** @param {number} limit Maximum entries. */ export function list(limit: number) {}
````

The primary snapshot highlights `/** @param {number} limit Maximum entries. */`.

### Alternative

````ts
/** @param limit Maximum entries. */ function list(limit: number) {}
````

### Outside this check

````ts
/** @param {number} limit Maximum entries. */ function list(limit) {}
````

## Responding to a finding

Keep the purpose, units and constraints in the comment. Let the parameter annotation carry the type.

This check supplies no `rewrite`, `transform` or `fix`.

## Implementation and evidence

**Rule types** · Atomic · Relational · Composite · Utility

Local predicates · `declaration`

| Parser and rule | Native test | Snapshot | Matches | Nonmatches |
| --- | --- | --- | ---: | ---: |
| TypeScript · [`ts-refinement-072-01`](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/rules/typescript/search/ts-refinement-072-01.yml) | [Cases](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/tests/typescript/ts-refinement-072-01.yml) | [Ranges](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/tests/__snapshots__/ts-refinement-072-01-snapshot.yml) | 4 | 5 |
| TSX · [`ts-refinement-072-01-tsx`](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/rules/tsx/search/ts-refinement-072-01-tsx.yml) | [Cases](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/tests/tsx/ts-refinement-072-01-tsx.yml) | [Ranges](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/tests/__snapshots__/ts-refinement-072-01-tsx-snapshot.yml) | 4 | 5 |

Integration tests · [Partial](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/integration/partial.test.mjs)

Counts refer to snippets, which can contain several matches. The [verification record](../index.md#verification) separates local tests from the historical batch results.
