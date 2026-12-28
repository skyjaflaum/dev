# Co-occurring optional fields

[Rule catalog](../index.md) · [TS-085.02](../../typescript/partial.md#ts-085-02) · [Review data](../review-results.json)

`ts-refinement-085-02` · **Partial AST-Grep** · Opt-in searches · TypeScript / TSX

Locate interface bodies with at least two directly optional properties.

## Review result

**Independent verdict** · Approved with limitations · [Review method](../index.md#independent-review)

- **17-A · Approved with limitations**. One range at the first written optional property accurately represents at least two direct siblings in the same interface. Code review must establish whether the fields actually co-occur.
  `ts-refinement-085-02` (5 fresh probes), `ts-refinement-085-02-tsx` (5 fresh probes).
- **17-B · Approved with limitations**. The shared optional-property predicate and filtered first/second child checks report one first directly optional property per qualifying interface in both parsers. An interface with independent options is a valid structural hit, so this is an inventory for manual review.
  `ts-refinement-085-02` (4 fresh probes), `ts-refinement-085-02-tsx` (4 fresh probes).

**Independent findings**

- The shared optional-property utility checks for a direct question-mark token on a property signature. The first such signature anchors the result, and a direct interface parent with a second optional sibling bounds the count. Required members and comments did not perturb the range.
- A union-property advisory and this search can deliberately flag the same property for different reasons. The three-field search reports at the third optional sibling.
- Direct-child has on the interface body and filtered nthChild positions 1 and 2 are intentional. Unlike reporting each preceding optional sibling, this reports the first property once per body.
- The tested overlap with TS-101.02 has different anchors and cutoffs. TS-085.01 can share an anchor when the optional property also has a union type. TS-066.01 shares the helper but inspects object return annotations under a separate scoped policy.

**Catalog verdict** · Approved with limitations · [Review method](../index.md#review-method)

A type literal with the same shape is outside the interface check. A larger cluster can also match TS-101.02.

Related design guidance · [TS-085](../../typescript/partial.md#ts-085)

**Where judgment is needed**

Optional fields alone cannot establish that the fields belong together.

## Running the check

`npm run ast-grep:partial:search` enables this check at `info` for that run. The YAML defaults to `off`.

> Review co-occurring optional interface properties.

The [authored-source filters](../index.md#file-scope) apply under `workers/` and `packages/`.

## Examples

### Matches

````ts
interface Metadata { width?: number; height?: number }
````

The primary snapshot highlights `width?: number`.

### Alternative

````ts
interface Metadata { size?: { width: number; height: number } }
````

### Outside this check

````ts
type Filters = { owner?: string; after?: string }
````

## Responding to a finding

When two dimensions must appear together, make their containing object optional and its members required.

This check supplies no `rewrite`, `transform` or `fix`.

## Implementation and evidence

**Rule types** · Atomic · Relational · Composite · Utility

Shared predicates · [`optional-property`](../utilities.md#optional-property)

| Parser and rule | Native test | Snapshot | Matches | Nonmatches |
| --- | --- | --- | ---: | ---: |
| TypeScript · [`ts-refinement-085-02`](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/rules/typescript/search/ts-refinement-085-02.yml) | [Cases](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/tests/typescript/ts-refinement-085-02.yml) | [Ranges](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/tests/__snapshots__/ts-refinement-085-02-snapshot.yml) | 2 | 2 |
| TSX · [`ts-refinement-085-02-tsx`](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/rules/tsx/search/ts-refinement-085-02-tsx.yml) | [Cases](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/tests/tsx/ts-refinement-085-02-tsx.yml) | [Ranges](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/tests/__snapshots__/ts-refinement-085-02-tsx-snapshot.yml) | 2 | 2 |

Integration tests · [Partial](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/integration/partial.test.mjs)

Counts refer to snippets, which can contain several matches. The [verification record](../index.md#verification) separates local tests from the historical batch results.
