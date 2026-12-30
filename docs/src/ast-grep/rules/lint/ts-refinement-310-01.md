# Plain object aliases under an interface convention

[Rule catalog](../index.md) · [TS-310.01](../../typescript/strong.md#ts-310-01) · [Review data](../review-results.json)

`ts-refinement-310-01` · **Strong AST-Grep** · Advisory lint · TypeScript / TSX

Select an alias whose immediate value is an object type without a direct mapped clause.

## Review result

**Independent verdict** · Approved with limitations · [Review method](../index.md#independent-review)

- **02-A · Approved with limitations**. A type_alias_declaration must have an immediate object_type in the value field. A neighbor-only check excludes mapped clauses immediately under an index signature of that object. A nested mapped type remains eligible. Alias-level ranges exclude export and can include a trailing semicolon. A numeric index hint or inner any warning has a separate actionable range.
  `ts-refinement-310-01` (5 fresh probes), `ts-refinement-310-01-tsx` (6 fresh probes).
- **02-B · Approved with limitations**. The direct alias value field must be object_type and its direct mapped index clause is excluded. Whole declarations were reported. Nested mapped values and ordinary indexes remained eligible, while wrapping and direct modifier-bearing mapped syntax stayed outside scope.
  `ts-refinement-310-01` (6 fresh probes), `ts-refinement-310-01-tsx` (6 fresh probes).

**Independent findings**

- The default info message is conditional. Advisory lint suits an adopted interface convention. Search is appropriate for an inventory before applying that convention.
- The immediate-field and direct-mapped checks behave the same in both parsers.
- The diagnostic covers exported and generic aliases as advisory candidates. Consider identifying the prerequisite interface convention plainly in the main wording.

**Catalog verdict** · Approved with limitations · [Review method](../index.md#review-method)

An ordinary index signature or a nested mapped property still leaves an object alias at the outer level. An intersection, grouped object or direct mapped type is outside the check.

Related design guidance · [TS-310](../../typescript/partial.md#ts-310)

**Where judgment is needed**

Interfaces permit declaration merging and can differ in implicit index-signature assignability. A style preference alone cannot establish equivalence.

## Running the check

`npm run ast-grep:lint` runs this advisory at `info`. Findings do not block a pull request.

> Consider an interface if this object type does not rely on alias behavior.

The [authored-source filters](../index.md#file-scope) apply under `workers/` and `packages/`.

## Examples

### Matches

````ts
type Options = { timeoutMs: number }
````

### Alternative

````ts
interface Options { timeoutMs: number }
````

### Outside this check

````ts
type Flags<T> = { [K in keyof T]: boolean }
````

## Responding to a finding

Use an interface only when its merging and assignability behavior fit the contract. Check public consumers before converting an exported type.

**Automatic edit decision** · No CLI rewrite, YAML `fix`, or transform. Alias merging, shadowing and assignability need checker-backed review; keep this as manual review. See [#40 · Automatic source changes](https://github.com/skyjaflaum/dev/issues/40).

## Implementation and evidence

**Rule types** · Atomic · Relational · Composite

| Parser and rule | Native test | Snapshot | Matches | Nonmatches |
| --- | --- | --- | ---: | ---: |
| TypeScript · [`ts-refinement-310-01`](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/rules/typescript/lint/ts-refinement-310-01.yml) | [Cases](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/tests/typescript/ts-refinement-310-01.yml) | [Ranges](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/tests/__snapshots__/ts-refinement-310-01-snapshot.yml) | 4 | 4 |
| TSX · [`ts-refinement-310-01-tsx`](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/rules/tsx/lint/ts-refinement-310-01-tsx.yml) | [Cases](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/tests/tsx/ts-refinement-310-01-tsx.yml) | [Ranges](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/tests/__snapshots__/ts-refinement-310-01-tsx-snapshot.yml) | 4 | 4 |

Integration tests · [Scans](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/integration/scans.test.mjs)

Counts refer to snippets, which can contain several matches. The [verification record](../index.md#verification) separates local tests from the historical batch results.
