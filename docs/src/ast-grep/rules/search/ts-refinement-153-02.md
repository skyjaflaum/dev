# Direct global data storage

[Rule catalog](../index.md) · [TS-153.02](../../typescript/partial.md#ts-153-02) · [Review data](../review-results.json)

`ts-refinement-153-02` · **Partial AST-Grep** · Opt-in searches · TypeScript / TSX

Inventory direct assignments to a property or index on `globalThis`. The search uses the literal ungrouped receiver and target shapes. Parentheses around either can prevent a match.

## Review result

**Independent verdict** · Approved with limitations · [Review method](../index.md#independent-review)

- **17-A · Changes required**. Valid direct property assignments with redundant grouping in the receiver or the target disappear from the configured search even though they write the identical property. Both findings reproduced in TypeScript and TSX.
  `ts-refinement-153-02` (7 fresh probes), `ts-refinement-153-02-tsx` (7 fresh probes).
- **17-B · Approved with limitations**. The assignment_expression and direct left field check match plain dot and index assignments and report the full assignment. Receiver identity and state lifetime remain semantic questions.
  `ts-refinement-153-02` (7 fresh probes), `ts-refinement-153-02-tsx` (7 fresh probes).

**Adjudication · ADJ-11**. The explicitly spelled globalThis.member and globalThis[key] left sides in the design matched. Parenthesizing the receiver or left side is compiler-valid and does hide the same direct write. This is a meaningful coverage limitation of the documented spelling-based search and needs to be stated alongside its literal target shapes.

**Independent findings**

- The left field matches whole simple assignments through the right value, excluding the semicolon. Both parsers miss the grouped receiver, grouped subscript receiver and grouped target. Both CSTs expose a parenthesized_expression in the receiver or left field.
- Aliases and asserted casts are outside the explicit written patterns. In the combined synthetic run the any-asserted write reported only under TS-153.01 in partial lint.

**Catalog verdict** · Approved with limitations · [Review method](../index.md#review-method)

Reading the same member does not qualify. The check covers a computed key as well as dot access.

Related design guidance · [TS-153](../../typescript/partial.md#ts-153)

**Where judgment is needed**

A deliberate isolate-wide cache has different lifetime requirements from request-specific data.

## Running the check

`npm run ast-grep:partial:search` enables this check at `info` for that run. The YAML defaults to `off`.

> Review the lifetime and ownership of this write to globalThis.

The [authored-source filters](../index.md#file-scope) apply under `workers/` and `packages/`.

## Examples

### Matches

````ts
globalThis[key] = value
````

### Alternative

````ts
const context = { currentRequestId: value }
````

### Outside this check

````ts
globalThis.currentRequestId
````

## Responding to a finding

Keep request data local. Document the owner and lifetime of any shared state.

This check supplies no `rewrite`, `transform` or `fix`.

## Implementation and evidence

**Rule types** · Atomic · Relational · Composite

| Parser and rule | Native test | Snapshot | Matches | Nonmatches |
| --- | --- | --- | ---: | ---: |
| TypeScript · [`ts-refinement-153-02`](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/rules/typescript/search/ts-refinement-153-02.yml) | [Cases](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/tests/typescript/ts-refinement-153-02.yml) | [Ranges](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/tests/__snapshots__/ts-refinement-153-02-snapshot.yml) | 2 | 3 |
| TSX · [`ts-refinement-153-02-tsx`](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/rules/tsx/search/ts-refinement-153-02-tsx.yml) | [Cases](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/tests/tsx/ts-refinement-153-02-tsx.yml) | [Ranges](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/tests/__snapshots__/ts-refinement-153-02-tsx-snapshot.yml) | 2 | 3 |

Integration tests · [Partial](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/integration/partial.test.mjs)

Counts refer to snippets, which can contain several matches. The [verification record](../index.md#verification) separates local tests from the historical batch results.
