# Find explicit any constraints

[Rule catalog](../index.md) · [TS-390.01](../../typescript/strong.md#ts-390-01) · [Review data](../review-results.json)

`ts-refinement-390-01` · **Strong AST-Grep** · Opt-in searches · TypeScript / TSX

Find a type parameter whose direct constraint is the keyword `any`, including parameters with a default.

## Review result

**Independent verdict** · Approved · [Review method](../index.md#independent-review)

- **06-A · Approved**. Both grammars match only a type parameter with the literal any as the immediate constraint type. The range includes the complete parameter, including a const modifier or default when present. The exact syntax is suited to opt-in search.
  `ts-refinement-390-01` (4 fresh probes), `ts-refinement-390-01-tsx` (4 fresh probes).
- **06-B · Approved**. The type_parameter node must have a direct constraint field whose immediate type is exactly predefined any. Both parsers matched comments, defaults and separate qualifying parameters, and excluded nested, parenthesized and inferred constraints with the expected ranges.
  `ts-refinement-390-01` (5 fresh probes), `ts-refinement-390-01-tsx` (6 fresh probes).

**Independent findings**

- The direct-child bounds intentionally skip nested type structure. There are no metavariables, utility dependencies, rewrite or fix. The diagnostic asks a review question, which is appropriate for a local syntax hit.
- The field anchor and immediate children express the intended syntax directly. No utility capture or unbounded traversal is involved. The whole parameter, including its default when present, is the useful search range.
- Opt-in search suits an inventory. Default lint separately flags the any token. Removing or tightening a bound can change the public contract, and removing a TSX arrow bound can require a comma. Keep fixes, rewrites and transforms disabled.

**Catalog verdict** · Approved · [Review method](../index.md#review-method)

A distributive conditional also uses `extends` but has no type-parameter constraint at that position. A nested type argument does not qualify.

Related design guidance · [TS-390](../../typescript/partial.md#ts-390)

**What changed**

The matcher now checks the constraint field itself so a default value no longer hides the bound.

**Where judgment is needed**

The spelling alone cannot determine whether callers benefit from a tighter bound. A general explicit-any warning can also occur in the separate lint run.

## Running the check

`npm run ast-grep:search` enables this check at `info` for that run. The YAML defaults to `off`.

> Review whether this type parameter needs a meaningful constraint.

The [authored-source filters](../index.md#file-scope) apply under `workers/` and `packages/`.

## Examples

### Matches

````ts
function f<T extends any>(x: T): T { return x }
````

The primary snapshot highlights `T extends any`.

### Alternative

````ts
function f<T>(x: T): T { return x }
````

### Outside this check

````ts
type X<T> = T extends any ? T : never
````

## Responding to a finding

Choose a bound based on operations the implementation needs. When removing a bound from a generic TSX arrow, retain disambiguating syntax.

This check supplies no `rewrite`, `transform` or `fix`.

## Implementation and evidence

**Rule types** · Atomic · Relational

| Parser and rule | Native test | Snapshot | Matches | Nonmatches |
| --- | --- | --- | ---: | ---: |
| TypeScript · [`ts-refinement-390-01`](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/rules/typescript/search/ts-refinement-390-01.yml) | [Cases](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/tests/typescript/ts-refinement-390-01.yml) | [Ranges](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/tests/__snapshots__/ts-refinement-390-01-snapshot.yml) | 3 | 4 |
| TSX · [`ts-refinement-390-01-tsx`](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/rules/tsx/search/ts-refinement-390-01-tsx.yml) | [Cases](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/tests/tsx/ts-refinement-390-01-tsx.yml) | [Ranges](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/tests/__snapshots__/ts-refinement-390-01-tsx-snapshot.yml) | 3 | 4 |

Integration tests · [Scans](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/integration/scans.test.mjs)

Counts refer to snippets, which can contain several matches. The [verification record](../index.md#verification) separates local tests from the historical batch results.
