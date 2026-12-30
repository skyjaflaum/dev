# Overload sets for union review

[Rule catalog](../index.md) · [TS-183.01](../../typescript/partial.md#ts-183-01) · [Review data](../review-results.json)

`ts-refinement-183-01` · **Partial AST-Grep** · Opt-in searches · TypeScript / TSX

Inventory adjacent same-name overload signatures, including ambient and export wrappers, and highlight the first signature in the same scope.

## Limitation review

**Latest verdict** · Approved with limitations · 27 December 2026

| Limitation | Disposition | Follow-up |
| --- | --- | --- |
| Only adjacent same-name signatures in same syntactic container. Methods, separated and cross-file declarations are missed. Comments remain transparent. | Document | Keep legal exported ambient and comment positives beside same-name different-container and intervening-declaration controls. Assert the first signature span. |
| Same name does not establish safe consolidation: argument/result correlations, inference, contextual typing and arity can change. | Type-aware tooling | Compile the complete original and revised sets against ordinary, union-valued and correlated callers. Assert the inferred returns and extracted parameter tuples. |

The structured review records fixtures, diagnostic ranges and the decisions from both review passes. [Review evidence](../review-results.json)

## Repair verification

**Repair review verdict** · Approved with limitations

Both parsers reported the first signature in an exported ambient pair with or without comment trivia. Different names and an intervening declaration blocked pairing. Input and return-type correlations require review.

4 original reproducer checks passed. 8 fresh Sol probes. [TypeScript cases](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/tests/typescript/ts-refinement-183-01.yml) · [Tsx cases](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/tests/tsx/ts-refinement-183-01-tsx.yml)

## Original independent review

**Independent verdict** · Changes required · [Review method](../index.md#independent-review)

- **17-A · Changes required**. Adjacent same-name declare and export declare overloads in authored files satisfy the published signature contract but yield no search report. Both parsers reproduced the gap.
  `ts-refinement-183-01` (7 fresh probes), `ts-refinement-183-01-tsx` (7 fresh probes).
- **17-B · Approved with limitations**. The named signature utilities select adjacent same-name bare siblings and export-wrapped siblings with intervening comments. The local design describes signature siblings and explicit export handling. Adjacent declare overloads are normal source forms but sit in unsupported ambient wrappers, so the broad neighboring-signature description needs that boundary.
  `ts-refinement-183-01` (8 fresh probes), `ts-refinement-183-01-tsx` (8 fresh probes).

**Adjudication · ADJ-11**. Adjacent ambient overloads in an authored file are a single same-name overload set, including when exported. The export path’s direct declaration check and the bare sibling path both miss the ambient wrapper. This leaves ordinary valid exported overloads outside the advertised search.

**Independent findings**

- Two ordinary signatures, two export-wrapped signatures and two bare siblings inside a declare namespace reported the first signature. A different statement or a different declaration container blocked the pair.
- In a standalone declaration, ambient_declaration owns the function_signature. At an export the declaration field instead holds ambient_declaration, so neither navigation arm reaches the second signature. Excluding .d.ts files does not exclude these valid authored .ts and .tsx declarations.
- The adjacent plain string/number overload control reported the first signature in TS-183.01 search and the second in the TS-393.01 advisory. The syntactic pairing does not establish equivalent signatures or acceptance of a union input.

**Catalog verdict** · Approved with limitations · [Review method](../index.md#review-method)

Comments can intervene. A declaration between overloads breaks the pairing. The broader inventory identifies the earlier signature.

Related design guidance · [TS-183](../../typescript/partial.md#ts-183)

**Where judgment is needed**

Different parameter types may be correlated with different return types.

## Running the check

`npm run ast-grep:partial:search` enables this check at `info` for that run. The YAML defaults to `off`.

> Review these overloads together before accepting a union input.

The [authored-source filters](../index.md#file-scope) apply under `workers/` and `packages/`.

## Examples

### Matches

````ts
function code(x: 'a'): 1; function code(x: 'b'): 2;
````

The primary snapshot highlights `function code(x: 'a'): 1;`.

### Alternative

````ts
function code(x: 'a' | 'b'): 1 | 2 { return x === 'a' ? 1 : 2 }
````

### Outside this check

````ts
function choose(x: string): number; const state = 0; function choose(x: number): number;
````


### Namespace adjacency boundary

Adjacent same-name signatures report inside one namespace.

```ts
declare namespace A { function read(x: number): number; function read(x: string): string }
```

The same spelling in two namespaces yields zero findings.

```ts
declare namespace A { function read(x: string): string }
declare namespace B { function read(x: number): number }
```

An intervening declaration also breaks adjacency.

```ts
declare namespace C { function read(x: number): number; const gap: number; function read(x: string): string }
```

Compiler call and `Parameters` behavior is separate; see [overload consolidation](../references/compiler-and-types.md#overload-consolidation-ts-18301).

## Compiler evidence

The compiler comparison shows why adjacency does not establish safe consolidation: [overload consolidation](../references/compiler-and-types.md#overload-consolidation-ts-18301).

## Responding to a finding

Keep discriminating overloads when a single union would lose that relationship. Test call-site inference before simplifying.

This check supplies no `rewrite`, `transform` or `fix`.

## Implementation and evidence

**Rule types** · Atomic · Relational · Composite · Utility

Local predicates · `non-comment` · `overload-name`

| Parser and rule | Native test | Snapshot | Matches | Nonmatches |
| --- | --- | --- | ---: | ---: |
| TypeScript · [`ts-refinement-183-01`](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/rules/typescript/search/ts-refinement-183-01.yml) | [Cases](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/tests/typescript/ts-refinement-183-01.yml) | [Ranges](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/tests/__snapshots__/ts-refinement-183-01-snapshot.yml) | 5 | 7 |
| TSX · [`ts-refinement-183-01-tsx`](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/rules/tsx/search/ts-refinement-183-01-tsx.yml) | [Cases](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/tests/tsx/ts-refinement-183-01-tsx.yml) | [Ranges](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/tests/__snapshots__/ts-refinement-183-01-tsx-snapshot.yml) | 5 | 7 |

Integration tests · [Partial](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/integration/partial.test.mjs)

Counts refer to snippets, which can contain several matches. The [verification record](../index.md#verification) separates local tests from the historical batch results.
