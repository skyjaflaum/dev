# Imports in global-script declarations

[Rule catalog](../index.md) · [TS-399.01](../../typescript/partial.md#ts-399-01) · [Review data](../review-results.json)

`ts-refinement-399-01` · **Partial AST-Grep** · Project-specific checks · TypeScript

Find top-level imports in explicitly selected global-script declaration files.

## Review result

**Independent verdict** · Approved with limitations · [Review method](../index.md#independent-review)

- **15-A · Approved with limitations**. The immediate program-parent check correctly separates top-level import statements from nested ambient-module imports, inline import types and internal aliases. It still reports imports in deliberately external modules, where consumer behavior must determine whether any change is needed.
  `ts-refinement-399-01` (6 fresh probes).
- **15-B · Approved with limitations**. The matcher selects import_statement with a direct program parent in the selected file. Side-effect imports and external import-equals matched alongside the published type-only example. Nested ambient-module imports, import types and an internal namespace import-equals were excluded. Valid deliberate global augmentation still requires human judgment.
  `ts-refinement-399-01` (7 fresh probes).

**Independent findings**

- The rule has no utility dependency. The immediate program relationship limits the primary span to the entire top-level import statement.
- Side-effect imports and external import-equals declarations matched. Ambient-module nested imports, internal import aliases and inline imports did not.
- The enrollment wrapper handled .d.ts, .d.mts and .d.cts. The synthetic policy used hint severity to exercise an override.
- The direct-parent bound and exact example file path are appropriate. The rule spans the import statement and uses no helper. The TypeScript parser handles the selected .d.ts path, with declaration-extension changes demonstrated by separate enrollment.
- The browser Node-dependency rule was exercised on a separate dist declaration. It owns the dependency specifier there, while 399-01 owns an import statement in its configured global declaration.

**Catalog verdict** · Approved with limitations · [Review method](../index.md#review-method)

Type-only imports also affect module classification. A global augmentation alone does not match.

Related design guidance · [TS-399](../../typescript/partial.md#ts-399)

**Where judgment is needed**

Other declarations and compiler settings may already place the file in module scope.

## Running the check

The YAML defaults to `off`. Run `npm run ast-grep:partial:scoped` after enrollment or preview the example at `info`. See the [Partial policy guide](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/README.md#partial-checks).

> Check whether this top-level import changes intended global-script declarations.

The example targets `workers/example--api/types/globals.d.ts`.

To preview this policy in the configured paths, run the following from the repository root.

````sh
./node_modules/.bin/ast-grep scan --filter '^(ts-refinement-399-01)$' --info=ts-refinement-399-01
````

## Examples

### Matches

````ts
import type { Schema } from 'schema-lib'
````

### Alternative

````ts
type Schema = import('schema-lib').Schema
````

### Outside this check

````ts
declare global { interface Window {} }
````

## Responding to a finding

Verify intended visibility in a consumer project. Consider an inline import type for a global script.

This check supplies no `rewrite`, `transform` or `fix`.

Reusable profiles are tracked in [#41 · Project path enrollment profiles](https://github.com/skyjaflaum/dev/issues/41).

## Implementation and evidence

**Rule types** · Atomic · Relational · Composite

| Parser and rule | Native test | Snapshot | Matches | Nonmatches |
| --- | --- | --- | ---: | ---: |
| TypeScript · [`ts-refinement-399-01`](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/rules/typescript/scoped/ts-refinement-399-01.yml) | [Cases](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/tests/typescript/ts-refinement-399-01.yml) | [Ranges](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/tests/__snapshots__/ts-refinement-399-01-snapshot.yml) | 1 | 1 |

Integration tests · [Partial](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/integration/partial.test.mjs)

Counts refer to snippets, which can contain several matches. The [verification record](../index.md#verification) separates local tests from the historical batch results.
