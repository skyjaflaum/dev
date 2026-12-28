# Unconstrained string index signatures

[Rule catalog](../index.md) · [TS-326.01](../../typescript/partial.md#ts-326-01) · [Review data](../review-results.json)

`ts-refinement-326-01` · **Partial AST-Grep** · Opt-in searches · TypeScript / TSX

Find an index signature with a literal predefined `string` key.

## Review result

**Independent verdict** · Approved with limitations · [Review method](../index.md#independent-review)

- **18-A · Approved**. The intended literal predefined string inventory, including readonly, was reproduced in both grammars. Aliases, patterns, mapped clauses, grouped keys, union keys and number keys stayed out of its range.
  `ts-refinement-326-01` (8 fresh probes), `ts-refinement-326-01-tsx` (8 fresh probes).
- **18-B · Approved with limitations**. The exact predefined string key field contract held in both parsers, including readonly signatures. The published negative example passes parser-level replay but TypeScript rejects it with TS1337. This is a documentation example error and a narrow native test suite, with no matcher discrepancy on valid code.
  `ts-refinement-326-01` (11 fresh probes), `ts-refinement-326-01-tsx` (11 fresh probes).

**Adjudication · ADJ-11**. The exact predefined string index-key matcher behaved as designed. The published near miss also produced zero hits, but both compiler inputs failed with TS1337. The verified replacement is a documentation correction. The existing native suite has the same invalid negative and should gain valid boundary coverage separately.

**Independent findings**

- The immediate index_type field uses shared simple-index-key, with the parser-specific projected utility in TSX. The anchored string regex applies to the key, independent of the value type. A readonly string signature matched the signature through the value type; aliases, mapped clauses, template keys, and a number key with string value did not.
- The mixed-key fixture has distinct spans. TS-326.01 reported the string signature in Partial search and TS-330 reported the number signature in lint.
- The compiler-valid replacement is interface Numeric { [index: number]: string }. It returned zero TS-326.01 hits for both parser variants.

**Catalog verdict** · Approved with limitations · [Review method](../index.md#review-method)

This reuses the same key predicate as TS-330. The consumer supplies the field and requested key spelling.

Related design guidance · [TS-326](../../typescript/partial.md#ts-326)

**Where judgment is needed**

Open dictionaries can legitimately accept arbitrary strings. Aliases can hide the same behavior.

## Running the check

`npm run ast-grep:partial:search` enables this check at `info` for that run. The YAML defaults to `off`.

> Inventory open string index signatures for key-space review.

The [authored-source filters](../index.md#file-scope) apply under `workers/` and `packages/`.

## Examples

### Matches

````ts
interface Open { [key: string]: string }
````

The primary snapshot highlights `[key: string]: string`.

### Alternative

````ts
type Fixed = Record<'a' | 'b', string>
````

### Outside this check

````ts
interface Numeric { [index: number]: string }
````

## Responding to a finding

If the key space is finite, name the allowed keys and check the mapping against them.

This check supplies no `rewrite`, `transform` or `fix`.

## Implementation and evidence

**Rule types** · Atomic · Relational · Composite · Utility

Shared predicates · [`simple-index-key`](../utilities.md#simple-index-key)

| Parser and rule | Native test | Snapshot | Matches | Nonmatches |
| --- | --- | --- | ---: | ---: |
| TypeScript · [`ts-refinement-326-01`](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/rules/typescript/search/ts-refinement-326-01.yml) | [Cases](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/tests/typescript/ts-refinement-326-01.yml) | [Ranges](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/tests/__snapshots__/ts-refinement-326-01-snapshot.yml) | 1 | 1 |
| TSX · [`ts-refinement-326-01-tsx`](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/rules/tsx/search/ts-refinement-326-01-tsx.yml) | [Cases](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/tests/tsx/ts-refinement-326-01-tsx.yml) | [Ranges](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/tests/__snapshots__/ts-refinement-326-01-tsx-snapshot.yml) | 1 | 1 |

Integration tests · [Partial](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/integration/partial.test.mjs)

Counts refer to snippets, which can contain several matches. The [verification record](../index.md#verification) separates local tests from the historical batch results.
