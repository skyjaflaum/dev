# Direct parameter property mutation

[Rule catalog](../index.md) · [TS-158.03](../../typescript/partial.md#ts-158-03) · [Review data](../review-results.json)

`ts-refinement-158-03` · **Partial AST-Grep** · Advisory lint · TypeScript / TSX

Review direct parameter property writes, updates, and deletes in the owning function body. Parentheses around the receiver preserve its written identity.

## Limitation review

**Latest verdict** · Approved with limitations · 27 December 2026

| Limitation | Disposition | Follow-up |
| --- | --- | --- |
| Direct writes, updates and deletes on parameter properties in owning body are covered. Aliases, chained property targets and nested callable bodies are excluded. | Document | Document direct owner receiver grouping and the separate write, update and delete shapes. Keep alias, chained target and nested callable controls and verify the full assignment, update or delete range. |
| Name spelling does not resolve shadowed bindings or prove mutation violates the API. | Type-aware tooling | Resolve the receiver to the actual parameter symbol before counting a mutation. Then inspect the documented mutability contract and callers, and exercise a mutable required effect and a prohibited or readonly case before deciding whether to refactor. |

The structured review records fixtures, diagnostic ranges and the decisions from both review passes. [Review evidence](../review-results.json)

## Repair verification

**Repair review verdict** · Approved with limitations

Grouped parameter receivers preserve exact update, delete and assignment ranges. Chained property targets and nested callable uses remain outside the structural scope.

6 original reproducer checks passed. 8 fresh Sol probes. [TypeScript cases](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/tests/typescript/ts-refinement-158-03.yml) · [Tsx cases](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/tests/tsx/ts-refinement-158-03-tsx.yml)

## Original independent review

**Independent verdict** · Changes required · [Review method](../index.md#independent-review)

- **08-A · Changes required**. Operation and nested-callable ownership are correct on the new ordinary probes. Both variants miss a direct parameter property update when the parameter identifier alone is wrapped in parentheses.
  `ts-refinement-158-03` (7 fresh probes), `ts-refinement-158-03-tsx` (8 fresh probes).
- **08-B · Changes required**. Field-specific checks bind assignment, update and delete to their exact target. The statement-block and callable constraints give ownership to the nearest eligible declaration. The target utility unwraps a grouped property access as a whole but rejects an equivalent direct receiver when only the parameter identifier is grouped.
  `ts-refinement-158-03` (8 fresh probes), `ts-refinement-158-03-tsx` (8 fresh probes).

**Adjudication · ADJ-05**. Grouping a direct parameter receiver suppresses the agreed assignment, update and delete target coverage in both grammars.

**Independent findings**

- A bare target and a grouped complete target both reported their full update expression. Grouping the receiver alone made the object a parenthesized_expression and suppressed update, logical assignment and delete diagnostics.
- Nested callable and indirect member controls stayed quiet. The default-parameter control stayed quiet in accordance with an explicit native negative fixture. That established boundary belongs in the documentation.

**Catalog verdict** · Approved with limitations · [Review method](../index.md#review-method)

The target must be tied to the enclosing declaration. A write through a local alias falls outside the check.

Related design guidance · [TS-158](../../typescript/partial.md#ts-158)

**What changed**

F10. The write must occur in the declaring function body. Grouped targets qualify, while parameter initializers, class initialization and nested callables are excluded.

**Where judgment is needed**

Spelling alone cannot resolve shadowing or prove that a mutation violates the API.

## Running the check

`npm run ast-grep:partial` enables this check at `warning` for that run. The YAML defaults to `off`.

> Check whether this parameter write should use an immutable update.

The [authored-source filters](../index.md#file-scope) apply under `workers/` and `packages/`.

### Direct owner examples

Both parsers report the complete assignment, update and delete in the first example. The chained target, alias and write inside a separate callable in the second example stay quiet.

````ts
function f(item: Item) { (item).n = 1; (item).n++; delete (item).n; }
````

````ts
function f(item: Item) { item.child.n++; const alias = item; alias.n = 1; function later() { delete item.n; } }
````

[Exact operation ranges](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/integration/milestone-boundaries.test.mjs).

Compiler evidence uses the synthetic `strict`, `noEmit` fixture project with TypeScript 5.9.3; see [Compiler fixtures](https://github.com/skyjaflaum/dev/blob/main/.github/config/type-refinement/tests/milestone-boundaries.test.mjs) for exact checker observations and diagnostics. The checker resolves the first `job` receiver to the parameter and the shadowed receiver to its inner variable declaration. Calling `next(pending)` increments the caller’s object. The same-named local update leaves the caller’s value unchanged. The `Readonly<Job>` update produces TS2540.

## Examples

### Matches

````ts
function next(job: Job) { job.attempts++ }
````

The primary snapshot highlights `job.attempts++`.

### Alternative

````ts
function next(job: Job) { return { ...job, attempts: job.attempts + 1 } }
````

### Outside this check

````ts
function next(job: Job) { const alias = job; alias.attempts++ }
````

## Responding to a finding

Return an updated object for a value-style API. Document intentional in-place mutation.

This check supplies no `rewrite`, `transform` or `fix`.

## Implementation and evidence

**Rule types** · Atomic · Relational · Composite · Utility

Shared predicates · [`callable-boundary`](../utilities.md#callable-boundary)

Local predicates · `named-root` · `named-target`

| Parser and rule | Native test | Snapshot | Matches | Nonmatches |
| --- | --- | --- | ---: | ---: |
| TypeScript · [`ts-refinement-158-03`](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/rules/typescript/lint/ts-refinement-158-03.yml) | [Cases](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/tests/typescript/ts-refinement-158-03.yml) | [Ranges](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/tests/__snapshots__/ts-refinement-158-03-snapshot.yml) | 11 | 14 |
| TSX · [`ts-refinement-158-03-tsx`](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/rules/tsx/lint/ts-refinement-158-03-tsx.yml) | [Cases](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/tests/tsx/ts-refinement-158-03-tsx.yml) | [Ranges](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/tests/__snapshots__/ts-refinement-158-03-tsx-snapshot.yml) | 11 | 15 |

Integration tests · [Partial](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/integration/partial.test.mjs)

Counts refer to snippets, which can contain several matches. The [verification record](../index.md#verification) separates local tests from the historical batch results.
