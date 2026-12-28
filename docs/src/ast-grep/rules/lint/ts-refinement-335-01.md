# Enum declarations

[Rule catalog](../index.md) · [TS-335.01](../../typescript/strong.md#ts-335-01) · [Review data](../review-results.json)

`ts-refinement-335-01` · **Strong AST-Grep** · Advisory lint · TypeScript / TSX

Locate authored `enum` and `const enum` declarations, including exported declarations and enums within nonambient namespaces.

## Review result

**Independent verdict** · Approved with limitations · [Review method](../index.md#independent-review)

- **03-A · Approved with limitations**. enum_declaration anchors the whole enum, including const. The shared nonambient-declaration utility follows any ancestor to suppress authored ambient declarations and declarations nested inside an ambient namespace.
  `ts-refinement-335-01` (5 fresh probes), `ts-refinement-335-01-tsx` (5 fresh probes).
- **03-B · Approved with limitations**. The enum_declaration anchor includes const enum, export wrappers, and nested runtime namespaces. The shared nonambient-declaration predicate walks all ancestors, so ambient namespaces and quoted modules suppress their contents in both grammars. Migration guidance depends on the syntax-erasure policy and enum consumers.
  `ts-refinement-335-01` (4 fresh probes), `ts-refinement-335-01-tsx` (4 fresh probes).

**Catalog verdict** · Approved · [Review method](../index.md#review-method)

The shared ancestor check excludes a declared enum as well as one nested inside an ambient namespace.

Related design guidance · [TS-335](../../typescript/partial.md#ts-335)

**Where judgment is needed**

Numeric reverse lookup, initialization order and serialized values can be part of an existing API.

## Running the check

`npm run ast-grep:lint` runs this advisory at `warning`. Findings do not block a pull request.

> Consider a constant object and a derived type if they preserve the enum contract.

The [authored-source filters](../index.md#file-scope) apply under `workers/` and `packages/`.

## Examples

### Matches

````ts
enum E { A }
````

### Alternative

````ts
const E = { A: 0 } as const
````

### Outside this check

````ts
declare namespace Ext { enum E { A } }
````

## Responding to a finding

Consider a constant object and a derived value type. Verify emitted values, reverse lookups and dependent consumers before migrating.

This check supplies no `rewrite`, `transform` or `fix`.

## Implementation and evidence

**Rule types** · Atomic · Relational · Composite · Utility

Shared predicates · [`nonambient-declaration`](../utilities.md#nonambient-declaration)

| Parser and rule | Native test | Snapshot | Matches | Nonmatches |
| --- | --- | --- | ---: | ---: |
| TypeScript · [`ts-refinement-335-01`](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/rules/typescript/lint/ts-refinement-335-01.yml) | [Cases](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/tests/typescript/ts-refinement-335-01.yml) | [Ranges](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/tests/__snapshots__/ts-refinement-335-01-snapshot.yml) | 3 | 3 |
| TSX · [`ts-refinement-335-01-tsx`](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/rules/tsx/lint/ts-refinement-335-01-tsx.yml) | [Cases](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/tests/tsx/ts-refinement-335-01-tsx.yml) | [Ranges](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/tests/__snapshots__/ts-refinement-335-01-tsx-snapshot.yml) | 3 | 3 |

Integration tests · [Scans](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/integration/scans.test.mjs)

Counts refer to snippets, which can contain several matches. The [verification record](../index.md#verification) separates local tests from the historical batch results.
