# Wrapped self-calls in conditional branches

[Rule catalog](../index.md) · [TS-210.01](../../typescript/partial.md#ts-210-01) · [Review data](../review-results.json)

`ts-refinement-210-01` · **Partial AST-Grep** · Opt-in searches · TypeScript / TSX

Inventory direct self-calls wrapped in genuine unions, intersections, or tuples in conditional branches, including grouped roots and direct labeled, optional, or rest tuple elements.

## Limitation review

**Latest verdict** · Approved with limitations · 27 December 2026

| Limitation | Disposition | Follow-up |
| --- | --- | --- |
| Traversal covers direct self calls through specified union/intersection/tuple wrappers in conditional branches, not arbitrary generic/object boundaries, indirection or nested conditional chains. | Document | List supported union, intersection and tuple wrappers. Pair labeled and rest tuples with grouped bare calls, an object wrapper and arbitrary generic boundaries. |
| Spelling does not resolve shadowing or mutual recursion. Accumulator changes require equivalence and compiler-cost evidence. | SKILL | Resolve each recursive type reference, compile equivalence cases, then compare repeated matching compiler traces on the same configuration before making a cost claim. |

The structured review records fixtures, diagnostic ranges and the decisions from both review passes. [Review evidence](../review-results.json)

## Repair verification

**Repair review verdict** · Approved with limitations

Both parsers reported the alias for recursive elements beneath grouped and labeled tuple branches and through transparent singleton separators. Grouped bare calls and recursion behind an object boundary stayed quiet. TypeScript accepted the separator probes.

12 original reproducer checks passed. 12 fresh Sol probes. [TypeScript cases](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/tests/typescript/ts-refinement-210-01.yml) · [Tsx cases](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/tests/tsx/ts-refinement-210-01-tsx.yml)

## Original independent review

**Independent verdict** · Changes required · [Review method](../index.md#independent-review)

- **18-A · Changes required**. Both parsers find a same-name recursive generic call in either direct conditional branch, with the type alias as the primary span. Both miss labeled tuple elements, tuple spreads and the alias’s own conditional inside parentheses.
  `ts-refinement-210-01` (10 fresh probes), `ts-refinement-210-01-tsx` (10 fresh probes).
- **18-B · Changes required**. The configured search finds same-name generic applications nested in plain wrapper chains, but misses valid labeled and rest tuple elements. It also misses an otherwise identical conditional when parentheses enclose the alias value, or a real tuple when a leading single-operand union or intersection encloses it. Both grammars reproduce the misses. The plain-tuple and direct-conditional controls match.
  `ts-refinement-210-01` (12 fresh probes), `ts-refinement-210-01-tsx` (12 fresh probes).

**Adjudication · ADJ-11**. Both parsers miss direct recursive applications wrapped in compiler-valid labeled, optional and rest tuple elements, and aliases with the same conditional grouped at its root. Leading single-operand union or intersection separators also hide actual tuple wrappers.

**Independent findings**

- The alias range includes the complete declaration. Ordinary tuples and a parenthesized union branch reported. A bare recursive call with a leading separator and a recursive reference inside an object stayed clear.
- The conditional is required at the immediate alias value. The recursive-child helper admits generic types, wrappers and parentheses, but target recursion in labeled elements appears under required_parameter or optional_parameter and type_annotation; rest elements introduce rest_type.
- Singleton separators correctly do not make bare recursion a wrapped case. When the singleton contains a tuple, stopping at the separator hides the actual wrapper.

**Catalog verdict** · Approved with limitations · [Review method](../index.md#review-method)

A direct tail call is excluded. Repeating the same name only in the condition or behind an arbitrary generic wrapper also stays outside scope.

Related design guidance · [TS-210](../../typescript/partial.md#ts-210)

**What changed**

F08. A leading bar or ampersand on a single operand no longer makes a direct self-call look wrapped. A one-element tuple still wraps its element.

**Where judgment is needed**

Mutual recursion and compiler instantiation cost require additional evidence.

## Running the check

`npm run ast-grep:partial:search` enables this check at `info` for that run. The YAML defaults to `off`.

> Review this wrapped recursive branch for a tail-recursive formulation.

The [authored-source filters](../index.md#file-scope) apply under `workers/` and `packages/`.

## Examples

### Matches

````ts
type Chars<S> = S extends [infer H, ...infer R] ? H | Chars<R> : never
````

An intersection branch also reports.

````ts
type Join<S> = S extends string ? Base : (Extra & Join<Path<S>>)
````

### Alternative

````ts
type Chars<S, Acc = never> = S extends [infer H, ...infer R] ? Chars<R, Acc | H> : Acc
````

### Outside this check

````ts
type Tail<S> = S extends [any, ...infer R] ? Tail<R> : never
````


### Tuple wrapper boundary

Direct recursive references in union and intersection branches, tuple elements, labeled tuple elements, and rest tuple elements report. Grouping the whole labeled or rest tuple remains supported. A grouped bare recursive call, object wrapper, arbitrary generic wrapper, and rest-array form are quiet:

```ts
type Walk<T> = T extends string ? [next: Walk<T>] : never; // reports
type Walk<T> = T extends string ? { next: Walk<T> } : never; // quiet
type Box<T> = T; type Walk<T> = T extends string ? Box<Walk<T>> : never; // quiet
type Walk<T> = T extends string ? [...Walk<T>[]] : never; // quiet (array wrapper)
```

Grouping the whole tuple preserves the finding for each element form.

```ts
type Walk<T> = T extends string ? ([next: Walk<T>]) : never; // reports
type Walk<T> = T extends string ? ([...Walk<T>]) : never; // reports
```

Grouping just the recursive element also preserves the finding.

```ts
type Walk<T> = T extends string ? [next: (Walk<T>)] : never; // reports
type Walk<T> = T extends string ? [...(Walk<T>)] : never; // reports
```

Recursive resolution and profiling are separate compiler questions. See [recursive alias equivalence and cost](../references/compiler-and-types.md#recursive-alias-equivalence-and-cost-ts-21001).

## Responding to a finding

Measure type-checking cost first. If needed, test an accumulator against the original ordering and termination behavior.

This check supplies no `rewrite`, `transform` or `fix`.

## Implementation and evidence

**Rule types** · Atomic · Relational · Composite · Utility

Shared predicates · [`singleton-union`](../utilities.md#singleton-union)

Local predicates · `conditional-root` · `recursive-child` · `singleton-intersection` · `wrapped-branch` · `wrapped-self`

| Parser and rule | Native test | Snapshot | Matches | Nonmatches |
| --- | --- | --- | ---: | ---: |
| TypeScript · [`ts-refinement-210-01`](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/rules/typescript/search/ts-refinement-210-01.yml) | [Cases](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/tests/typescript/ts-refinement-210-01.yml) | [Ranges](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/tests/__snapshots__/ts-refinement-210-01-snapshot.yml) | 20 | 11 |
| TSX · [`ts-refinement-210-01-tsx`](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/rules/tsx/search/ts-refinement-210-01-tsx.yml) | [Cases](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/tests/tsx/ts-refinement-210-01-tsx.yml) | [Ranges](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/tests/__snapshots__/ts-refinement-210-01-tsx-snapshot.yml) | 20 | 11 |

Integration tests · [Partial](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/integration/partial.test.mjs)

Counts refer to snippets, which can contain several matches. The [verification record](../index.md#verification) separates local tests from the historical batch results.
