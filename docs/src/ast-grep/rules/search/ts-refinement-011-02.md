# Expanded Omit expression

[Rule catalog](../index.md) · [TS-011.02](../../typescript/strong.md#ts-011-02) · [Review data](../review-results.json)

`ts-refinement-011-02` · **Strong AST-Grep** · Opt-in searches · TypeScript / TSX

Find the written Pick and Exclude expansion of Omit across comment trivia while preserving generic arity, repeated types, and the entire outer range.

## Repair verification

**Current verdict** · Approved

Both parsers reported the complete outer Pick across comments between arguments and inside keyof. A different source or Exclude arity stayed quiet.

2 original reproducer checks passed. 6 fresh Sol probes. [TypeScript cases](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/tests/typescript/ts-refinement-011-02.yml) · [Tsx cases](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/tests/tsx/ts-refinement-011-02-tsx.yml)

## Original independent review

**Independent verdict** · Changes required · [Review method](../index.md#independent-review)

- **05-A · Changes required**. The generic_type selector and repeated metavariable identify nested projections and reject differing or qualified types, but both grammars missed a structurally identical projection where a block comment separates the generic arguments. The documented search contract includes the outer expression and makes comment preservation a rewrite constraint.
  `ts-refinement-011-02` (7 fresh probes), `ts-refinement-011-02-tsx` (7 fresh probes).
- **05-B · Changes required**. The same-type projection and range are correct in ordinary syntax, but a comment directly preceding the nested Exclude argument suppresses a valid structural candidate in both parsers. The design limits rewriting of commented spans while describing discovery as the written projection.
  `ts-refinement-011-02` (9 fresh probes), `ts-refinement-011-02-tsx` (10 fresh probes).

**Adjudication · ADJ-03**. Both variants miss the outer projection when an ordinary block comment precedes the Exclude argument. The search is intended to inventory the written projection. The design places comment preservation on a proposed rewrite.

**Independent findings**

- A comment between the outer type arguments suppressed the full 12–48 match in both grammars. The commented projection also compiled with the standard utility types.
- The comment before the nested key argument retains the full match. Repeated type identity still excludes a genuinely different operand, and generated paths are ignored.
- The expanded expression with unknown as the excluded key compiled. The Omit form produced TS2344 because its second argument must satisfy the property-key constraint.

**Catalog verdict** · Approved with limitations · [Review method](../index.md#review-method)

Binding the same type twice keeps a projection of one type using the keys of another out of the results.

Related design guidance · [TS-011](../../typescript/partial.md#ts-011)

**Where judgment is needed**

Local utilities can shadow the standard declarations. `Omit` also imposes a property-key constraint on its second argument.

## Running the check

`npm run ast-grep:search` enables this check at `info` for that run. The YAML defaults to `off`.

> Review whether this expanded projection can use Omit.

The [authored-source filters](../index.md#file-scope) apply under `workers/` and `packages/`.

## Examples

### Matches

````ts
type Alias<T> = Pick<T, Exclude<keyof T, "secret">>
````

The primary snapshot highlights `Pick<T, Exclude<keyof T, "secret">>`.

### Alternative

````ts
type Alias<T> = Omit<T, "secret">
````

### Outside this check

````ts
type Alias<T, U> = Pick<T, Exclude<keyof U, "x">>
````

## Responding to a finding

Resolve all three names and check the key argument before simplifying to `Omit<T, K>`. Type-check the consumer afterward.

**Automatic edit decision** · No CLI rewrite, YAML `fix`, or transform. Utility identity and key constraints require checker-backed semantic review; keep this as manual review. See [#40 · Automatic source changes](https://github.com/skyjaflaum/dev/issues/40).

## Implementation and evidence

**Rule types** · Atomic

Local predicates · `exclusion` · `two-arguments`

| Parser and rule | Native test | Snapshot | Matches | Nonmatches |
| --- | --- | --- | ---: | ---: |
| TypeScript · [`ts-refinement-011-02`](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/rules/typescript/search/ts-refinement-011-02.yml) | [Cases](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/tests/typescript/ts-refinement-011-02.yml) | [Ranges](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/tests/__snapshots__/ts-refinement-011-02-snapshot.yml) | 4 | 7 |
| TSX · [`ts-refinement-011-02-tsx`](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/rules/tsx/search/ts-refinement-011-02-tsx.yml) | [Cases](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/tests/tsx/ts-refinement-011-02-tsx.yml) | [Ranges](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/tests/__snapshots__/ts-refinement-011-02-tsx-snapshot.yml) | 4 | 7 |

Integration tests · [Scans](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/integration/scans.test.mjs)

Counts refer to snippets, which can contain several matches. The [verification record](../index.md#verification) separates local tests from the historical batch results.
