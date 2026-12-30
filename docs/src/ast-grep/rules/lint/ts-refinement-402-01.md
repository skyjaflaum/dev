# Top types in explicit unions

[Rule catalog](../index.md) · [TS-402.01](../../typescript/strong.md#ts-402-01) · [Review data](../review-results.json)

`ts-refinement-402-01` · **Strong AST-Grep** · Advisory lint · TypeScript / TSX

Highlight a direct `any` or `unknown` constituent of a union with multiple alternatives.

## Review result

**Independent verdict** · Approved · [Review method](../index.md#independent-review)

- **03-A · Approved**. The predefined token and immediate union parent checks implement the published direct-member contract. The singleton utility skips comment nodes and distinguishes a bare leading pipe from its use as the left branch of a real union.
  `ts-refinement-402-01` (8 fresh probes), `ts-refinement-402-01-tsx` (8 fresh probes).
- **03-B · Approved**. Both parsers highlight only the bare any or unknown token in a multi-operand union, including leading pipes and comments. A nested actual union can independently produce a finding. Array/generic arguments, aliases and wrapped top types do not qualify as direct outer branches, and singleton leading-pipe syntax remains under normal ownership.
  `ts-refinement-402-01` (7 fresh probes), `ts-refinement-402-01-tsx` (7 fresh probes).

**Adjudication · ADJ-01**. The immediate-parent requirement and singleton guard implement the explicit direct-member contract. A grouped any belongs to the general warning and grouped unknown produces no union hint. An actual nested union can issue its own hint.

**Independent findings**

- The grouped any receives one general warning at offsets 23–26 and no union or return finding. Removing the parentheses yields one union hint. Grouped unknown receives no union hint. A leading-pipe singleton leaves any with the general warning.

**Catalog verdict** · Approved · [Review method](../index.md#review-method)

An inner argument of `Promise<unknown>` belongs to the promise. A grouped `any` is outside the direct-child check and receives the general warning.

Related design guidance · [TS-402](../../typescript/partial.md#ts-402)

**What changed**

The shared predicate now distinguishes a single leading bar from a real union. Only genuine direct constituents receive the union hint.

**Where judgment is needed**

An alias may erase the same distinctions without an explicit top type. Decide whether the consumer really accepts arbitrary input.

## Running the check

`npm run ast-grep:lint` runs this advisory at `hint`. Findings do not block a pull request.

> Choose whether this type should accept arbitrary values or describe the listed alternatives. Simplify the union accordingly.

The [authored-source filters](../index.md#file-scope) apply under `workers/` and `packages/`.

## Examples

### Matches

````ts
type Format = "json" | "csv" | any
````

The primary snapshot highlights `any`.

### Alternative

````ts
type Format = "json" | "csv"
````

### Outside this check

````ts
type Result = string | Promise<unknown>
````

## Responding to a finding

Remove the top type when the listed alternatives are exhaustive. If arbitrary input is intentional, use `unknown` and narrow at the boundary.

This check supplies no `rewrite`, `transform` or `fix`.

## Implementation and evidence

**Rule types** · Atomic · Relational · Composite · Utility

Shared predicates · [`direct-union-top-type`](../utilities.md#direct-union-top-type) · [`singleton-union`](../utilities.md#singleton-union)

| Parser and rule | Native test | Snapshot | Matches | Nonmatches |
| --- | --- | --- | ---: | ---: |
| TypeScript · [`ts-refinement-402-01`](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/rules/typescript/lint/ts-refinement-402-01.yml) | [Cases](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/tests/typescript/ts-refinement-402-01.yml) | [Ranges](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/tests/__snapshots__/ts-refinement-402-01-snapshot.yml) | 6 | 8 |
| TSX · [`ts-refinement-402-01-tsx`](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/rules/tsx/lint/ts-refinement-402-01-tsx.yml) | [Cases](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/tests/tsx/ts-refinement-402-01-tsx.yml) | [Ranges](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/tests/__snapshots__/ts-refinement-402-01-tsx-snapshot.yml) | 6 | 8 |

Integration tests · [Scans](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/integration/scans.test.mjs) · [Diagnostic ownership](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/integration/diagnostic-ownership.test.mjs)

Counts refer to snippets, which can contain several matches. The [verification record](../index.md#verification) separates local tests from the historical batch results.
