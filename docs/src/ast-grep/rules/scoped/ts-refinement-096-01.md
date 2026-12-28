# Scalar sentinel returns

[Rule catalog](../index.md) · [TS-096.01](../../typescript/partial.md#ts-096-01) · [Review data](../review-results.json)

`ts-refinement-096-01` · **Partial AST-Grep** · Project-specific checks · TypeScript / TSX

Report a written sentinel return of the designated scalar type through transparent parentheses on the value or the annotation. Keep the nearest callable boundary.

## Limitation review

**Latest verdict** · Approved with limitations · 27 December 2026

| Limitation | Disposition | Follow-up |
| --- | --- | --- |
| Zero and empty string may be legitimate values. Written literal matching cannot determine intent. | SKILL | Review the function contract and callers. Test a successful zero or empty result beside the actual missing or failure case before changing the return design. |
| Named constants, inferred returns and union annotations escape direct literal plus written scalar search. Nested callable returns have a different owner. | Document | Show the direct scalar sentinel and a named constant, and illustrate both a separately eligible inner callable and a return that cannot inherit the outer callable's type. |

The structured review records fixtures, diagnostic ranges and the decisions from both review passes. [Review evidence](../review-results.json)

## Repair verification

**Repair review verdict** · Approved with limitations

Grouped sentinel values and grouped scalar annotations match exactly on the configured return. Union annotations and nested callable returns are excluded.

6 original reproducer checks passed. 8 fresh Sol probes. [TypeScript cases](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/tests/typescript/ts-refinement-096-01.yml) · [Tsx cases](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/tests/tsx/ts-refinement-096-01-tsx.yml)

## Original independent review

**Independent verdict** · Changes required · [Review method](../index.md#independent-review)

- **11-A · Changes required**. Both grammars report direct sentinel returns in the correct callable, but omit the same sentinel when parentheses group it or the written scalar annotation. The published predicate does not qualify its claim with those exclusions.
  `ts-refinement-096-01` (10 fresh probes), `ts-refinement-096-01-tsx` (10 fresh probes).
- **11-B · Changes required**. Numeric and quoted empty-string sentinels are found in the configured owning function, but transparent parentheses around a scalar annotation or returned literal silently suppress a match in both parsers. The published written scalar requirement and original same-value contract include these forms.
  `ts-refinement-096-01` (13 fresh probes), `ts-refinement-096-01-tsx` (13 fresh probes).

**Adjudication · ADJ-07**. Both parsers miss an otherwise qualifying sentinel return when parentheses group the literal or the explicit scalar return type. The design requires the literal and written scalar pairing within the owning declaration, and grouping preserves both.

**Independent findings**

- Direct numeric markers match the whole return statement in the enrolled file. Returns from a nested callback stay quiet.
- Grouped numeric and empty-string expressions and a grouped number annotation each evade the immediate pattern or field predicate.

**Catalog verdict** · Approved with limitations · [Review method](../index.md#review-method)

A nested function returning the same literal has a different owner.

Related design guidance · [TS-096](../../typescript/partial.md#ts-096)

**Where judgment is needed**

Zero and the empty string can be valid results. Named constants and inferred returns may escape the search.

## Running the check

The YAML defaults to `off`. Run `npm run ast-grep:partial:scoped` after enrollment or preview the example at `info`. See the [Partial policy guide](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/README.md#partial-checks).

> Review scalar sentinel returns in configured parsers.

The example targets `workers/example--api/src/lookup.{ts,tsx,mts,cts}`.

To preview this policy in the configured paths, run the following from the repository root.

````sh
./node_modules/.bin/ast-grep scan --filter '^(ts-refinement-096-01|ts-refinement-096-01-tsx)$' --info=ts-refinement-096-01 --info=ts-refinement-096-01-tsx
````

## Examples

### Matches

A direct scalar sentinel return can be reported. A named constant return such as `return MISSING` stays quiet. An independently eligible inner function with a direct sentinel return is reported within its own callable, even when the outer function has a numeric return annotation; the outer return is not inferred from the inner one.

````ts
function parseCount(s: string): number { if (invalid(s)) return -1; return count(s) }
````

The primary snapshot highlights `return -1;`.

### Alternative

````ts
function findJob(): Job | undefined { return undefined }
````

### Outside this check

````ts
function parseCount(s: string): number { function nested() { return -1 } return 10 }
````

## Responding to a finding

Inspect callers for special-value tests before introducing an explicit absence case or tagged result.

This check supplies no `rewrite`, `transform` or `fix`.

Reusable profiles are tracked in [#41 · Project path enrollment profiles](https://github.com/skyjaflaum/dev/issues/41).

## Implementation and evidence

**Rule types** · Atomic · Relational · Composite · Utility

Shared predicates · [`callable-boundary`](../utilities.md#callable-boundary)

Local predicates · `configured-lookup` · `number-return-type` · `numeric-sentinel` · `string-return-type` · `string-sentinel`

| Parser and rule | Native test | Snapshot | Matches | Nonmatches |
| --- | --- | --- | ---: | ---: |
| TypeScript · [`ts-refinement-096-01`](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/rules/typescript/scoped/ts-refinement-096-01.yml) | [Cases](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/tests/typescript/ts-refinement-096-01.yml) | [Ranges](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/tests/__snapshots__/ts-refinement-096-01-snapshot.yml) | 8 | 7 |
| TSX · [`ts-refinement-096-01-tsx`](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/rules/tsx/scoped/ts-refinement-096-01-tsx.yml) | [Cases](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/tests/tsx/ts-refinement-096-01-tsx.yml) | [Ranges](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/tests/__snapshots__/ts-refinement-096-01-tsx-snapshot.yml) | 8 | 7 |

Integration tests · [Partial](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/integration/partial.test.mjs)

Counts refer to snippets, which can contain several matches. The [verification record](../index.md#verification) separates local tests from the historical batch results.
