# Ambient variables in runtime sources

[Rule catalog](../index.md) · [TS-398.01](../../typescript/partial.md#ts-398-01) · [Review data](../review-results.json)

`ts-refinement-398-01` · **Partial AST-Grep** · Opt-in searches · TypeScript / TSX

Find direct ambient variable declarations with `declare const`, `declare let` or `declare var` in maintained runtime source. A `declare global` block is a separate search.

## Review result

**Independent verdict** · Approved with limitations · [Review method](../index.md#independent-review)

- **19-A · Approved with limitations**. Direct lexical and var children of ambient_declaration produce the expected whole declaration ranges. Ordinary values and ambient function declarations stay silent. The search identifies declarations that need provider review.
  `ts-refinement-398-01` (5 fresh probes), `ts-refinement-398-01-tsx` (5 fresh probes).
- **19-B · Approved with limitations**. The direct-child predicate selects ambient declarations whose immediate node is a lexical or var declaration. It spans the whole ambient declaration, including both declarators of a multi-var declaration; an enclosing export is outside that range. A declared variable can be legitimate when the platform or tooling supplies it.
  `ts-refinement-398-01` (5 fresh probes), `ts-refinement-398-01-tsx` (5 fresh probes).

**Independent findings**

- The immediate-child bound is important. A declare global block holds its variable declaration under statement_block.
- Runtime paths and the current TypeScript-only catch-all shim check 394-01 have disjoint ownership. The declaration-file fixture reported only the shim, and the runtime TS and TSX fixtures reported only the ambient variable.
- An augmentation containing a var is owned by the separate global-augmentation check. Declared const, let and var forms are structurally eligible.
- The catalog should say direct declare variable declarations and distinguish augmentation wrappers from export wrappers.

**Catalog verdict** · Approved with limitations · [Review method](../index.md#review-method)

The ambient declaration must contain a variable or lexical declaration. Interfaces are outside that relationship.

Related design guidance · [TS-398](../../typescript/partial.md#ts-398)

**Where judgment is needed**

A declaration supplies no runtime value. Tooling or platform bindings may supply one separately.

## Running the check

`npm run ast-grep:partial:search` enables this check at `info` for that run. The YAML defaults to `off`.

> Verify the runtime provider for this ambient variable declaration.

The [authored-source filters](../index.md#file-scope) apply under `workers/` and `packages/`.

## Examples

### Matches

````ts
declare const runtime: string
````

### Alternative

````ts
import { runtime } from './runtime'
````

### Outside this check

````ts
interface Runtime { value: string }
````

## Responding to a finding

Identify the runtime provider and check the actual deployment contract. Import the value if it belongs to a module.

This check supplies no `rewrite`, `transform` or `fix`.

## Implementation and evidence

**Rule types** · Atomic · Relational · Composite

| Parser and rule | Native test | Snapshot | Matches | Nonmatches |
| --- | --- | --- | ---: | ---: |
| TypeScript · [`ts-refinement-398-01`](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/rules/typescript/search/ts-refinement-398-01.yml) | [Cases](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/tests/typescript/ts-refinement-398-01.yml) | [Ranges](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/tests/__snapshots__/ts-refinement-398-01-snapshot.yml) | 1 | 1 |
| TSX · [`ts-refinement-398-01-tsx`](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/rules/tsx/search/ts-refinement-398-01-tsx.yml) | [Cases](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/tests/tsx/ts-refinement-398-01-tsx.yml) | [Ranges](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/tests/__snapshots__/ts-refinement-398-01-tsx-snapshot.yml) | 1 | 1 |

Integration tests · [Partial](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/integration/partial.test.mjs)

Counts refer to snippets, which can contain several matches. The [verification record](../index.md#verification) separates local tests from the historical batch results.
