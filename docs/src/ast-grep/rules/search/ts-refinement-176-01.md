# Bare return-only generic

[Rule catalog](../index.md) · [TS-176.01](../../typescript/partial.md#ts-176-01) · [Review data](../review-results.json)

`ts-refinement-176-01` · **Partial AST-Grep** · Opt-in searches · TypeScript / TSX

Inventory a callable with one unbounded, non-defaulted, possibly const type parameter, no value parameters, and a direct return of that type. Inspect an alias's function type independently of its outer header.

## Limitation review

**Latest verdict** · Approved with limitations · 27 December 2026

| Limitation | Disposition | Follow-up |
| --- | --- | --- |
| Inventory requires one unbounded nondefaulted possibly const type parameter, no value parameters and direct same-parameter return. Wrappers and other callable forms can be missed. | Document | Keep const callable generics, a complex independent alias header and an outer-parameter return as separate fixtures. Name supported declarations, signatures and direct alias function types. |
| Throwing implementations, typed doubles and contextual inference can justify the signature. Syntax cannot establish caller evidence. | SKILL | Read call sites and implementation, then compile contextual, explicit and context-free instantiation before changing a return-only generic. |

The structured review records fixtures, diagnostic ranges and the decisions from both review passes. [Review evidence](../review-results.json)

## Repair verification

**Repair review verdict** · Approved with limitations

Both parsers inspected the inner generic callable of an alias with its own complex generic header. A result from the outer alias, constrained or defaulted callable parameters, and a runtime input stayed quiet. The diagnostic identifies a written contract.

8 original reproducer checks passed. 12 fresh Sol probes. [TypeScript cases](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/tests/typescript/ts-refinement-176-01.yml) · [Tsx cases](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/tests/tsx/ts-refinement-176-01-tsx.yml)

## Original independent review

**Independent verdict** · Changes required · [Review method](../index.md#independent-review)

- **17-A · Changes required**. The intended unbounded, non-defaulted return-only generic includes a const-modified type parameter with no input. Both parsers miss that valid spelling for a declaration and a function-type alias.
  `ts-refinement-176-01` (6 fresh probes), `ts-refinement-176-01-tsx` (6 fresh probes).
- **17-B · Changes required**. The core declaration, signature and function-type alias arms replay correctly, but both parsers miss a single unbounded, non-defaulted const type parameter in a declaration and function-type alias. A function-type alias with alias-level type parameters is also missed despite the inner function having the documented shape.
  `ts-refinement-176-01` (8 fresh probes), `ts-refinement-176-01-tsx` (8 fresh probes).

**Adjudication · ADJ-11**. Compiler-valid ordinary and ambient declarations and function-type aliases with one const type parameter still meet the no-value-parameter, unbounded and non-defaulted contract. An alias-level parameter does not supply evidence for the separate inner function type parameter. Both grammar variants miss each case.

**Independent findings**

- Bare ambient and non-generic outer alias controls produced one diagnostic each, and a constraint, a default and a value parameter excluded the declaration.
- The missed const token is part of the CST type_parameter. The generic alias has its own separate type_parameters field on type_alias_declaration, while the inner function_type still has the intended single generic and bare result.
- Retain the ambient parent guard or equivalent duplicate prevention. This type shape can intentionally describe a generic function that never returns.

**Catalog verdict** · Approved with limitations · [Review method](../index.md#review-method)

An argument that supplies the type variable changes the shape and is excluded.

Related design guidance · [TS-176](../../typescript/partial.md#ts-176)

**What changed**

F11. Ordinary bodyless overload signatures now qualify alongside declarations with bodies, ambient declarations and type aliases. An ambient signature produces one result.

**Where judgment is needed**

Contextual inference and deliberate test doubles can make this contract useful.

## Running the check

`npm run ast-grep:partial:search` enables this check at `info` for that run. The YAML defaults to `off`.

> Review why callers can choose a return type without supplying a value.

The [authored-source filters](../index.md#file-scope) apply under `workers/` and `packages/`.

## Examples

### Matches

````ts
declare function get<T>(): T
````

### Alternative

````ts
declare function get(): Job
````

### Outside this check

````ts
function get<T>(value: T): T { return value }
````


### Inner and outer return boundary

With a constrained and defaulted outer alias parameter, the inner unbounded `<Result>()` callable still reports only when its return is directly `Result`. Returning outer `Context` is quiet:

```ts
type Reader<Context extends object = {}> = <Result>() => Result; // reports
type Reader<Context extends object = {}> = <Result>() => Context; // quiet
```

This is a syntax boundary; compiler evidence for explicit, contextual, and free calls is in [compiler and resolved-type comparisons](../references/compiler-and-types.md#return-only-generic-calls-ts-17601).

## Responding to a finding

Determine how the implementation can produce a value of a caller-selected type. Pass a decoder or return a concrete type where appropriate.

This check supplies no `rewrite`, `transform` or `fix`.

## Implementation and evidence

**Rule types** · Atomic · Relational · Composite

Local predicates · `return-only-generic`

| Parser and rule | Native test | Snapshot | Matches | Nonmatches |
| --- | --- | --- | ---: | ---: |
| TypeScript · [`ts-refinement-176-01`](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/rules/typescript/search/ts-refinement-176-01.yml) | [Cases](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/tests/typescript/ts-refinement-176-01.yml) | [Ranges](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/tests/__snapshots__/ts-refinement-176-01-snapshot.yml) | 10 | 9 |
| TSX · [`ts-refinement-176-01-tsx`](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/rules/tsx/search/ts-refinement-176-01-tsx.yml) | [Cases](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/tests/tsx/ts-refinement-176-01-tsx.yml) | [Ranges](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/tests/__snapshots__/ts-refinement-176-01-tsx-snapshot.yml) | 10 | 9 |

Integration tests · [Partial](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/integration/partial.test.mjs)

Counts refer to snippets, which can contain several matches. The [verification record](../index.md#verification) separates local tests from the historical batch results.
