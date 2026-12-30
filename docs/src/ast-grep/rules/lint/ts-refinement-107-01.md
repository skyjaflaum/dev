# Adjacent parameters with identical annotations

[Rule catalog](../index.md) · [TS-107.01](../../typescript/strong.md#ts-107-01) · [Review data](../review-results.json)

`ts-refinement-107-01` · **Strong AST-Grep** · Advisory lint · TypeScript / TSX

Compare the annotations of two consecutive plain required parameters and highlight the first parameter of each matching pair. Comments between parameters or immediately before the type are skipped. Different comments inside the captured types can prevent a match.

## Review result

**Independent verdict** · Approved with limitations · [Review method](../index.md#independent-review)

- **01-A · Changes required**. The primary matching and termination logic is sound for adjacent simple operands. Both grammars miss equal written type tokens when a comment is inside the captured type subtree. The design says to skip intervening comments, while the demonstrated behavior only skips comments outside the subtree. This is a reproducible comment-normalization gap under the natural reading of the rule and should be adjudicated if nested trivia is meant to be excluded.
  `ts-refinement-107-01` (14 fresh probes), `ts-refinement-107-01-tsx` (15 fresh probes).
- **01-B · Approved with limitations**. Ordered all binds the direct annotation type child before precedes uses the same metavariable. The stop at the next required or optional parameter prevents jumping a defaulted, optional, decorated, rest, destructured, parameter-property or unannotated parameter. Sibling comments and comments adjacent to the direct annotation type node are skipped. Comments buried in the captured type subtree can suppress a match. The current useful contract is AST subtree equality with this limitation, and the documented wording should make that explicit.
  `ts-refinement-107-01` (15 fresh probes), `ts-refinement-107-01-tsx` (16 fresh probes).

**Adjudication · ADJ-01**. Ordered capture and next-parameter termination deliver the declared adjacency check. Intervening sibling comments and immediate annotation-leading comments are skipped. Comments nested inside the captured type can prevent structural equality, which limits the meaning of identical written types.

**Independent findings**

- `Box</* x */ T>` and `Box<T>` produce no warning in either parser. Both parsers warn when the same embedded comment appears in both types or when the differing comment is between parameters or before the direct type node.

**Catalog verdict** · Approved with limitations · [Review method](../index.md#review-method)

Three matching parameters produce two findings. Even an ineligible intervening parameter ends the comparison.

Related design guidance · [TS-107](../../typescript/partial.md#ts-107)

**What changed**

The comparison skips comments around the annotation and stops at a parameter with a default, modifier, optional marker or non-identifier binding.

**Where judgment is needed**

Structural equality cannot determine whether the parameters represent interchangeable domain values. Equivalent aliases can have different spellings.

## Running the check

`npm run ast-grep:lint` runs this advisory at `warning`. Findings do not block a pull request.

> Give these parameters distinct domain types or use named options if callers can swap them.

The [authored-source filters](../index.md#file-scope) apply under `workers/` and `packages/`.

## Examples

### Matches

````ts
function f(a: string, b: /* note */ string) {}
````

The primary snapshot highlights `a: string`.

### Alternative

````ts
function f(input: { from: string, to: string }) {}
````

### Outside this check

````ts
function f(a: X, b: X = value, c: X) {}
````

## Responding to a finding

If callers can swap arguments by mistake, introduce domain types or a named options object and update call sites.

This check supplies no `rewrite`, `transform` or `fix`.

## Implementation and evidence

**Rule types** · Atomic · Relational · Composite · Utility

Local predicates · [`plain-parameter`](../utilities.md#ts-refinement-107-01-plain-parameter)

| Parser and rule | Native test | Snapshot | Matches | Nonmatches |
| --- | --- | --- | ---: | ---: |
| TypeScript · [`ts-refinement-107-01`](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/rules/typescript/lint/ts-refinement-107-01.yml) | [Cases](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/tests/typescript/ts-refinement-107-01.yml) | [Ranges](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/tests/__snapshots__/ts-refinement-107-01-snapshot.yml) | 7 | 13 |
| TSX · [`ts-refinement-107-01-tsx`](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/rules/tsx/lint/ts-refinement-107-01-tsx.yml) | [Cases](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/tests/tsx/ts-refinement-107-01-tsx.yml) | [Ranges](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/tests/__snapshots__/ts-refinement-107-01-tsx-snapshot.yml) | 7 | 13 |

Integration tests · [Scans](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/integration/scans.test.mjs) · [Matcher regressions](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/integration/matcher-regressions.test.mjs)

Counts refer to snippets, which can contain several matches. The [verification record](../index.md#verification) separates local tests from the historical batch results.
