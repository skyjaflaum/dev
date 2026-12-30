# Adjacent property assignment

[Rule catalog](../index.md) · [TS-029.01](../../typescript/partial.md#ts-029-01) · [Review data](../review-results.json)

`ts-refinement-029-01` · **Partial AST-Grep** · Advisory lint · TypeScript / TSX

Find a property assignment immediately after a local lexical declaration that initializes the same identifier with an object.

## Review result

**Independent verdict** · Approved with limitations · [Review method](../index.md#independent-review)

- **07-A · Approved with limitations**. Both parsers pinned the full first assignment statement after a same-block lexical object declaration. An ordered capture joins the receiver with a direct variable declarator name, the value field must be a literal object, and the sibling search ignores comments while stopping at the next actual node. This supports an opt-in lint review of construction order.
  `ts-refinement-029-01` (7 fresh probes), `ts-refinement-029-01-tsx` (7 fresh probes).
- **07-B · Approved with limitations**. The whole expression statement is reported when its bare identifier receiver has a direct object initializer in the adjacent lexical declaration in the same block. Comments do not interrupt adjacency. Receiver equality and block boundaries held across both grammars.
  `ts-refinement-029-01` (8 fresh probes), `ts-refinement-029-01-tsx` (8 fresh probes).

**Independent findings**

- The comment-separated typed multiple-declarator case reports the assignment statement. An intervening empty statement blocks the match. Of two consecutive writes, only the adjacent one is reported.
- The published description should specify direct local statement-block scope and simple dot assignment. The existing review wording supports manual treatment.
- The multi-declarator probes associated the object initializer with the matching identifier, including when that identifier was the later declarator. The nearby object assigned to a different identifier did not satisfy the rule.
- Opt-in info lint is appropriate. The diagnostic and published primary range match the review candidate. The construction remains a human decision.

**Catalog verdict** · Approved with limitations · [Review method](../index.md#review-method)

Comments are allowed between the statements. An intervening call breaks the match.

Related design guidance · [TS-029](../../typescript/partial.md#ts-029)

**What changed**

F05. A trailing semicolon is optional. The assignment must still be a standalone statement immediately after the declaration, apart from comments.

**Where judgment is needed**

Evaluation order or a self-reference can make construction in one expression unsafe.

## Running the check

`npm run ast-grep:partial` enables this check at `info` for that run. The YAML defaults to `off`.

> Review an adjacent property assignment after an object initializer.

The [authored-source filters](../index.md#file-scope) apply under `workers/` and `packages/`.

## Examples

### Matches

````ts
function f() { const item: Partial<Item> = {id}; item.kind = "job"; }
````

The primary snapshot highlights `item.kind = "job";`.

### Alternative

````ts
function f() { const item = { id, kind: 'job' } }
````

### Outside this check

````ts
function f() { const item = {id}; trace(); item.kind = "job"; }
````

## Responding to a finding

When the value is already available, put it in the initializer and check that callers observe the same object state.

This check supplies no `rewrite`, `transform` or `fix`.

## Implementation and evidence

**Rule types** · Atomic · Relational · Composite

| Parser and rule | Native test | Snapshot | Matches | Nonmatches |
| --- | --- | --- | ---: | ---: |
| TypeScript · [`ts-refinement-029-01`](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/rules/typescript/lint/ts-refinement-029-01.yml) | [Cases](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/tests/typescript/ts-refinement-029-01.yml) | [Ranges](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/tests/__snapshots__/ts-refinement-029-01-snapshot.yml) | 4 | 6 |
| TSX · [`ts-refinement-029-01-tsx`](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/rules/tsx/lint/ts-refinement-029-01-tsx.yml) | [Cases](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/tests/tsx/ts-refinement-029-01-tsx.yml) | [Ranges](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/tests/__snapshots__/ts-refinement-029-01-tsx-snapshot.yml) | 4 | 6 |

Integration tests · [Partial](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/integration/partial.test.mjs)

Counts refer to snippets, which can contain several matches. The [verification record](../index.md#verification) separates local tests from the historical batch results.
