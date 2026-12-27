# Mutable array parameter candidate

[Rule catalog](../index.md) · [TS-312.01](../../typescript/partial.md#ts-312-01) · [Review data](../review-results.json)

`ts-refinement-312-01` · **Partial AST-Grep** · Advisory lint · TypeScript / TSX

Review an array annotation on a direct, non-rest parameter of an exported function or generator. Include inline default function and generator values.

## Limitation review

**Latest verdict** · Approved with limitations · 27 December 2026

| Limitation | Disposition | Follow-up |
| --- | --- | --- |
| The advisory misses parenthesized default-exported functions and parenthesized mutable array annotations. | Fix in AST-Grep · coverage expansion | Unwrap only parentheses on direct function or generator exports and on written mutable array types. Snapshot the full parameter and preserve the exclusions for readonly types, unions, rest parameters, arrows, nested methods and call wrappers in both parsers. |
| Body can mutate array through aliases or calls, so a readonly recommendation is not established by this match. | Type-aware tooling | Use the owning TypeScript project and its downstream callers with a trial readonly parameter. Follow local aliases and typed consumer calls, retaining one read-only consumer, one mutable consumer and one direct alias mutation in the proof. Check for runtime mutation hidden by assertions or external code. |

The structured review records fixtures, diagnostic ranges and the decisions from both review passes. [Review evidence](../review-results.json)

## Repair verification

**Repair review verdict** · Approved with limitations

Direct exported function and generator formals, including anonymous defaults and optional parameters, are checked for the direct written array shape. Rest parameters and nested callback formals are excluded. Grouped export values or array annotations remain outside this shape.

6 original reproducer checks passed. 10 fresh Sol probes. [TypeScript cases](../../../../../.github/config/ast-grep/tests/typescript/ts-refinement-312-01.yml) · [Tsx cases](../../../../../.github/config/ast-grep/tests/tsx/ts-refinement-312-01-tsx.yml)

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

Inspect all uses. Prefer readonly access when the implementation and its callees need no mutation.

This check supplies no `rewrite`, `transform` or `fix`.

## Implementation and evidence

**Rule types** · Atomic · Relational · Composite

| Parser and rule | Native test | Snapshot | Matches | Nonmatches |
| --- | --- | --- | ---: | ---: |
| TypeScript · [`ts-refinement-312-01`](../../../../../.github/config/ast-grep/rules/typescript/lint/ts-refinement-312-01.yml) | [Cases](../../../../../.github/config/ast-grep/tests/typescript/ts-refinement-312-01.yml) | [Ranges](../../../../../.github/config/ast-grep/tests/__snapshots__/ts-refinement-312-01-snapshot.yml) | 8 | 6 |
| TSX · [`ts-refinement-312-01-tsx`](../../../../../.github/config/ast-grep/rules/tsx/lint/ts-refinement-312-01-tsx.yml) | [Cases](../../../../../.github/config/ast-grep/tests/tsx/ts-refinement-312-01-tsx.yml) | [Ranges](../../../../../.github/config/ast-grep/tests/__snapshots__/ts-refinement-312-01-tsx-snapshot.yml) | 8 | 6 |

Integration tests · [Partial](../../../../../.github/config/ast-grep/integration/partial.test.mjs)

Counts refer to snippets, which can contain several matches. The [verification record](../index.md#verification) separates local tests from the historical batch results.
