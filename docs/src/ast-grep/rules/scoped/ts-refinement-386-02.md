# Inline object-style Worker contract

[Rule catalog](../index.md) · [TS-386.02](../../typescript/strong.md#ts-386-02) · [Review data](../review-results.json)

`ts-refinement-386-02` · **Strong AST-Grep** · Project-specific checks · TypeScript / TSX

Find an inline default-exported object without the configured outer `satisfies ExportedHandler<Env>` contract. The matcher allows one level of grouping around the exported value and one independently around the object operand. The contract must use the direct configured generic type.

## Review result

**Independent verdict** · Approved with limitations · [Review method](../index.md#independent-review)

- **05-A · Approved**. The export value field and immediate-child utility checks reach only the inline object or an explicitly allowed grouped object. The contextual generic type check accepts the enrolled environment spelling and rejects adjacent or nested contract spellings. The two parser variants agree on range, explicit activation and exclusions.
  `ts-refinement-386-02` (11 fresh probes), `ts-refinement-386-02-tsx` (11 fresh probes).
- **05-B · Approved with limitations**. Both parsers identify the unchecked export statement and distinguish its direct object and satisfies targets. The enrollment tests show this is a workable spelling policy for named entry modules, subject to project enrollment, the written environment type, and the compiler check.
  `ts-refinement-386-02` (9 fresh probes), `ts-refinement-386-02-tsx` (10 fresh probes).

**Adjudication · ADJ-03**. Both variants enforce the enrolled spelling policy at the inline default export. A grouped right-hand contract type also compiles successfully and still produces a hint. The hint expresses the configured spelling, while the compiler separately checks conformance to the resolved Worker type.

**Independent findings**

- Enrolling only entry*.{ts,tsx} with environment type Bindings produced four exact export-statement hints per parser for the bare object, the parenthesized right-hand type, the Env spelling and the inner property contract. Both unenrolled runs and both search runs had zero findings from this rule.
- The export value and object operand each allow one level of grouping. Grouping the right-hand type still fails the literal generic-type check. Identifier and class exports, twice-grouped operands and unenrolled paths stayed outside scope.
- The synthetic handler compiled with the direct contract and with the grouped right-hand type. Its wrong return type produced TS2322 in both source grammars.

**Catalog verdict** · Approved with limitations · [Review method](../index.md#review-method)

An inner object with the expected clause does not check the exported value. The example uses `Env` and enrollment can supply a different environment identifier.

Related design guidance · [TS-386](../../typescript/partial.md#ts-386)

**Where judgment is needed**

A separately typed variable, a class, a helper or an assertion needs its own review. The compiler determines whether the handler actually conforms.

## Running the check

The YAML defaults to `off`. The [sample enrollment](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/examples/enrollments.json) uses `hint`. Select the project files and severity in the [enrollment configuration](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/enrollments.json), then run `npm run ast-grep:lint:scoped`.

> Check this inline handler with `satisfies ExportedHandler<Env>`.

The example targets `workers/example--api/src/index.{ts,tsx,mts,cts}`.

## Examples

### Matches

````ts
export default { fetch() {} }
````

### Alternative

````ts
export default { fetch() { return new Response() } } satisfies ExportedHandler<Env>
````

### Outside this check

````ts
export default handler
````

## Responding to a finding

Check the inline object with `satisfies` and the generated environment type. Run the Worker type check before changing an entrypoint.

This check supplies no `rewrite`, `transform` or `fix`.

Reusable profiles are tracked in [#41 · Project path enrollment profiles](https://github.com/skyjaflaum/dev/issues/41).

## Implementation and evidence

**Rule types** · Atomic · Relational · Composite · Utility

Local predicates · [`handler-contract`](../utilities.md#ts-refinement-386-02-handler-contract) · [`unchecked-object`](../utilities.md#ts-refinement-386-02-unchecked-object)

| Parser and rule | Native test | Snapshot | Matches | Nonmatches |
| --- | --- | --- | ---: | ---: |
| TypeScript · [`ts-refinement-386-02`](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/rules/typescript/scoped/ts-refinement-386-02.yml) | [Cases](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/tests/typescript/ts-refinement-386-02.yml) | [Ranges](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/tests/__snapshots__/ts-refinement-386-02-snapshot.yml) | 5 | 7 |
| TSX · [`ts-refinement-386-02-tsx`](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/rules/tsx/scoped/ts-refinement-386-02-tsx.yml) | [Cases](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/tests/tsx/ts-refinement-386-02-tsx.yml) | [Ranges](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/tests/__snapshots__/ts-refinement-386-02-tsx-snapshot.yml) | 5 | 7 |

Integration tests · [Scans](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/integration/scans.test.mjs) · [Enrollments](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/integration/enrollments.test.mjs) · [Enrollment validation](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/integration/enrollment-validation.test.mjs)

Counts refer to snippets, which can contain several matches. The [verification record](../index.md#verification) separates local tests from the historical batch results.
