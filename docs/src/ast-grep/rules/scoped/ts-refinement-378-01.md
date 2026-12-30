# Find CommonJS in ESM migration scope

[Rule catalog](../index.md) · [TS-378.01](../../typescript/partial.md#ts-378-01) · [Review data](../review-results.json)

`ts-refinement-378-01` · **Partial AST-Grep** · Project-specific checks · TypeScript / TSX

Inventory supported top-level CommonJS assignments or direct const require initializers. Inspect each declarator independently of position and type annotation.

## Limitation review

**Latest verdict** · Approved with limitations · 27 December 2026

| Limitation | Disposition | Follow-up |
| --- | --- | --- |
| Inventory covers top-level direct const require and module.exports or named exports assignments. Nested/indirect calls, let/var and computed export names are outside scope. | Document | Show a const with two eligible declarators and exact module.exports and exports.name assignment spans. Include nested, wrapped, computed and let/var examples beside them. |
| Lexical require spelling can match a locally shadowed non-CommonJS function. | Type-aware tooling | Resolve the require, module and exports identifiers in the owning project and compare their provenance with a local shadow. Verify runtime interoperability separately. |
| Matching does not determine module resolution, interop, side effects or loading order. | SKILL | Run the original and migrated modules under the actual CJS and ESM entry environments. Use a dependency that logs its evaluation and check order, export shape and conditional load behavior. |

The structured review records fixtures, diagnostic ranges and the decisions from both review passes. [Review evidence](../review-results.json)

## Repair verification

**Repair review verdict** · Approved with limitations

Both parsers reported one whole const statement for multiple require declarators and the exact assignment expressions without semicolons for module.exports and exports.name. Default scans, unenrolled paths, and nested or indirect uses stayed quiet. The inventory is lexical.

4 original reproducer checks passed. 10 fresh Sol probes. [TypeScript cases](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/tests/typescript/ts-refinement-378-01.yml) · [Tsx cases](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/tests/tsx/ts-refinement-378-01-tsx.yml)

## Original independent review

**Independent verdict** · Changes required · [Review method](../index.md#independent-review)

- **14-A · Changes required**. The program-level CommonJS inventory misses type-annotated const require declarations and depends on whether the require call is the first declarator. The same valid program-level CommonJS initializer was reported first and skipped after an unrelated binding in both parsers.
  `ts-refinement-378-01` (15 fresh probes), `ts-refinement-378-01-tsx` (16 fresh probes).
- **14-B · Approved with limitations**. The three pattern branches match plain const-require declarations and direct export assignments. Immediate program/statement boundaries exclude nested and unbraced conditional expressions. The selected migration scope and informational output fit an inventory.
  `ts-refinement-378-01` (9 fresh probes), `ts-refinement-378-01-tsx` (9 fresh probes).

**Adjudication · ADJ-09**. Both parsers report an otherwise identical top-level require initializer when it is first in a const declaration and miss it after an unrelated declarator. They also miss an annotated const initializer. These are direct CommonJS forms in the selected migration scope.

**Independent findings**

- Standalone program-level module.exports and exports.name assignments match. Nested blocks and unbraced conditionals suppress those matches as intended.
- Computed export names and let declarations fall outside the selected patterns. A locally shadowed require still matches, consistent with a lexical migration inventory.

**Catalog verdict** · Approved with limitations · [Review method](../index.md#review-method)

This includes a constant initialized by `require`, an assignment to `module.exports` or a named assignment to `exports`. Nested calls are excluded.

Related design guidance · [TS-378](../../typescript/partial.md#ts-378)

**Where judgment is needed**

Resolution, interop, side effects and loading order can change under ECMAScript modules.

## Running the check

The YAML defaults to `off`. Run `npm run ast-grep:partial:scoped` after enrollment or preview the example at `info`. See the [Partial policy guide](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/README.md#partial-checks).

> Review direct CommonJS syntax in this migration scope.

The example targets `workers/example--api/src/legacy-adapter.{ts,tsx,mts,cts}`.

To preview this policy in the configured paths, run the following from the repository root.

````sh
./node_modules/.bin/ast-grep scan --filter '^(ts-refinement-378-01|ts-refinement-378-01-tsx)$' --info=ts-refinement-378-01 --info=ts-refinement-378-01-tsx
````

## Verified declaration and export spans

In both parsers, `const a = require("a"), b = require("b");` reports the full lexical declaration including its semicolon. Direct `module.exports = a` and `exports.run = b` report their assignment expressions without semicolons. Computed `exports["x"] = b` is quiet. These fixtures use the enrolled legacy-adapter path; they make no claim about JavaScript file scope or runtime module behavior.

## Examples

### Matches

Both files report the lexical declaration containing the same call. TypeScript 5.9.3, using separate strict projects with no ambient type packages, resolves the first call to the ambient function declaration and the second to the implemented local function. Both compile cleanly.

```ts
declare function require(name: string): unknown;
const local = require("foo");
```

```ts
function require(name: string): unknown { return name; }
const local = require("foo");
```

Check module interoperability separately before migrating a resolved loader call.

### Alternative

````ts
import top from 'foo'
````

### Outside this check

````ts
function nested() { const nested = require('foo'); module.exports = handler; } if (enabled) { exports.run = handler; }
````

## Responding to a finding

Review the package format and importers. Convert the module and its consumer tests together.

This check supplies no `rewrite`, `transform` or `fix`.

Reusable profiles are tracked in [#41 · Project path enrollment profiles](https://github.com/skyjaflaum/dev/issues/41).

## Implementation and evidence

**Rule types** · Atomic · Relational · Composite

| Parser and rule | Native test | Snapshot | Matches | Nonmatches |
| --- | --- | --- | ---: | ---: |
| TypeScript · [`ts-refinement-378-01`](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/rules/typescript/scoped/ts-refinement-378-01.yml) | [Cases](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/tests/typescript/ts-refinement-378-01.yml) | [Ranges](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/tests/__snapshots__/ts-refinement-378-01-snapshot.yml) | 7 | 5 |
| TSX · [`ts-refinement-378-01-tsx`](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/rules/tsx/scoped/ts-refinement-378-01-tsx.yml) | [Cases](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/tests/tsx/ts-refinement-378-01-tsx.yml) | [Ranges](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/tests/__snapshots__/ts-refinement-378-01-tsx-snapshot.yml) | 7 | 5 |

Integration tests · [Partial](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/integration/partial.test.mjs)

Counts refer to snippets, which can contain several matches. The [verification record](../index.md#verification) separates local tests from the historical batch results.
