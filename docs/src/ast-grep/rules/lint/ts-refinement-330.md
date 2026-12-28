# Avoid Numeric Index Signatures

[Rule catalog](../index.md) · [TS-330](../../typescript/strong.md#ts-330) · [Review data](../review-results.json)

`ts-refinement-330` · **Strong AST-Grep** · Advisory lint · TypeScript / TSX

Find an index signature whose immediate key type is the bare predefined `number`. Both mutable and readonly forms qualify. Grouped key types and aliases are outside this check.

## Review result

**Independent verdict** · Approved · [Review method](../index.md#independent-review)

- **03-A · Approved with limitations**. The signature anchor and neighbor-only index_type lookup identify a bare predefined number key, including readonly signatures and nested object signatures. The predefined_type utility is appropriately shared with the separate string index inventory.
  `ts-refinement-330` (5 fresh probes), `ts-refinement-330-tsx` (5 fresh probes).
- **03-B · Approved**. The immediate index_type field and the shared predefined_type predicate require a literal predefined number key on the index signature itself. Both grammars warn on the complete signature, including readonly, and exclude numeric value annotations, numeric mapped clauses, aliases, and key unions.
  `ts-refinement-330` (6 fresh probes), `ts-refinement-330-tsx` (6 fresh probes).

**Adjudication · ADJ-01**. The matcher tests the immediate index_type field for the exact predefined number token, then highlights the whole signature. Parenthesized number compiles but is deliberately outside that structural boundary. The diagnostic already conditions sequence advice on caller use.

**Independent findings**

- Both parsers warn on a readonly bare numeric index signature and ignore a compiler-valid parenthesized numeric key. A numeric value annotation and numeric mapped clause are also excluded.

**Catalog verdict** · Approved · [Review method](../index.md#review-method)

Testing the key field prevents a numeric value type from triggering the diagnostic. The same check applies to aliases, interfaces and classes.

**Where judgment is needed**

An alias can resolve to a number without spelling it. Some foreign objects support numeric access but provide neither length nor iteration.

## Running the check

`npm run ast-grep:lint` runs this advisory at `warning`. Findings do not block a pull request.

> Consider an array, tuple, ArrayLike or Iterable if callers use this as a sequence.

The [authored-source filters](../index.md#file-scope) apply under `workers/` and `packages/`.

## Examples

### Matches

````ts
type Slots = { [index: number]: string }
````

The primary snapshot highlights `[index: number]: string`.

### Alternative

````ts
type Slots = readonly string[]
````

### Outside this check

````ts
type Dict = { [key: string]: number }
````

## Responding to a finding

Choose a tuple for known positions, an array for sequence operations, or a narrower contract for length or iteration. Keep a justified host index signature when those guarantees are unavailable.

This check supplies no `rewrite`, `transform` or `fix`.

## Implementation and evidence

**Rule types** · Atomic · Relational · Composite · Utility

Shared predicates · [`simple-index-key`](../utilities.md#simple-index-key)

| Parser and rule | Native test | Snapshot | Matches | Nonmatches |
| --- | --- | --- | ---: | ---: |
| TypeScript · [`ts-refinement-330`](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/rules/typescript/lint/ts-refinement-330.yml) | [Cases](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/tests/typescript/ts-refinement-330.yml) | [Ranges](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/tests/__snapshots__/ts-refinement-330-snapshot.yml) | 3 | 5 |
| TSX · [`ts-refinement-330-tsx`](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/rules/tsx/lint/ts-refinement-330-tsx.yml) | [Cases](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/tests/tsx/ts-refinement-330-tsx.yml) | [Ranges](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/tests/__snapshots__/ts-refinement-330-tsx-snapshot.yml) | 3 | 5 |

Integration tests · [Scans](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/integration/scans.test.mjs)

Counts refer to snippets, which can contain several matches. The [verification record](../index.md#verification) separates local tests from the historical batch results.
