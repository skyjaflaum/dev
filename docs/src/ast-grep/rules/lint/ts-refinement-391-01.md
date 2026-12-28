# Flag authored namespace declarations

[Rule catalog](../index.md) · [TS-391.01](../../typescript/strong.md#ts-391-01) · [Review data](../review-results.json)

`ts-refinement-391-01` · **Strong AST-Grep** · Advisory lint · TypeScript / TSX

Report a nonambient namespace or identifier-named module, including a dotted name.

## Review result

**Independent verdict** · Approved with limitations · [Review method](../index.md#independent-review)

- **03-A · Approved with limitations**. The internal_module and module anchors accept only direct identifier or nested_identifier names. The shared ancestor utility excludes ambient declaration, augmentation and global declaration trees.
  `ts-refinement-391-01` (5 fresh probes), `ts-refinement-391-01-tsx` (5 fresh probes).
- **03-B · Approved with limitations**. Both parser variants recognize identifier and dotted namespace/module names via the direct name field, including a four-segment legacy module. End-bounded ambient traversal excludes nested declarations and quoted ambient module augmentations. Applicability depends on the application module convention and namespace consumers.
  `ts-refinement-391-01` (4 fresh probes), `ts-refinement-391-01-tsx` (4 fresh probes).

**Catalog verdict** · Approved · [Review method](../index.md#review-method)

The identifier check excludes string module specifiers. Searching the entire ancestry also excludes declarations nested inside a global augmentation.

Related design guidance · [TS-391](../../typescript/partial.md#ts-391)

**Where judgment is needed**

An existing namespace may merge declarations or initialize runtime values that consumers depend on.

## Running the check

`npm run ast-grep:lint` runs this advisory at `warning`. Findings do not block a pull request.

> Use ES module exports or document why this namespace is required.

The [authored-source filters](../index.md#file-scope) apply under `workers/` and `packages/`.

## Examples

### Matches

````ts
export namespace App.Forms {}
````

The primary snapshot highlights `namespace App.Forms {}`.

### Alternative

````ts
export const value = 1
````

### Outside this check

````ts
declare namespace App { namespace Inner {} }
````

## Responding to a finding

Prefer module exports for new application code. Check public names, merge behavior and initialization before replacing an existing namespace.

This check supplies no `rewrite`, `transform` or `fix`.

## Implementation and evidence

**Rule types** · Atomic · Relational · Composite · Utility

Shared predicates · [`nonambient-declaration`](../utilities.md#nonambient-declaration)

| Parser and rule | Native test | Snapshot | Matches | Nonmatches |
| --- | --- | --- | ---: | ---: |
| TypeScript · [`ts-refinement-391-01`](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/rules/typescript/lint/ts-refinement-391-01.yml) | [Cases](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/tests/typescript/ts-refinement-391-01.yml) | [Ranges](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/tests/__snapshots__/ts-refinement-391-01-snapshot.yml) | 3 | 4 |
| TSX · [`ts-refinement-391-01-tsx`](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/rules/tsx/lint/ts-refinement-391-01-tsx.yml) | [Cases](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/tests/tsx/ts-refinement-391-01-tsx.yml) | [Ranges](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/tests/__snapshots__/ts-refinement-391-01-tsx-snapshot.yml) | 3 | 4 |

Integration tests · [Scans](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/integration/scans.test.mjs)

Counts refer to snippets, which can contain several matches. The [verification record](../index.md#verification) separates local tests from the historical batch results.
