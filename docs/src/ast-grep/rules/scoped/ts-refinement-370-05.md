# Find named intersections for review

[Rule catalog](../index.md) · [TS-370.05](../../typescript/partial.md#ts-370-05) · [Review data](../review-results.json)

`ts-refinement-370-05` · **Partial AST-Grep** · Project-specific checks · TypeScript / TSX

Inventory aliases with exactly two bare named operands in an intersection, including generic headers, grouping, and a leading separator.

## Limitation review

**Latest verdict** · Approved with limitations · 27 December 2026

| Limitation | Disposition | Follow-up |
| --- | --- | --- |
| Exactly two bare named intersection operands. Qualified, generic, anonymous and three-operand forms are excluded despite possible cost. | Document | Keep equivalent valid generic headers, applied operands and three-operand controls. Include the genuine two-operand separator positive. |
| Names may resolve to primitive, brand, union or conflicting object. Compiler trace determines cost and interface conversion can alter assignability or merging. | SKILL | Resolve aliases and compare representative consumer assignments and declaration merging. Run repeated traces with equivalent compiler settings before reporting a cost improvement. |

The structured review records fixtures, diagnostic ranges and the decisions from both review passes. [Review evidence](../review-results.json)

## Repair verification

**Repair review verdict** · Approved with limitations

Both parsers reported intersection aliases with complex generic headers, nested grouping and comment trivia. A third operand, a single leading operand, and qualified or generic operand names stayed quiet. Compiler traces determine cost.

6 original reproducer checks passed. 14 fresh Sol probes. [TypeScript cases](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/tests/typescript/ts-refinement-370-05.yml) · [Tsx cases](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/tests/tsx/ts-refinement-370-05-tsx.yml)

## Original independent review

**Independent verdict** · Changes required · [Review method](../index.md#independent-review)

- **14-A · Changes required**. The two-simple-name intersection inventory omits generic aliases, equivalent parenthesized right-hand sides and leading-ampersand layouts in both parsers. These all contain the intended two named operands. The examples only cover a plain declaration and substantively different operands.
  `ts-refinement-370-05` (12 fresh probes), `ts-refinement-370-05-tsx` (13 fresh probes).
- **14-B · Changes required**. The contextual alias pattern constrains both captured operands to bare type identifiers and correctly anchors a normal match on the whole alias declaration. The contextual pattern also requires the exact declaration shape. Generic direct aliases, grouped whole intersections and leading-ampersand spellings meeting the documented two-name criterion produce no findings in either parser.
  `ts-refinement-370-05` (9 fresh probes), `ts-refinement-370-05-tsx` (9 fresh probes).

**Adjudication · ADJ-09**. Both parsers miss aliases with two bare name operands when the declaration has type parameters, the whole intersection is grouped, or the intersection starts with an ampersand. The published inventory describes the operand shape and these forms preserve it.

**Independent findings**

- The plain infix form reports the whole alias. The unary leading-ampersand type, three operands and qualified operands produce no diagnosis.
- A bare-name intersection can intentionally define a brand. Syntax neither resolves either operand nor establishes that interface extension would preserve the contract.

**Catalog verdict** · Approved with limitations · [Review method](../index.md#review-method)

Object literals, generic applications and longer intersections fall outside the two-name pattern.

**Where judgment is needed**

Only a compiler trace can establish whether a type is costly. Interface extension can affect merging and assignability.

## Running the check

The YAML defaults to `off`. Run `npm run ast-grep:partial:scoped` after enrollment or preview the example at `info`. See the [Partial policy guide](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/README.md#partial-checks).

> Review this named intersection if compiler traces identify it.

The example targets `workers/example--api/src/options.{ts,tsx,mts,cts}`.

To preview this policy in the configured paths, run the following from the repository root.

````sh
./node_modules/.bin/ast-grep scan --filter '^(ts-refinement-370-05|ts-refinement-370-05-tsx)$' --info=ts-refinement-370-05 --info=ts-refinement-370-05-tsx
````

## Examples

### Matches

````ts
type Yes = CoreOptions & QueueOptions
````

### Alternative

````ts
interface Combined extends CoreOptions, QueueOptions {}
````

### Outside this check

````ts
type No1 = { id: string } & QueueOptions; type No2 = CoreOptions & Wrapper<QueueOptions>; type No3 = CoreOptions & QueueOptions & More
````

## Compiler evidence

The synthetic type fixture accepts the conflicting intersection and rejects interface extension with TS2320; it provides no cost measurement or conversion recommendation: [named intersection conversion](../references/compiler-and-types.md#named-intersection-conversion-ts-37005).

## Responding to a finding

Examine the definitions and measure the build before and after a proposed interface conversion.

This check supplies no `rewrite`, `transform` or `fix`.

Reusable profiles are tracked in [#41 · Project path enrollment profiles](https://github.com/skyjaflaum/dev/issues/41).

## Implementation and evidence

**Rule types** · Atomic

Local predicates · `leading-name` · `named-intersection`

| Parser and rule | Native test | Snapshot | Matches | Nonmatches |
| --- | --- | --- | ---: | ---: |
| TypeScript · [`ts-refinement-370-05`](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/rules/typescript/scoped/ts-refinement-370-05.yml) | [Cases](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/tests/typescript/ts-refinement-370-05.yml) | [Ranges](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/tests/__snapshots__/ts-refinement-370-05-snapshot.yml) | 5 | 4 |
| TSX · [`ts-refinement-370-05-tsx`](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/rules/tsx/scoped/ts-refinement-370-05-tsx.yml) | [Cases](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/tests/tsx/ts-refinement-370-05-tsx.yml) | [Ranges](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/tests/__snapshots__/ts-refinement-370-05-tsx-snapshot.yml) | 5 | 4 |

Integration tests · [Partial](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/integration/partial.test.mjs)

Counts refer to snippets, which can contain several matches. The [verification record](../index.md#verification) separates local tests from the historical batch results.
