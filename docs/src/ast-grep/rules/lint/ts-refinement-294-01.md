# Wrapper spellings in type references

[Rule catalog](../index.md) · [TS-294.01](../../typescript/strong.md#ts-294-01) · [Review data](../review-results.json)

`ts-refinement-294-01` · **Strong AST-Grep** · Advisory lint · TypeScript / TSX

Find unqualified type references spelled `String`, `Number`, `Boolean`, `Symbol` or `BigInt`.

## Review result

**Independent verdict** · Approved with limitations · [Review method](../index.md#independent-review)

- **02-A · Approved with limitations**. The exact wrapper-name regex and type_identifier anchor identify syntax candidates, with field-scoped exclusions for name declarations, qualification and import/export contexts. Infer-type declaration exclusion counts the first immediate type identifier. Both parsers warn on unqualified references in interface extends and class implements, while excluding qualified type forms and runtime class extends.
  `ts-refinement-294-01` (8 fresh probes), `ts-refinement-294-01-tsx` (9 fresh probes).
- **02-B · Approved with limitations**. Exact type_identifier spellings are selected. Neighbor and field constraints exclude declaration names and qualified references. Import and export specifiers are structurally excluded. The infer predicate excludes the first type identifier and preserves a matching constraint.
  `ts-refinement-294-01` (7 fresh probes), `ts-refinement-294-01-tsx` (7 fresh probes).

**Independent findings**

- The range is the spelling only. The type reference warning and the configurable runtime constructor advisory own different ranges in the same file.
- Suitable as advisory lint with the conditional message. Search serves inventory where the codebase intentionally uses many names that shadow wrapper types.
- A locally imported Number warned only at its type-reference use. This exercises the documented resolution limit.
- The label hint in tuple elements can mark the same Number. The actions are distinct.

**Catalog verdict** · Approved with limitations · [Review method](../index.md#review-method)

A name introduced by a declaration is distinct from a reference in its body. Generic arguments, mapped values and constraints can still contain references.

Related design guidance · [TS-294](../../typescript/partial.md#ts-294)

**What changed**

The exclusions now apply to the declared name, including mapped and inferred names, while preserving adjacent references in constraints and bodies.

**Where judgment is needed**

A local or imported name may shadow the built-in. A caller may intentionally pass a boxed value.

## Running the check

`npm run ast-grep:lint` runs this advisory at `warning`. Findings do not block a pull request.

> Use the lowercase primitive spelling if this reference names a built-in wrapper.

The [authored-source filters](../index.md#file-scope) apply under `workers/` and `packages/`.

## Examples

### Matches

````ts
type Name = String
````

The primary snapshot highlights `String`.

### Alternative

````ts
type Name = string
````

### Outside this check

````ts
type Name = Domain.String
````

## Responding to a finding

Resolve the symbol and inspect representative callers before choosing the lowercase primitive. Review constructor calls separately.

**Automatic edit decision** · No CLI rewrite, YAML `fix`, or transform. Wrapper names may be shadowed and constructor or instance behavior can differ from primitive types; keep this as manual review. See [#40 · Automatic source changes](https://github.com/skyjaflaum/dev/issues/40).

## Implementation and evidence

**Rule types** · Atomic · Relational · Composite

| Parser and rule | Native test | Snapshot | Matches | Nonmatches |
| --- | --- | --- | ---: | ---: |
| TypeScript · [`ts-refinement-294-01`](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/rules/typescript/lint/ts-refinement-294-01.yml) | [Cases](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/tests/typescript/ts-refinement-294-01.yml) | [Ranges](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/tests/__snapshots__/ts-refinement-294-01-snapshot.yml) | 9 | 10 |
| TSX · [`ts-refinement-294-01-tsx`](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/rules/tsx/lint/ts-refinement-294-01-tsx.yml) | [Cases](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/tests/tsx/ts-refinement-294-01-tsx.yml) | [Ranges](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/tests/__snapshots__/ts-refinement-294-01-tsx-snapshot.yml) | 9 | 10 |

Integration tests · [Scans](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/integration/scans.test.mjs)

Counts refer to snippets, which can contain several matches. The [verification record](../index.md#verification) separates local tests from the historical batch results.
