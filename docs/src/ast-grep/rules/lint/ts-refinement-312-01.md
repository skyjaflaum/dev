# Mutable array parameter candidate

[Rule catalog](../index.md) · [TS-312.01](../../typescript/partial.md#ts-312-01) · [Review data](../review-results.json)

`ts-refinement-312-01` · **Partial AST-Grep** · Advisory lint · TypeScript / TSX

Review an array annotation on a direct, non-rest parameter of an exported function or generator. Include inline default function and generator values.

## Limitation review

**Historical verdict** · Approved with limitations · 27 December 2026

| Limitation | Disposition | Follow-up |
| --- | --- | --- |
| The advisory misses parenthesized default-exported functions and parenthesized mutable array annotations. | Resolved · covered by current fixtures | Recursive immediate-parenthesis handling for the direct default export value and the written array type; nested function bodies and all listed exclusions remain quiet in both parsers. |
| Body can mutate array through aliases or calls, so a readonly recommendation is not established by this match. | Type-aware tooling | Compile the owning project and downstream callers with a trial readonly parameter. Follow aliases and typed callee calls; retain clean read-only, mutable-callee, alias-write and mutable-caller controls. Check assertions and external boundaries for runtime mutation that the compiler cannot establish. See the [readonly parameter alias and caller procedure](https://github.com/skyjaflaum/dev/blob/main/.agents/skills/typescript-worker-refinement/references/contracts.md#readonly-parameter-aliases-and-callers). |

The structured review records fixtures, diagnostic ranges and the decisions from both review passes. [Review evidence](../review-results.json)

## Repair verification

**Historical repair review verdict** · Approved with limitations

Direct exported function and generator formals, including anonymous defaults and optional parameters, are checked for the direct written array shape. Rest parameters and nested callback formals are excluded. Grouped export values or array annotations remain outside this shape.

6 original reproducer checks passed. 10 fresh Sol probes. [TypeScript cases](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/tests/typescript/ts-refinement-312-01.yml) · [Tsx cases](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/tests/tsx/ts-refinement-312-01-tsx.yml)

## Current verification

**28 December 2026**

The grouped-value and grouped-array gaps are covered. Parentheses recurse only along immediate parenthesized-expression ancestors to the export value and immediate parenthesized-type children to the written array type. Nested functions, including nested generators in a grouped default export, remain excluded.

The focused TypeScript and TSX native fixtures now have 15 positive and 14 negative snippets each. The integration regression checks unique findings, full UTF-8 parameter byte spans, hint severity, default-off behavior and excluded test paths. [TypeScript cases](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/tests/typescript/ts-refinement-312-01.yml) · [TSX cases](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/tests/tsx/ts-refinement-312-01-tsx.yml)

## Original independent review

**Independent verdict** · Changes required · [Review method](../index.md#independent-review)

- **09-A · Changes required**. The rule correctly isolates immediate mutable annotations on named, directly exported ordinary function implementations. It misses anonymous default-exported functions and directly exported generators in both grammars, contrary to the stated directly exported function scope.
  `ts-refinement-312-01` (12 fresh probes), `ts-refinement-312-01-tsx` (12 fresh probes).
- **09-B · Changes required**. The rule promises directly exported function candidates and correctly selects immediate writable array annotations for the ordinary named declaration form. It misses both exported generator declarations and anonymous default-exported ordinary functions in TypeScript and Tsx. The CST confirms the fixed owner kind and export field are responsible.
  `ts-refinement-312-01` (12 fresh probes), `ts-refinement-312-01-tsx` (12 fresh probes).

**Adjudication · ADJ-05**. The declared directly exported function contract includes generator declarations and anonymous default functions. Both grammars miss those forms, including an anonymous default generator.

**Independent findings**

- Direct named and named default ordinary declarations reported the parameter spans. Anonymous default ordinary functions parse as export_statement.value function_expression, named exported generators as export_statement.declaration generator_function_declaration, and anonymous default generators as export_statement.value generator_function.
- The configured rule requires function_declaration in export_statement.declaration. The negative controls for an export list, an exported arrow binding, a rest parameter and a nested callback annotation were quiet.

**Catalog verdict** · Approved with limitations · [Review method](../index.md#review-method)

A readonly array parameter is outside the mutable forms. A rest binding is treated separately.

Related design guidance · [TS-312](../../typescript/partial.md#ts-312)

**Where judgment is needed**

The body may write through an alias or pass the array to a mutating callee.

## Running the check

`npm run ast-grep:partial` enables this check at `hint` for that run. The YAML defaults to `off`.

> Consider a readonly parameter if this function and its callees only read the array.

The [authored-source filters](../index.md#file-scope) apply under `workers/` and `packages/`.

## Examples

### Matches

````ts
export function optional(ids?: string[]) {}
````

The primary snapshot highlights `ids?: string[]`.

### Alternative

````ts
export function optional(ids?: readonly string[]) {}
````

### Outside this check

````ts
export function no1(ids: readonly string[]) { return ids.length }
````

## Responding to a finding

Inspect all uses in the owning TypeScript project and its downstream callers before changing a parameter. Trial a readonly parameter, follow local aliases and typed callees, and check whether mutable callers still type-check. An assertion or external boundary can hide runtime mutation from the compiler. Follow the [alias and caller review procedure](https://github.com/skyjaflaum/dev/blob/main/.agents/skills/typescript-worker-refinement/references/contracts.md#readonly-parameter-aliases-and-callers) before treating this advisory as evidence for a readonly signature.

This check supplies no `rewrite`, `transform` or `fix`.

## Implementation and evidence

**Rule types** · Atomic · Relational · Composite

| Parser and rule | Native test | Snapshot | Matches | Nonmatches |
| --- | --- | --- | ---: | ---: |
| TypeScript · [`ts-refinement-312-01`](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/rules/typescript/lint/ts-refinement-312-01.yml) | [Cases](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/tests/typescript/ts-refinement-312-01.yml) | [Ranges](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/tests/__snapshots__/ts-refinement-312-01-snapshot.yml) | 14 | 15 |
| TSX · [`ts-refinement-312-01-tsx`](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/rules/tsx/lint/ts-refinement-312-01-tsx.yml) | [Cases](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/tests/tsx/ts-refinement-312-01-tsx.yml) | [Ranges](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/tests/__snapshots__/ts-refinement-312-01-tsx-snapshot.yml) | 14 | 15 |

Integration tests · [Partial](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/integration/partial.test.mjs)

Counts refer to snippets, which can contain several matches. The [verification record](../index.md#verification) separates local tests from the historical batch results.
