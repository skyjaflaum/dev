# Review direct throws in Result implementations

[Rule catalog](../index.md) · [TS-396.01](../../typescript/partial.md#ts-396-01) · [Review data](../review-results.json)

`ts-refinement-396-01` · **Partial AST-Grep** · Project-specific checks · TypeScript / TSX

Review direct throws in an enrolled function with a written Result annotation, including generic declarations and grouped return types.

## Limitation review

**Latest verdict** · Approved with limitations · 27 December 2026

| Limitation | Disposition | Follow-up |
| --- | --- | --- |
| Only direct body throws in enrolled function declarations with written unqualified two-argument Result are covered. Nested branches/callables, arrows, qualified or other arity forms are excluded. | Document | Give a direct throw, a separately eligible inner function and a conditional throw. Show an unqualified same-name type beside qualified and wrong-arity annotations. |
| Typed return plus throw may be intentional for unexpected failures. Error ownership is an API decision. | SKILL | Exercise an ordinary domain error and an unexpected invariant failure. Verify which becomes a typed Result and which is handled by the caller’s error boundary. |

The structured review records fixtures, diagnostic ranges and the decisions from both review passes. [Review evidence](../review-results.json)

## Repair verification

**Repair review verdict** · Approved with limitations

Both parsers recognized direct throws with multiple generic parameters and deeply grouped Result annotations. Qualified Result and nested throws stayed quiet. Error ownership remains an API decision.

4 original reproducer checks passed. 8 fresh Sol probes. [TypeScript cases](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/tests/typescript/ts-refinement-396-01.yml) · [Tsx cases](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/tests/tsx/ts-refinement-396-01-tsx.yml)

## Original independent review

**Independent verdict** · Changes required · [Review method](../index.md#independent-review)

- **14-A · Changes required**. Both parsers miss direct throws in function declarations with generic function parameters or with a parenthesized explicit Result<T, E> return type. Those forms preserve the declared two-argument Result contract and direct body relationship.
  `ts-refinement-396-01` (14 fresh probes), `ts-refinement-396-01-tsx` (15 fresh probes).
- **14-B · Changes required**. The two immediate relations and body field give the right statement and boundary on ordinary function declarations. Matching the entire function shape silently excludes generic declarations whose return annotation is still an explicit two-argument Result. Both grammars reproduced the missing finding.
  `ts-refinement-396-01` (10 fresh probes), `ts-refinement-396-01-tsx` (10 fresh probes).

**Adjudication · ADJ-09**. Both parsers miss body-level throws in generic function declarations and function declarations with a grouped Result<A, B> annotation. The return type and direct body relationship that define the inventory are preserved in these forms.

**Independent findings**

- The simple control reports the throw statement. Throws in a branch, nested callable or arrow are excluded. Qualified and three-argument Result spellings are excluded.
- A throw can intentionally represent an unexpected fault. Caller contract and error ownership still need human review.

**Catalog verdict** · Approved with limitations · [Review method](../index.md#review-method)

A throw nested in a conditional block falls outside the direct body check.

Related design guidance · [TS-396](../../typescript/partial.md#ts-396)

**Where judgment is needed**

Some APIs reserve exceptions for unexpected failures and use typed returns for expected ones.

## Running the check

The YAML defaults to `off`. Run `npm run ast-grep:partial:scoped` after enrollment or preview the example at `info`. See the [Partial policy guide](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/README.md#partial-checks).

> Inventory direct throws in functions with an explicit Result contract.

The example targets `workers/example--api/src/results.{ts,tsx,mts,cts}`.

To preview this policy in the configured paths, run the following from the repository root.

````sh
./node_modules/.bin/ast-grep scan --filter '^(ts-refinement-396-01|ts-refinement-396-01-tsx)$' --info=ts-refinement-396-01 --info=ts-refinement-396-01-tsx
````

## Examples

### Matches

For an independently eligible inner function with an unqualified `Result<A, B>` return type, the primary label spans `throw error;` and the secondary label identifies the inner declaration. The outer declaration receives no label. A nested arrow is not an eligible function declaration. Qualified `ns.Result<A, B>` and wrong-arity `Result<A>` remain quiet. These are written-shape observations and do not establish type identity.

````ts
function yes1(): Result<User, string> { throw new Error('missing'); }
````

The primary snapshot highlights `throw new Error('missing');`.

### Alternative

````ts
function load(): Result<User, string> { return failure('missing') }
````

### Outside this check

````ts
function no1(): Result<User, string> { if (foo) { throw new Error('missing'); } }
````

## Responding to a finding

Classify the failure and return the documented error variant where the contract requires it.

This check supplies no `rewrite`, `transform` or `fix`.

Reusable profiles are tracked in [#41 · Project path enrollment profiles](https://github.com/skyjaflaum/dev/issues/41).

## Implementation and evidence

**Rule types** · Atomic · Relational

Local predicates · `result-contract`

| Parser and rule | Native test | Snapshot | Matches | Nonmatches |
| --- | --- | --- | ---: | ---: |
| TypeScript · [`ts-refinement-396-01`](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/rules/typescript/scoped/ts-refinement-396-01.yml) | [Cases](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/tests/typescript/ts-refinement-396-01.yml) | [Ranges](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/tests/__snapshots__/ts-refinement-396-01-snapshot.yml) | 8 | 4 |
| TSX · [`ts-refinement-396-01-tsx`](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/rules/tsx/scoped/ts-refinement-396-01-tsx.yml) | [Cases](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/tests/tsx/ts-refinement-396-01-tsx.yml) | [Ranges](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/tests/__snapshots__/ts-refinement-396-01-tsx-snapshot.yml) | 8 | 4 |

Integration tests · [Partial](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/integration/partial.test.mjs)

Counts refer to snippets, which can contain several matches. The [verification record](../index.md#verification) separates local tests from the historical batch results.
