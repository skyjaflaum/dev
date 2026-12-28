# Same-name sibling interfaces

[Rule catalog](../index.md) · [TS-395.01](../../typescript/partial.md#ts-395-01) · [Review data](../review-results.json)

`ts-refinement-395-01` · **Partial AST-Grep** · Opt-in searches · TypeScript / TSX

Find unwrapped sibling interface declarations with the same written name. Each finding marks the earlier declaration when another qualifying sibling follows.

## Review result

**Independent verdict** · Approved with limitations · [Review method](../index.md#independent-review)

- **19-A · Approved with limitations**. The named-interface utility reads the direct name field, and the ordered all carries the same capture to later interfaces at the same AST level. Triple repeats highlight the first two whole declarations and separated scopes stay silent in both parsers. This is a manual merging inventory.
  `ts-refinement-395-01` (5 fresh probes), `ts-refinement-395-01-tsx` (5 fresh probes).
- **19-B · Approved with limitations**. The ordered all captures the interface name through the name field and the local utility enforces the same capture on a later direct sibling. Three declarations produce two ranges, and different names, different parents and separately export-wrapped declarations are excluded. This is an inventory of merge candidates, whose usefulness depends on symbol ownership and whether extension is intentional.
  `ts-refinement-395-01` (5 fresh probes), `ts-refinement-395-01-tsx` (5 fresh probes).

**Independent findings**

- The unwrapped interface inside a namespace can match other unwrapped siblings there. The export-wrapper CST confirms that each exported interface has its own export_statement parent.
- Optional-property rules 085-02 and 101-02 independently identify member-level concerns inside a repeated declaration. Rule 395-01 owns the whole declaration.
- The repeated-name check and global-augmentation check can both report a global block. Their ranges differ and identify separate review questions.
- The catalog needs the unwrapped boundary from the design and should describe the earlier sibling as the primary range.

**Catalog verdict** · Approved with limitations · [Review method](../index.md#review-method)

An intervening declaration is allowed. The search stays local to one sibling list.

Related design guidance · [TS-395](../../typescript/partial.md#ts-395)

**Where judgment is needed**

A merge may be deliberate, while declarations in other files can contribute additional members.

## Running the check

`npm run ast-grep:partial:search` enables this check at `info` for that run. The YAML defaults to `off`.

> Find local repeated interface names while investigating accidental merging.

The [authored-source filters](../index.md#file-scope) apply under `workers/` and `packages/`.

## Examples

### Matches

````ts
interface Same { x: number } interface Same { y: number }
````

The primary snapshot highlights `interface Same { x: number }`.

### Alternative

````ts
interface Same { x: number; y: number }
````

### Outside this check

````ts
interface Different1 {} interface Different2 {}
````

## Responding to a finding

Inspect the resolved interface and its owners before combining declarations or choosing distinct names.

This check supplies no `rewrite`, `transform` or `fix`.

## Implementation and evidence

**Rule types** · Atomic · Relational · Composite · Utility

Local predicates · [`named-interface`](../utilities.md#ts-refinement-395-01-named-interface)

| Parser and rule | Native test | Snapshot | Matches | Nonmatches |
| --- | --- | --- | ---: | ---: |
| TypeScript · [`ts-refinement-395-01`](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/rules/typescript/search/ts-refinement-395-01.yml) | [Cases](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/tests/typescript/ts-refinement-395-01.yml) | [Ranges](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/tests/__snapshots__/ts-refinement-395-01-snapshot.yml) | 2 | 1 |
| TSX · [`ts-refinement-395-01-tsx`](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/rules/tsx/search/ts-refinement-395-01-tsx.yml) | [Cases](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/tests/tsx/ts-refinement-395-01-tsx.yml) | [Ranges](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/tests/__snapshots__/ts-refinement-395-01-tsx-snapshot.yml) | 2 | 1 |

Integration tests · [Partial](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/integration/partial.test.mjs)

Counts refer to snippets, which can contain several matches. The [verification record](../index.md#verification) separates local tests from the historical batch results.
