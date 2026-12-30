# Broad written return annotations

[Rule catalog](../index.md) · [TS-066.01](../../typescript/partial.md#ts-066-01) · [Review data](../review-results.json)

`ts-refinement-066-01` · **Partial AST-Grep** · Project-specific checks · TypeScript / TSX

Inspect explicit returns on `normalizeOptions` and `parseOptions` for optional object properties or outer nullish union branches.

## Review result

**Independent verdict** · Approved with limitations · [Review method](../index.md#independent-review)

- **11-A · Approved with limitations**. Both grammars found the whole named function declaration for a direct optional property or a parenthesized outer nullish union. Neither reported the optional input property, array element union, or an intersection branch. The advisory depends on an independently established output guarantee.
  `ts-refinement-066-01` (7 fresh probes), `ts-refinement-066-01-tsx` (7 fresh probes).
- **11-B · Approved with limitations**. The matcher implements the selected declaration contract in both grammars. It uses direct name and return_type fields, follows transparent outer grouping and nested union branches for null/undefined, and checks only immediate object property signatures for optionality. The full function-declaration range is stable and omits the outer export wrapper. Whether those fields can actually be required depends on implementation invariants.
  `ts-refinement-066-01` (7 fresh probes), `ts-refinement-066-01-tsx` (7 fresh probes).

**Independent findings**

- The return_type field and immediate-child operators keep the type inspection out of parameters and bodies. broad-return handles the object and union alternatives. nullable-branch recurses through unions and parentheses only. The shared optional-property predicate selects a property_signature with a direct question-mark token.
- The diagnostic covers the function declaration, including its body but excluding an enclosing export wrapper. The separate intersection check reported only its type alias in the mixed fixture.
- The shared optional-property utility detects the actual immediate question-mark token on a property_signature. The paired parser utility behaves identically. The local recursive nullable-branch and broad-return predicates descend through the intended type nodes only.
- The message describes a review question. Read-only optional and required siblings produce one declaration hit. Named intersection rule 370-05 owns the separate intersection alias probe in the same file.

**Catalog verdict** · Approved with limitations · [Review method](../index.md#review-method)

A nullable value inside another generic type falls outside the outer contract.

Related design guidance · [TS-066](../../typescript/partial.md#ts-066)

**What changed**

F11. The matcher unwraps parentheses around the return type. It stops at generic arguments and nested properties.

**Where judgment is needed**

The implementation may preserve absence intentionally, and an alias can hide optionality.

## Running the check

The YAML defaults to `off`. Run `npm run ast-grep:partial:scoped` after enrollment or preview the example at `info`. See the [Partial policy guide](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/README.md#partial-checks).

> Review broad written return annotations on configured normalizers.

The example targets `workers/example--api/src/options.{ts,tsx,mts,cts}`.

To preview this policy in the configured paths, run the following from the repository root.

````sh
./node_modules/.bin/ast-grep scan --filter '^(ts-refinement-066-01|ts-refinement-066-01-tsx)$' --info=ts-refinement-066-01 --info=ts-refinement-066-01-tsx
````

## Examples

### Matches

````ts
function normalizeOptions(input: Raw): { timeout?: number } { return {} }
````

### Alternative

````ts
function normalizeOptions(input: Raw): { timeout: number } { return {timeout: 500} }
````

### Outside this check

````ts
function normalizeOptions(input: Raw): Result<Options | null> { return parse(input) }
````

## Responding to a finding

Document which fields the normalizer actually guarantees. Tighten its output only when defaults or validation establish that guarantee.

This check supplies no `rewrite`, `transform` or `fix`.

Reusable profiles are tracked in [#41 · Project path enrollment profiles](https://github.com/skyjaflaum/dev/issues/41).

## Implementation and evidence

**Rule types** · Atomic · Relational · Composite · Utility

Shared predicates · [`optional-property`](../utilities.md#optional-property)

Local predicates · [`broad-return`](../utilities.md#ts-refinement-066-01-broad-return) · [`nullable-branch`](../utilities.md#ts-refinement-066-01-nullable-branch)

| Parser and rule | Native test | Snapshot | Matches | Nonmatches |
| --- | --- | --- | ---: | ---: |
| TypeScript · [`ts-refinement-066-01`](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/rules/typescript/scoped/ts-refinement-066-01.yml) | [Cases](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/tests/typescript/ts-refinement-066-01.yml) | [Ranges](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/tests/__snapshots__/ts-refinement-066-01-snapshot.yml) | 5 | 7 |
| TSX · [`ts-refinement-066-01-tsx`](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/rules/tsx/scoped/ts-refinement-066-01-tsx.yml) | [Cases](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/tests/tsx/ts-refinement-066-01-tsx.yml) | [Ranges](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/tests/__snapshots__/ts-refinement-066-01-tsx-snapshot.yml) | 5 | 7 |

Integration tests · [Partial](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/integration/partial.test.mjs)

Counts refer to snippets, which can contain several matches. The [verification record](../index.md#verification) separates local tests from the historical batch results.
