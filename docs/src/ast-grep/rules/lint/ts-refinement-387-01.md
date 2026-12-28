# Unconditional affirmative type guards

[Rule catalog](../index.md) · [TS-387.01](../../typescript/partial.md#ts-387-01) · [Review data](../review-results.json)

`ts-refinement-387-01` · **Partial AST-Grep** · Advisory lint · TypeScript / TSX

Find a declared type predicate whose complete body returns the literal `true`.

## Review result

**Independent verdict** · Approved with limitations · [Review method](../index.md#independent-review)

- **09-A · Approved with limitations**. Direct return_type and body fields, plus a non-comment sibling check, identify named function declarations with one immediate return of the bare true token. This is an intentionally narrow review signal with no verification of runtime invariants.
  `ts-refinement-387-01` (8 fresh probes), `ts-refinement-387-01-tsx` (8 fresh probes).
- **09-B · Approved with limitations**. A function_declaration must own the predicate return type and body. The body has one immediate return statement with a direct true token and no second named non-comment child. Both grammars handled comments while excluding overload signatures, nested returns and grouped literal expressions.
  `ts-refinement-387-01` (8 fresh probes), `ts-refinement-387-01-tsx` (8 fresh probes).

**Independent findings**

- The return statement must be an immediate block child and must itself immediately contain the true token. The ofRule position test counts immediate non-comment named siblings and tolerates comments inside and after the return.
- An exported declaration range begins at function and excludes export. The companion Boolean-filter hint owns a call expression and does not share this finding.
- The whole function_declaration is highlighted without its export wrapper. Comment trivia was preserved within that span.
- A separate truthiness-filter hint in the same file reports only the filter call. No helper or metavariable coupling is involved.
- Opt-in lint makes sense for reviewing stubs. Searching nearby forms can support an audit. A replacement cannot derive the runtime guard, so retain manual remediation.

**Catalog verdict** · Approved with limitations · [Review method](../index.md#review-method)

Even a simple runtime check changes the body enough to leave the narrow pattern.

Related design guidance · [TS-387](../../typescript/partial.md#ts-387)

**What changed**

F01. Comments around the sole `return true` statement no longer hide the predicate. A second executable statement still excludes the function.

**Where judgment is needed**

A guard with a longer body can still accept invalid values. An upstream invariant may also justify this form.

## Running the check

`npm run ast-grep:partial` enables this check at `warning` for that run. The YAML defaults to `off`.

> Confirm that the predicate rejects invalid input before callers rely on narrowing.

The [authored-source filters](../index.md#file-scope) apply under `workers/` and `packages/`.

## Examples

### Matches

````ts
function isText(x: unknown): x is string { return true }
````

### Alternative

````ts
function isText(x: unknown): x is string { return typeof x === 'string' }
````

### Outside this check

````ts
function isText(x: unknown): boolean { return true }
````

## Responding to a finding

Exercise accepted and rejected examples. Use a real runtime check for the promised subtype.

This check supplies no `rewrite`, `transform` or `fix`.

## Implementation and evidence

**Rule types** · Atomic · Relational · Composite

| Parser and rule | Native test | Snapshot | Matches | Nonmatches |
| --- | --- | --- | ---: | ---: |
| TypeScript · [`ts-refinement-387-01`](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/rules/typescript/lint/ts-refinement-387-01.yml) | [Cases](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/tests/typescript/ts-refinement-387-01.yml) | [Ranges](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/tests/__snapshots__/ts-refinement-387-01-snapshot.yml) | 3 | 4 |
| TSX · [`ts-refinement-387-01-tsx`](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/rules/tsx/lint/ts-refinement-387-01-tsx.yml) | [Cases](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/tests/tsx/ts-refinement-387-01-tsx.yml) | [Ranges](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/tests/__snapshots__/ts-refinement-387-01-tsx-snapshot.yml) | 3 | 4 |

Integration tests · [Partial](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/integration/partial.test.mjs)

Counts refer to snippets, which can contain several matches. The [verification record](../index.md#verification) separates local tests from the historical batch results.
