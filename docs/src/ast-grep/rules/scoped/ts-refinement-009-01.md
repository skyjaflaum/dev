# Worker entrypoint handler assertions

[Rule catalog](../index.md) · [TS-009.01](../../typescript/partial.md#ts-009-01) · [Review data](../review-results.json)

`ts-refinement-009-01` · **Partial AST-Grep** · Project-specific checks · TypeScript / TSX

Review default-exported object literals asserted to a bare or generic ExportedHandler, including transparent grouping around the type. TypeScript also supports the angle-assertion branch.

## Limitation review

**Latest verdict** · Approved with limitations · 27 December 2026

| Limitation | Disposition | Follow-up |
| --- | --- | --- |
| Only direct default-exported object assertion to bare/generic ExportedHandler. Qualified/aliased type, factory operands and separately constructed handlers are excluded. | Document | Show direct default object assertion beside a factory, a named intermediate binding and a qualified type, with an angle assertion example confined to TypeScript. |
| Rule cannot determine Worker binding or contextual inference. | Type-aware tooling | Repeat the positive and required-member negative in the owning TypeScript project using its generated Worker Env and real handler contract. |

The structured review records fixtures, diagnostic ranges and the decisions from both review passes. [Review evidence](../review-results.json)

## Repair verification

**Repair review verdict** · Approved with limitations

Both parsers retained the whole export range for grouped handler targets. Qualified handler types and wrapped call operands stayed quiet. Worker binding and contextual inference still need compiler review.

5 original reproducer checks passed. 6 fresh Sol probes. [TypeScript cases](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/tests/typescript/ts-refinement-009-01.yml) · [Tsx cases](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/tests/tsx/ts-refinement-009-01-tsx.yml)

## Compiler evidence: contextual handler inference

A synthetic isolated TypeScript 5.9.3 fixture compiled with `strict` and `noEmit`. A complete `satisfies Handler` object contextually inferred `request: Request` and `env: Env`. An asserted object missing `scheduled` compiled; the equivalent `satisfies Handler` form produced exactly TS1360. A complete handler whose `fetch` method accepts fewer parameters compiled. These results describe compiler behavior, not the Worker contract selected by any deployment. [Compiler fixture](https://github.com/skyjaflaum/dev/blob/main/.github/config/type-refinement/tests/compiler.test.mjs).

## Original independent review

**Independent verdict** · Changes required · [Review method](../index.md#independent-review)

- **10-A · Changes required**. A direct default-exported handler literal asserted to an otherwise identical parenthesized ExportedHandler target goes unreported in both parsers. Grouping the assertion or operand works, but the target predicate accepts only bare identifier or generic nodes.
  `ts-refinement-009-01` (6 fresh probes), `ts-refinement-009-01-tsx` (5 fresh probes).
- **10-B · Changes required**. Both grammars report direct bare and generic targets, but miss the same target under parenthesized_type. The TypeScript angle-assertion path misses a parenthesized target as well. This produces a silent difference for semantically equivalent spelling inside the advertised scope.
  `ts-refinement-009-01` (8 fresh probes), `ts-refinement-009-01-tsx` (7 fresh probes).

**Adjudication · ADJ-06**. Both parsers miss a compiler-valid default-exported inline object asserted to a parenthesized ExportedHandler target. Grouping either a bare or generic target causes the gap. The TypeScript angle-assertion branch misses the grouped generic target too.

**Independent findings**

- Direct unqualified bare and generic targets matched at the entire export statement including its written semicolon. The only distinguishing node for equivalent grouped targets is parenthesized_type.
- The shared literal-operand helper and export-value scope remain appropriate. A satisfies expression and the same asserted export outside the enrolled entrypoint stayed quiet.

**Catalog verdict** · Approved with limitations · [Review method](../index.md#review-method)

The handler type can have arguments. Parentheses around the asserted object do not remove it from scope.

Related design guidance · [TS-009](../../typescript/partial.md#ts-009)

**What changed**

F02. Grouping the object before the cast or grouping the whole assertion preserves the match. A factory call still falls outside the check.

**Where judgment is needed**

An imported alias or a separately constructed handler may use the same contract.

## Running the check

The YAML defaults to `off`. Run `npm run ast-grep:partial:scoped` after enrollment or preview the example at `info`. See the [Partial policy guide](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/README.md#partial-checks).

> Review asserted Worker entrypoint handler literals.

The example targets `workers/example--api/src/index.{ts,tsx,mts,cts}`.

To preview this policy in the configured paths, run the following from the repository root.

````sh
./node_modules/.bin/ast-grep scan --filter '^(ts-refinement-009-01|ts-refinement-009-01-tsx)$' --info=ts-refinement-009-01 --info=ts-refinement-009-01-tsx
````

## Examples

### Matches

````ts
export default { fetch() { return new Response() } } as ExportedHandler<Env>
````

### Alternative

````ts
export default { fetch() { return new Response() } } satisfies ExportedHandler<Env>
````

### Outside this check

````ts
export default handler as ExportedHandler<Env>
````

## Responding to a finding

Use `satisfies` with the generated environment type where possible and compile the entrypoint.

This check supplies no `rewrite`, `transform` or `fix`.

Reusable profiles are tracked in [#41 · Project path enrollment profiles](https://github.com/skyjaflaum/dev/issues/41).

## Implementation and evidence

**Rule types** · Atomic · Relational · Composite · Utility

Shared predicates · [`unadorned-object-assertion`](../utilities.md#unadorned-object-assertion)

Local predicates · `asserted-handler` · `handler-target`

| Parser and rule | Native test | Snapshot | Matches | Nonmatches |
| --- | --- | --- | ---: | ---: |
| TypeScript · [`ts-refinement-009-01`](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/rules/typescript/scoped/ts-refinement-009-01.yml) | [Cases](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/tests/typescript/ts-refinement-009-01.yml) | [Ranges](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/tests/__snapshots__/ts-refinement-009-01-snapshot.yml) | 7 | 7 |
| TSX · [`ts-refinement-009-01-tsx`](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/rules/tsx/scoped/ts-refinement-009-01-tsx.yml) | [Cases](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/tests/tsx/ts-refinement-009-01-tsx.yml) | [Ranges](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/tests/__snapshots__/ts-refinement-009-01-tsx-snapshot.yml) | 5 | 7 |

Integration tests · [Partial](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/integration/partial.test.mjs)

Counts refer to snippets, which can contain several matches. The [verification record](../index.md#verification) separates local tests from the historical batch results.
