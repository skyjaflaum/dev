# Repeated sibling object type literals

[Rule catalog](../index.md) · [TS-011.01](../../typescript/partial.md#ts-011-01) · [Review data](../review-results.json)

`ts-refinement-011-01` · **Partial AST-Grep** · Opt-in searches · TypeScript / TSX

Find repeated written object type bodies among sibling local aliases. An export list naming either alias excludes the pair, including renamed and type-only entries.

## Limitation review

**Latest verdict** · Approved with limitations · 27 December 2026

| Limitation | Disposition | Follow-up |
| --- | --- | --- |
| Equality is written shape, not semantic equivalence. Reordered, computed/imported or punctuation/comment variants may escape. | Document | Use reordered member and exact-shape controls. Check aliases for bidirectional assignability and keep layout trivia separate from semantic equivalence. |
| Equal syntax may represent independent contracts or differently bounded generic parameters. Consolidation may change public or generic behavior. | SKILL | Compare the generic constraints and instantiated consumers in both directions, then check owners and change history before suggesting consolidation. |

The structured review records fixtures, diagnostic ranges and the decisions from both review passes. [Review evidence](../review-results.json)

## Observed lexical and semantic case matrix

These compiler checks use the repository's pinned TypeScript 5.9.3. The AST rule compares the written member sequence; TypeScript assignability is checked separately.

| Case | AST rule | TypeScript checker |
| --- | --- | --- |
| `type A = { id: string; n: number }; type B = { id: string; n: number }` | Reports the repeated exact object body. | Assignable in both directions. |
| `type A = { id: string; n: number }; type B = { n: number; id: string }` | Quiet: member order differs lexically. | Assignable in both directions. |

Equivalent assignability does not expand this lexical matcher. Even exact bodies may be independently owned contracts; review generic constraints, consumers, owners, and history before consolidation (see the [ownership recipe](https://github.com/skyjaflaum/dev/blob/main/.agents/skills/typescript-worker-refinement/references/ingress-and-inference.md#contract-ownership)).

## Repair verification

**Repair review verdict** · Approved with limitations

Both parsers excluded either locally exported alias, including type-only and renamed specifiers. A source re-export and an exported alias with a different local name stayed outside the exclusion. Shape equality remains lexical.

4 original reproducer checks passed. 10 fresh Sol probes. [TypeScript cases](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/tests/typescript/ts-refinement-011-01.yml) · [Tsx cases](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/tests/tsx/ts-refinement-011-01-tsx.yml)

## Original independent review

**Independent verdict** · Changes required · [Review method](../index.md#independent-review)

- **15-A · Approved with limitations**. The matcher finds later sibling aliases with the same direct object type syntax and the expected diagnostic range. Independent contracts, generic parameters and exports written as separate export lists still need ownership review.
  `ts-refinement-011-01` (11 fresh probes), `ts-refinement-011-01-tsx` (11 fresh probes).
- **15-B · Changes required**. The ordered all correctly captures the object_type value before follows compares sibling values. Directly exported aliases are excluded, but an explicit sibling export list leaves either alias as an ordinary type_alias_declaration, so the rule reports a pair containing an exported alias despite the reviewed non-exported scope.
  `ts-refinement-011-01` (12 fresh probes), `ts-refinement-011-01-tsx` (12 fresh probes).

**Adjudication · ADJ-09**. The source design excludes exported aliases. Both parsers nevertheless report a pair containing an alias exposed by a same-file export list, whether the earlier or the later alias is named. Explicit export-list syntax is enough to demonstrate the scope mismatch without resolving imported types.

**Independent findings**

- Directly prefixed export declarations are excluded as expected. An export type list for the first alias or a renamed local export for the later alias still produces a diagnosis on the later alias.
- An export-from statement with the same name correctly leaves the local pair eligible. Different immediate parents and reordered object members are also excluded. Syntactically identical local shapes can still represent separate contracts.

**Catalog verdict** · Approved with limitations · [Review method](../index.md#review-method)

The later alias is reported. Unrelated statements can occur between the aliases.

Related design guidance · [TS-011](../../typescript/partial.md#ts-011)

**Where judgment is needed**

Reordered members and computed equivalents can escape comparison. Equal shapes may evolve independently.

## Running the check

`npm run ast-grep:partial:search` enables this check at `info` for that run. The YAML defaults to `off`.

> Review repeated sibling object type aliases for shared ownership.

The [authored-source filters](../index.md#file-scope) apply under `workers/` and `packages/`.

## Examples

### Matches

````ts
type A = { id: string }; const ignore = 0; type B = {id:string}
````

The primary snapshot highlights `type B = {id:string}`.

### Alternative

````ts
type A = { id: string }; type B = A
````

### Outside this check

````ts
type A = { id: string }; type B = {age:number}
````

## Responding to a finding

If both names represent the same contract, give the shape one owner and refer to it by name.

This check supplies no `rewrite`, `transform` or `fix`.

## Implementation and evidence

**Rule types** · Atomic · Relational · Composite

Local predicates · `alias-container` · `local-export`

| Parser and rule | Native test | Snapshot | Matches | Nonmatches |
| --- | --- | --- | ---: | ---: |
| TypeScript · [`ts-refinement-011-01`](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/rules/typescript/search/ts-refinement-011-01.yml) | [Cases](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/tests/typescript/ts-refinement-011-01.yml) | [Ranges](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/tests/__snapshots__/ts-refinement-011-01-snapshot.yml) | 4 | 5 |
| TSX · [`ts-refinement-011-01-tsx`](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/rules/tsx/search/ts-refinement-011-01-tsx.yml) | [Cases](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/tests/tsx/ts-refinement-011-01-tsx.yml) | [Ranges](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/tests/__snapshots__/ts-refinement-011-01-tsx-snapshot.yml) | 4 | 5 |

Integration tests · [Partial](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/integration/partial.test.mjs)

Counts refer to snippets, which can contain several matches. The [verification record](../index.md#verification) separates local tests from the historical batch results.
