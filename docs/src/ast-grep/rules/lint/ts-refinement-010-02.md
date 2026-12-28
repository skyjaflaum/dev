# Broad function annotations

[Rule catalog](../index.md) · [TS-010.02](../../typescript/partial.md#ts-010-02) · [Review data](../review-results.json)

`ts-refinement-010-02` · **Partial AST-Grep** · Advisory lint · TypeScript / TSX

Find an unqualified `Function` type directly inside an annotation.

## Review result

**Independent verdict** · Approved with limitations · [Review method](../index.md#independent-review)

- **06-A · Approved with limitations**. Both variants select the exact Function type_identifier and require its immediate parent to be type_annotation. A local callable alias named Function still receives the hint, making name-resolution and usage context material.
  `ts-refinement-010-02` (5 fresh probes), `ts-refinement-010-02-tsx` (5 fresh probes).
- **06-B · Approved with limitations**. Both grammars precisely locate the bare direct annotation and label only Function. A locally shadowed precise alias is a reproduced limitation of the name-based advisory, and the result can occur in field and return annotations as well as callback parameters.
  `ts-refinement-010-02` (7 fresh probes), `ts-refinement-010-02-tsx` (8 fresh probes).

**Independent findings**

- The neighboring parent relation intentionally does not cross a parenthesized_type or type_arguments node. The exact Function token is the range. There are no captures, utility dependencies or automated changes.
- A precise locally shadowed callable Function triggered the hint in both parsers. The policy would benefit from wording that asks reviewers to verify the symbol first.
- The neighbor-only parent relation prevents type alias definitions, arrays, type predicate targets and JSX tag names from counting as annotations. No multi-capture or shared predicate is needed.
- A configured hint is suitable as opt-in review. Deriving a signature requires evidence from the call sites, so do not attach an automatic fix, rewrite or transform.

**Catalog verdict** · Approved with limitations · [Review method](../index.md#review-method)

This includes callback parameters, properties and return annotations. A nested array element is outside the direct relationship.

Related design guidance · [TS-010](../../typescript/partial.md#ts-010)

**Where judgment is needed**

A declaration can shadow `Function` and the available arguments depend on callers.

## Running the check

`npm run ast-grep:partial` enables this check at `hint` for that run. The YAML defaults to `off`.

> Write a callable signature that describes the arguments and return type.

The [authored-source filters](../index.md#file-scope) apply under `workers/` and `packages/`.

## Examples

### Matches

````ts
function format(transform: Function) {}
````

The primary snapshot highlights `Function`.

### Alternative

````ts
function format(transform: (x: string) => number) {}
````

### Outside this check

````ts
function format(transform: Function[]) {}
````

## Responding to a finding

Describe the parameters and result with a callable signature. Check all implementations against it.

This check supplies no `rewrite`, `transform` or `fix`.

## Implementation and evidence

**Rule types** · Atomic · Relational

| Parser and rule | Native test | Snapshot | Matches | Nonmatches |
| --- | --- | --- | ---: | ---: |
| TypeScript · [`ts-refinement-010-02`](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/rules/typescript/lint/ts-refinement-010-02.yml) | [Cases](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/tests/typescript/ts-refinement-010-02.yml) | [Ranges](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/tests/__snapshots__/ts-refinement-010-02-snapshot.yml) | 4 | 6 |
| TSX · [`ts-refinement-010-02-tsx`](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/rules/tsx/lint/ts-refinement-010-02-tsx.yml) | [Cases](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/tests/tsx/ts-refinement-010-02-tsx.yml) | [Ranges](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/tests/__snapshots__/ts-refinement-010-02-tsx-snapshot.yml) | 4 | 7 |

Integration tests · [Partial](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/integration/partial.test.mjs)

Counts refer to snippets, which can contain several matches. The [verification record](../index.md#verification) separates local tests from the historical batch results.
