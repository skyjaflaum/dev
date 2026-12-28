# Broad string parameter in a literal switch

[Rule catalog](../index.md) · [TS-402.02](../../typescript/partial.md#ts-402-02) · [TS-091.01](../../typescript/partial.md#ts-091-01) · [Review data](../review-results.json)

`ts-refinement-402-02` · **Partial AST-Grep** · Opt-in searches · TypeScript / TSX

Review literal switches in a named function body when the discriminant has the same written name as a string parameter. The matcher compares spellings. A switch in a parameter initializer falls outside the search.

## Limitation review

**Latest verdict** · Approved with limitations · 27 December 2026

| Limitation | Disposition | Follow-up |
| --- | --- | --- |
| Only nearest function declaration own required direct string parameter and switch in body. Arrows, methods, function expressions, generators, optional parameter and inherited nested callable are excluded. | Document | Keep nested body, defaulted parameter, parameter-initializer switch and alternate callable owners as separate controls. Describe an owning function declaration body and its written parameter. |
| Bare discriminant and at least two direct string case nodes required. Extra grouping, assertions, aliases, template cases and lookup dispatch are missed. Duplicates can satisfy count. | Document | Describe a bare discriminant and at least two direct string case nodes. Distinct cooked modes, assertion or grouping forms, and lookup dispatch need separate consideration. |
| Spelling can match shadowed identifier. Default or non-string branches can intentionally handle open input and aliases hide closed domains. | Type-aware tooling | Clarify the short rule title or opening description to avoid implying semantic binding. Retain compiler-valid symbol-identity controls with identical case text and equal selector types. |
| A broad string parameter may intentionally retain a default branch for unknown inputs. Narrowing is a semantic policy decision beyond case syntax. | SKILL | Check producer boundaries, exercise a known case and unknown input, and confirm intended fallback behavior before proposing a literal union. |

The structured review records fixtures, diagnostic ranges and the decisions from both review passes. [Review evidence](../review-results.json)

## Repair verification

**Repair review verdict** · Approved with limitations

The switch belongs to the nearest named function declaration body. The direct string parameter and at least two written string cases remain mandatory. Parameter initializers and nested callable inheritance are excluded.

16 original reproducer checks passed. 8 fresh Sol probes. [TypeScript cases](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/tests/typescript/ts-refinement-402-02.yml) · [Tsx cases](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/tests/tsx/ts-refinement-402-02-tsx.yml)

## Original independent review

**Independent verdict** · Changes required · [Review method](../index.md#independent-review)

- **20-A · Changes required**. The predicate correctly correlates a bare discriminant with a written required string parameter and counts direct string-literal case children. Its callable boundary behaves as intended. The rule nevertheless reports a switch in a class static block evaluated as a default parameter initializer, outside the owning function body required by TS-091.01.
  `ts-refinement-402-02` (12 fresh probes), `ts-refinement-402-02-tsx` (12 fresh probes).
- **20-B · Changes required**. The direct declared-function heuristic works and reports the entire switch. Both parsers miss a plain parameter reference with one layer of extra parentheses. They also miss the same switch in arrows, methods and function expressions that declare the parameter themselves. The intent and published detector describe switches in the declaring function without stating either restriction.
  `ts-refinement-402-02` (14 fresh probes), `ts-refinement-402-02-tsx` (14 fresh probes).

**Adjudication · ADJ-13**. TS-091.01 explicitly limits the switch to the owning function body. Both parsers report a switch in a class static block inside a default parameter initializer. The nearest callable is correct, but the route to that declaration passes through its parameters field. The separate misses for redundant grouping and alternate callable owners reveal narrower coverage than the published description communicates.

**Independent findings**

- The rule selects a switch_statement, captures a bare name in its parenthesized value and counts direct string-valued switch_case children. The diagnostic owns the whole switch.
- The inside predicate compares a directly written string-typed identifier in the owning function declaration’s parameters field, but places no constraint on which field contains the switch. The initializer and in-body controls reproduce the difference in TypeScript and TSX.
- The callable-boundary utility stops an outer parameter from supplying a hit in nested arrows, methods and declarations. A nested function declaration can still qualify using its own parameter.
- Redundant discriminant grouping introduces a nested parenthesized_expression that the direct capture cannot correlate to the parameter identifier. Arrows, methods, function expressions and generator declarations stop traversal correctly but cannot themselves satisfy the function_declaration owner. Those are verified search coverage boundaries, distinct from the explicit body-scope violation.
- A defaulted string-typed parameter can match because it remains a required_parameter node. An optional parameter, asserted discriminant or same spelling in another binding is handled only syntactically. The same-spelling shadowing hit is the documented limitation.
- With both rules enabled, TS-091.02 reports the separate subscript expression in the same example. Its range does not duplicate the switch range.

**Catalog verdict** · Approved with limitations · [Review method](../index.md#review-method)

The cases can straddle a default arm. A switch over a different variable stays outside the check.

Related design guidance · [TS-091](../../typescript/partial.md#ts-091) · [TS-402](../../typescript/partial.md#ts-402)

**What changed**

The shared TS-091.01 and TS-402.02 check now considers later parameters and stops at the owning callable.

**Where judgment is needed**

A fallback may intentionally handle an open set of external values. Type aliases can hide closed domains.

## Running the check

`npm run ast-grep:partial:search` enables this check at `info` for that run. The YAML defaults to `off`.

> Review broad string parameters dispatched by literal cases.

The [authored-source filters](../index.md#file-scope) apply under `workers/` and `packages/`.

## Defaulted owner and switch syntax

A direct required `mode: string = "a"` formal qualifies when the switch is in its function body. The same two cases inside an inherited arrow body are quiet. A duplicate direct string case pair is a positive syntactic count. A grouped selector and a template-literal case paired with a string case are separate quiet controls. These are lexical findings; duplicate labels do not establish distinct domain values.

## Examples

### Matches

````ts
function run(mode: string) { switch (mode) { case "full": return 1; case "delta": return 2 } }
````

The primary snapshot highlights `switch (mode) { case "full": return 1; case "delta": return 2 }`.

### Alternative

````ts
function run(mode: 'full' | 'delta') { switch (mode) { case 'full': return 1; case 'delta': return 2 } }
````

### Outside this check

````ts
function run(mode: string) { switch (other) { case "full": return 1; case "delta": return 2 } }
````

## Responding to a finding

Adopt a literal union only for a closed domain. Validate external strings before treating them as domain values.

This check supplies no `rewrite`, `transform` or `fix`.

## Implementation and evidence

**Rule types** · Atomic · Relational · Composite · Utility

Shared predicates · [`callable-boundary`](../utilities.md#callable-boundary)

Local predicates · `literal-switch-parameter`

| Parser and rule | Native test | Snapshot | Matches | Nonmatches |
| --- | --- | --- | ---: | ---: |
| TypeScript · [`ts-refinement-402-02`](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/rules/typescript/search/ts-refinement-402-02.yml) | [Cases](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/tests/typescript/ts-refinement-402-02.yml) | [Ranges](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/tests/__snapshots__/ts-refinement-402-02-snapshot.yml) | 7 | 11 |
| TSX · [`ts-refinement-402-02-tsx`](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/rules/tsx/search/ts-refinement-402-02-tsx.yml) | [Cases](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/tests/tsx/ts-refinement-402-02-tsx.yml) | [Ranges](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/tests/__snapshots__/ts-refinement-402-02-tsx-snapshot.yml) | 7 | 11 |

Integration tests · [Partial](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/integration/partial.test.mjs)

Counts refer to snippets, which can contain several matches. The [verification record](../index.md#verification) separates local tests from the historical batch results.
