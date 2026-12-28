# Constrained type parameter in a single parameter

[Rule catalog](../index.md) · [TS-405.01](../../typescript/partial.md#ts-405-01) · [Review data](../review-results.json)

`ts-refinement-405-01` · **Partial AST-Grep** · Opt-in searches · TypeScript / TSX

Find a supported callable with one constrained type parameter, one written parameter annotated with it and a direct `void` result. Rest and defaulted parameters can match. Review the body, initializer and constraint before changing the signature.

## Review result

**Independent verdict** · Approved with limitations · [Review method](../index.md#independent-review)

- **20-A · Changes required**. The intended simple signature shape is found and handles full function ranges. The released example description can be read to include defaults, but the design asks for a simple signature with a single parameter use. The current smart context also matches a parameter initializer that explicitly repeats T in the signature, and the native suite leaves both value-default and type-default behavior unspecified.
  `ts-refinement-405-01` (14 fresh probes), `ts-refinement-405-01-tsx` (14 fresh probes).
- **20-B · Approved with limitations**. The selected function_declaration implements the design’s simple constrained-parameter pattern. Matching positive and rejecting nonmatching type names, extra parameters and non-void results confirms the core useful subset. A hit can still have additional type references or inference requirements, and the catalog should clarify the syntactic shape and parameter count.
  `ts-refinement-405-01` (14 fresh probes), `ts-refinement-405-01-tsx` (14 fresh probes).

**Adjudication · ADJ-13**. The rule implements the design’s declaration-pattern anchor and finds one directly T-annotated value parameter with written bare void. It can report a default whose expression explicitly references T again. The second reference is in implementation syntax, and declaration emit in both grammars retains one T-annotated callable parameter and drops the initializer. The original design already requires human inspection for uses in the bound and body. Expand that inspection to initializers and describe the actual rest and default behavior. This case does not establish a second callable signature occurrence or a mandatory exclusion in the design.

**Independent findings**

- The function_declaration pattern uses the same metavariable in the constrained declaration and direct parameter annotation. Both parsers report the declaration including its body and exclude the export wrapper. Extra value parameters, a different annotation and a generic return are excluded by the demonstrated shape.
- The matcher accepts a rest parameter, a type-parameter default and a value-parameter default. One written value parameter does not guarantee that callers pass exactly one argument. A constrained const type parameter, an optional value parameter, a generic arrow and a parenthesized void return do not match.
- The recursive-bound, initializer and implementation references remain review candidates. TypeScript 5.9.3 emits `export declare function rec<T extends object>(item?: T): void;` from both parser source files when the function implementation declares item: T = {} as T.
- The existing remediation correctly mentions inference and representative calls. The detector needs a more precise description of its search shape, and reviewers need to check initializer references as well as bound and body references.

**Catalog verdict** · Approved with limitations · [Review method](../index.md#review-method)

The pattern requires a direct parameter annotation and explicit void return. A parameter typed directly with the constraint is outside it.

Related design guidance · [TS-405](../../typescript/partial.md#ts-405)

**Where judgment is needed**

Removing a generic may affect explicit type arguments, object-literal acceptance or a self-referential constraint.

## Running the check

`npm run ast-grep:partial:search` enables this check at `info` for that run. The YAML defaults to `off`.

> Review whether this simple void signature needs a type parameter.

The [authored-source filters](../index.md#file-scope) apply under `workers/` and `packages/`.

## Examples

### Matches

````ts
function record<T extends HasId>(item: T): void { save(item.id) }
````

### Alternative

````ts
function record(item: HasId): void { save(item.id) }
````

### Outside this check

````ts
function record<T extends HasId>(item: T): T { return item }
````

## Responding to a finding

Compare inference and representative calls before replacing the parameter type with its bound.

This check supplies no `rewrite`, `transform` or `fix`.

## Implementation and evidence

**Rule types** · Atomic

| Parser and rule | Native test | Snapshot | Matches | Nonmatches |
| --- | --- | --- | ---: | ---: |
| TypeScript · [`ts-refinement-405-01`](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/rules/typescript/search/ts-refinement-405-01.yml) | [Cases](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/tests/typescript/ts-refinement-405-01.yml) | [Ranges](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/tests/__snapshots__/ts-refinement-405-01-snapshot.yml) | 1 | 1 |
| TSX · [`ts-refinement-405-01-tsx`](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/rules/tsx/search/ts-refinement-405-01-tsx.yml) | [Cases](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/tests/tsx/ts-refinement-405-01-tsx.yml) | [Ranges](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/tests/__snapshots__/ts-refinement-405-01-tsx-snapshot.yml) | 1 | 1 |

Integration tests · [Partial](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/integration/partial.test.mjs)

Counts refer to snippets, which can contain several matches. The [verification record](../index.md#verification) separates local tests from the historical batch results.
