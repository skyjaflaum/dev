# Iteration-only parameters

[Rule catalog](../index.md) · [TS-066.03](../../typescript/partial.md#ts-066-03) · [Review data](../review-results.json)

`ts-refinement-066-03` · **Partial AST-Grep** · Advisory lint · TypeScript / TSX

Inventory a direct ordinary for-of loop over the owning function's written array parameter, including optional parameters and alternative binding shapes.

## PR candidate verification

**Latest verdict** · Approved with limitations

The matcher excludes the loop header’s `await` token. Ordinary loops still match when their body uses `await` or their binding is named `await`. Paired [native TypeScript fixtures](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/tests/typescript/ts-refinement-066-03.yml), [native TSX fixtures](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/tests/tsx/ts-refinement-066-03-tsx.yml), and [configured scan regressions](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/integration/matcher-regressions.test.mjs) cover asynchronous headers with and without comments, the full range of the ordinary loop, nested loops, and excluded test files.

## Limitation review

**Limitation review verdict** · Changes required · 27 December 2026

| Limitation | Disposition | Follow-up |
| --- | --- | --- |
| The ordinary `for…of` inventory also reports `for await` loops. | Fix in AST-Grep · confirmed defect | Exclude the loop header’s `await` token. Test full ranges for ordinary loops, including a destructured binding, `await` in the body and an identifier named `await`. Cover a comment before the asynchronous header token, nested owners and excluded paths in both parsers. |
| A loop does not prove indexing, length or repeated iteration is unnecessary. | SKILL | In the SKILL, search every reference and caller for indexing, length, array methods, mutation and repeated traversal. Temporarily use `Iterable<T>` and run the owning TypeScript project and caller tests. Exercise one-shot generator and array inputs twice and verify iteration counts, side effects and order. |
| Grouped iterable and array-union annotations are deliberate structural exclusions. Direct array annotations are the current covered form. | Document | Document the direct identifier and immediate declaration body requirements, and list T[], readonly T[], `Array<T>` and `ReadonlyArray<T>`. Keep a guarded optional array as a positive and grouped iterable, grouped or union type, and nested-body controls as intentional exclusions. |

The structured review records fixtures, diagnostic ranges and the decisions from both review passes. [Review evidence](../review-results.json)

## Repair verification

**Repair review verdict** · Approved with limitations

Direct loops over the written array parameter accept let, var, destructuring, existing targets and guarded optional parameters. Grouped iterable, array unions, and loops outside the immediate owner body remain outside the rule.

14 original reproducer checks passed. 8 fresh Sol probes. [TypeScript cases](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/tests/typescript/ts-refinement-066-03.yml) · [Tsx cases](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/tests/tsx/ts-refinement-066-03-tsx.yml)


## Follow-up evidence · direct owner array shapes

The ordinary loop must appear directly in the owning function body, with a direct identifier for the array parameter in the iterable position. The covered written annotations are `T[]`, `readonly T[]`, `Array<T>` and `ReadonlyArray<T>`. A guarded optional array and `Entry[][]` both report in the TypeScript and TSX fixtures.

Parenthesized types, unions, grouped iterable expressions such as `of (values)`, and nested-body loops stay quiet. Use the [control-flow evidence](https://github.com/skyjaflaum/dev/blob/main/.agents/skills/typescript-worker-refinement/references/control-flow.md#ts-06603--iteration-does-not-establish-an-iterable-contract) to check repeated traversal and caller operations before widening to `Iterable<T>`.

## Original independent review

**Independent verdict** · Changes required · [Review method](../index.md#independent-review)

- **07-A · Changes required**. The immediate function-body and same-name tests behaved as designed, but the literal const pattern, ITEM identifier constraint and required_parameter filter omit direct for-of loops with ordinary syntactic variants covered by the published description. Both parsers missed let, const destructuring and a guarded optional array parameter.
  `ts-refinement-066-03` (8 fresh probes), `ts-refinement-066-03-tsx` (8 fresh probes).
- **07-B · Changes required**. Both grammars match a direct loop with a simple const iteration variable, and both miss equivalent direct loops with a let or predeclared iteration variable. The design and detection description describe direct for-of over the captured array parameter without that restriction.
  `ts-refinement-066-03` (11 fresh probes), `ts-refinement-066-03-tsx` (11 fresh probes).

**Adjudication · ADJ-04**. The design calls for a direct for-of loop over the captured array parameter. The matcher additionally requires a literal const and a simple loop binding identifier, omitting ordinary in-scope forms in both parsers. Its required-parameter filter also misses a guarded optional array with a direct annotation and direct traversal.

**Independent findings**

- Both parsers reported the full const loop in the immediate function body, including a function that subsequently reads rows.length. Nested loops and for-in remained quiet.
- Direct let, var, predeclared assignment and const destructuring loops compiled and produced no hint. Loop variable syntax is independent of whether the right-hand side is the captured array parameter.
- The guarded optional array compiled and produced no hint. Grouped-array and grouped-operand spellings compiled and stayed quiet under the direct type-node and right-operand gates. The design uses a direct identifier and canonical written type forms, so grouping behavior is a spelling boundary to document.

**Catalog verdict** · Approved with limitations · [Review method](../index.md#review-method)

The parameter can occur after other arguments. Mutable and readonly array spellings are supported.

Related design guidance · [TS-066](../../typescript/partial.md#ts-066)

**Where judgment is needed**

A loop alone cannot show that indexing, length or repeated iteration is unnecessary.

## Running the check

`npm run ast-grep:partial` enables this check at `hint` for that run. The YAML defaults to `off`.

> Review whether this array parameter only needs Iterable.

The [authored-source filters](../index.md#file-scope) apply under `workers/` and `packages/`.

## Examples

### Matches

````ts
function emit(values: readonly Entry[]) { for (const value of values) publish(value) }
````

The primary snapshot highlights `for (const value of values) publish(value)`.

### Alternative

````ts
function emit(values: Iterable<Entry>) { for (const value of values) publish(value) }
````

### Outside this check

````ts
function emit(values: ReadonlyArray<Entry>) { for (const value in values) publish(value) }
````

## Responding to a finding

Consider `Iterable<T>` when a single traversal suffices. Check callers and every reference first.

This check supplies no `rewrite`, `transform` or `fix`.

## Implementation and evidence

**Rule types** · Atomic · Relational · Composite

| Parser and rule | Native test | Snapshot | Matches | Nonmatches |
| --- | --- | --- | ---: | ---: |
| TypeScript · [`ts-refinement-066-03`](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/rules/typescript/lint/ts-refinement-066-03.yml) | [Cases](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/tests/typescript/ts-refinement-066-03.yml) | [Ranges](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/tests/__snapshots__/ts-refinement-066-03-snapshot.yml) | 9 | 7 |
| TSX · [`ts-refinement-066-03-tsx`](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/rules/tsx/lint/ts-refinement-066-03-tsx.yml) | [Cases](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/tests/tsx/ts-refinement-066-03-tsx.yml) | [Ranges](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/tests/__snapshots__/ts-refinement-066-03-tsx-snapshot.yml) | 9 | 7 |

Integration tests · [Partial](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/integration/partial.test.mjs)

Counts refer to snippets, which can contain several matches. The [verification record](../index.md#verification) separates local tests from the historical batch results.
