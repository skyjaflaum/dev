# Directly exported `Promise<any>` return

[Rule catalog](../index.md) · [TS-010.01](../../typescript/partial.md#ts-010-01) · [Review data](../review-results.json)

`ts-refinement-010-01` · **Partial AST-Grep** · Advisory lint · TypeScript / TSX

Find directly exported named function declarations whose explicit return is the unqualified `Promise<any>`.

## Review result

**Independent verdict** · Approved with limitations · [Review method](../index.md#independent-review)

- **06-A · Approved with limitations**. The published `Promise<any>` form works for named function implementations directly owned by an export statement, with default exports and nested argument shapes excluded. The function_declaration boundary omits valid overloaded and ambient signatures, and lexical Promise may be a local generic.
  `ts-refinement-010-01` (9 fresh probes), `ts-refinement-010-01-tsx` (9 fresh probes).
- **06-B · Approved with limitations**. Both parsers implement the published direct named function implementation with an unqualified exact single-argument `Promise<any>` return. Direct any is a deliberate narrower published scope and already has a default owner. Symbol resolution and other public return syntax remain outside the advisory.
  `ts-refinement-010-01` (10 fresh probes), `ts-refinement-010-01-tsx` (11 fresh probes).

**Independent findings**

- The direct declaration field and return_type field exclude body annotations and references. The direct generic name and single substantive type argument are bounded structurally. Comment nodes are excluded from the positional argument count. Both parsers observed these boundaries. No metavariables or utility dependencies apply.
- TS-010.01 originally mentions bare : any alongside `Promise<any>`. The implemented narrower check deliberately leaves the bare return form to TS-133.01, verified at the any token in both grammars. TS-158.01 independently owns the Promise type argument token, and TS-051.02 can diagnose non-async Promise-returning functions for a different reason.
- A compiler-valid overload snippet exposes `Promise<any>` in a signature while the implementation declares `Promise<unknown>`; neither variant reports it. The AST shapes explain the omission. This is a scope qualification for the function_declaration design.
- The immediate declaration and return_type fields keep body tokens and nested local functions out. The generic name, direct argument and second named non-comment check separate exactly one argument from nested or expanded arguments. Whole-export spans are correct.

**Catalog verdict** · Approved with limitations · [Review method](../index.md#review-method)

A bare `any` return belongs to TS-133.01. This check is limited to the immediate promise argument.

Related design guidance · [TS-010](../../typescript/partial.md#ts-010)

**Where judgment is needed**

Inferred returns, aliases, arrow functions and re-exports require examination of the public declaration.

## Running the check

`npm run ast-grep:partial` enables this check at `info` for that run. The YAML defaults to `off`.

> Review this direct exported function return annotation for any.

The [authored-source filters](../index.md#file-scope) apply under `workers/` and `packages/`.

## Examples

### Matches

````ts
export async function loadJob(): Promise<any> { return readJob() }
````

### Alternative

````ts
export function f(): Promise<Job> { return run() }
````

### Outside this check

````ts
export function f(): any { return raw }
````

## Responding to a finding

Give the promise a concrete value type or return `Promise<unknown>` and narrow at use sites.

This check supplies no `rewrite`, `transform` or `fix`.

## Implementation and evidence

**Rule types** · Atomic · Relational · Composite

| Parser and rule | Native test | Snapshot | Matches | Nonmatches |
| --- | --- | --- | ---: | ---: |
| TypeScript · [`ts-refinement-010-01`](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/rules/typescript/lint/ts-refinement-010-01.yml) | [Cases](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/tests/typescript/ts-refinement-010-01.yml) | [Ranges](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/tests/__snapshots__/ts-refinement-010-01-snapshot.yml) | 2 | 7 |
| TSX · [`ts-refinement-010-01-tsx`](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/rules/tsx/lint/ts-refinement-010-01-tsx.yml) | [Cases](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/tests/tsx/ts-refinement-010-01-tsx.yml) | [Ranges](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/tests/__snapshots__/ts-refinement-010-01-tsx-snapshot.yml) | 2 | 7 |

Integration tests · [Partial](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/integration/partial.test.mjs)

Counts refer to snippets, which can contain several matches. The [verification record](../index.md#verification) separates local tests from the historical batch results.
