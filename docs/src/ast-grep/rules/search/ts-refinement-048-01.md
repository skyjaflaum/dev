# Append-only mapping loops

[Rule catalog](../index.md) · [TS-048.01](../../typescript/partial.md#ts-048-01) · [Review data](../review-results.json)

`ts-refinement-048-01` · **Partial AST-Grep** · Opt-in searches · TypeScript / TSX

Inventory an adjacent ordinary for-of append loop with a single pushed value. Exclude binder shadowing, await, spread, and intervening siblings.

## Limitation review

**Latest verdict** · Approved with limitations · 27 December 2026

| Limitation | Disposition | Follow-up |
| --- | --- | --- |
| Only adjacent empty accumulator and ordinary for-of with one nonspread push qualifies. Comments, statements, await, spread and shadowing break scope. | Document | Show the adjacent const or let empty array and braced const identifier loop. Contrast an inline comment with a standalone sibling comment and keep statement, await, spread and same-name binder negatives. If changing empty-array, run the enrollment-based and general utility consumers as well. |
| Conversion to map can fail for non-array iterables and change sparse array behavior, order or accumulator identity. | SKILL | In the SKILL, check that the source is actually an array with the intended map implementation, check holes and iterator overrides, and trace mapper side effects and escaped accumulator aliases. Compare values, index presence, callback order and object identity with a sparse array and an iterator-only source. |

The structured review records fixtures, diagnostic ranges and the decisions from both review passes. [Review evidence](../review-results.json)

## Repair verification

**Repair review verdict** · Approved with limitations

The adjacent empty accumulator and one nonspread push are required. Standalone comments break adjacency, as do asynchronous iteration and a shadowing binder.

8 original reproducer checks passed. 8 fresh Sol probes. [TypeScript cases](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/tests/typescript/ts-refinement-048-01.yml) · [Tsx cases](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/tests/tsx/ts-refinement-048-01-tsx.yml)


## Follow-up evidence · adjacency and loop boundary

Both an inline comment and a standalone sibling comment between the empty array declaration and loop are nonmatches in TS and TSX. Existing statement, await, spread and same-name binder exclusions remain covered. The runtime loop and map comparison is recorded in [control-flow evidence](https://github.com/skyjaflaum/dev/blob/main/.agents/skills/typescript-worker-refinement/references/control-flow.md#ts-04801--loop-versus-map).

## Original independent review

**Independent verdict** · Changes required · [Review method](../index.md#independent-review)

- **16-A · Changes required**. The ordered receiver capture verifies matching spelling in ordinary loops. Both parsers also match a shadowed receiver, for-await iteration and spread arguments. These shapes violate the synchronous single-output accumulator contract. A sibling comment interrupts raw adjacency.
  `ts-refinement-048-01` (9 fresh probes), `ts-refinement-048-01-tsx` (9 fresh probes).
- **16-B · Changes required**. The rule links spelling across the declaration and push, and it accepts an async iterator or a spread push. Both parsers therefore label loops whose push targets another binding, may require awaited iteration, or append a variable number of outputs per input.
  `ts-refinement-048-01` (8 fresh probes), `ts-refinement-048-01-tsx` (9 fresh probes).

**Adjudication · ADJ-10**. Both grammars report loops that push into a shadowing loop binding, await iteration, or spread an argument into zero or more pushed values. These are concrete breaches of the adjacent accumulator and one-output structural contract.

**Independent findings**

- The ordered lexical-declarator check joins identifier spelling and an empty array value from the same declarator. It does not distinguish a loop binder from the preceding binding when their names coincide.
- Smart matching skips the anonymous await token and captures spread_element as a single syntax node. A standalone adjacent comment blocks the raw follows-neighbor check.
- An otherwise valid candidate that reads the accumulator during the loop still reports. Verify mutations, iteration order, input density and callback timing during review.

**Catalog verdict** · Approved with limitations · [Review method](../index.md#review-method)

The push receiver must repeat the initialized identifier. An intervening statement prevents the match.

Related design guidance · [TS-048](../../typescript/partial.md#ts-048)

**What changed**

F07. The initial array can contain comments. Sparse slots and elements disqualify the accumulator.

**Where judgment is needed**

An iterable may lack `map`. Sparse arrays, evaluation order and accumulator identity can change behavior.

## Running the check

`npm run ast-grep:partial:search` enables this check at `info` for that run. The YAML defaults to `off`.

> Review append-only mapping loops for a map expression.

The [authored-source filters](../index.md#file-scope) apply under `workers/` and `packages/`.

## Examples

### Matches

````ts
function f() { const ids = []; for (const row of rows) { ids.push(row.id); } }
````

The primary snapshot highlights `for (const row of rows) { ids.push(row.id); }`.

### Alternative

````ts
const ids = rows.map(row => row.id)
````

### Outside this check

````ts
function f() { const ids = []; for (const row of rows) { other.push(row.id); } }
````

## Responding to a finding

Consider a projection only for an ordinary dense array with equivalent callback semantics.

This check supplies no `rewrite`, `transform` or `fix`.

## Implementation and evidence

**Rule types** · Atomic · Relational · Composite · Utility

Shared predicates · [`empty-array`](../utilities.md#empty-array)

| Parser and rule | Native test | Snapshot | Matches | Nonmatches |
| --- | --- | --- | ---: | ---: |
| TypeScript · [`ts-refinement-048-01`](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/rules/typescript/search/ts-refinement-048-01.yml) | [Cases](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/tests/typescript/ts-refinement-048-01.yml) | [Ranges](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/tests/__snapshots__/ts-refinement-048-01-snapshot.yml) | 3 | 12 |
| TSX · [`ts-refinement-048-01-tsx`](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/rules/tsx/search/ts-refinement-048-01-tsx.yml) | [Cases](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/tests/tsx/ts-refinement-048-01-tsx.yml) | [Ranges](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/tests/__snapshots__/ts-refinement-048-01-tsx-snapshot.yml) | 3 | 12 |

Integration tests · [Partial](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/integration/partial.test.mjs)

Counts refer to snippets, which can contain several matches. The [verification record](../index.md#verification) separates local tests from the historical batch results.
