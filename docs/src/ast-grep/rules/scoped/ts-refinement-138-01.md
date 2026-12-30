# Bare any in a parameter annotation

[Rule catalog](../index.md) · [TS-138.01](../../typescript/partial.md#ts-138-01) · [Review data](../review-results.json)

`ts-refinement-138-01` · **Partial AST-Grep** · Project-specific checks · TypeScript / TSX

Review explicit bare `any` on a named required or optional parameter in the selected API. Directly annotated constructor types and call signatures are in scope. Standalone function type nodes are excluded.

## Review result

**Independent verdict** · Approved with limitations · [Review method](../index.md#independent-review)

- **11-A · Approved with limitations**. The rule found direct bare any on named parameters in both grammars and skipped a generic type argument and a function type parameter. The result is a policy prompt and shares some syntax with the general explicit-any warning.
  `ts-refinement-138-01` (7 fresh probes), `ts-refinement-138-01-tsx` (7 fresh probes).
- **11-B · Approved with limitations**. In both grammars the rule locates direct bare any on named required or optional parameters, including defaulted parameters, and filters out rest, destructured bindings and parameters nested in a function_type node. Constructor types and interface call/construct signatures receive a hint. The chosen precise replacement depends on callers.
  `ts-refinement-138-01` (11 fresh probes), `ts-refinement-138-01-tsx` (11 fresh probes).

**Adjudication · ADJ-07**. Both parsers honor the direct bare `any` and named parameter criteria. A constructor signature and a call signature can expose the same written contract as a function implementation. The native function type exclusion is specific to `function_type` ancestry.

**Independent findings**

- Constructor parameters, including a parameter property, and direct parameters in interface call and construct signatures are reported. A standalone constructor type is reported, while one nested inside a function type is excluded by its ancestor.
- Grouped `any` and rest bindings stay quiet. The rule identifies the annotation spelling and scope. The contract that would replace it depends on callers.

**Catalog verdict** · Approved with limitations · [Review method](../index.md#review-method)

An array element typed `any` and a function-type parameter are outside the direct check.

Related design guidance · [TS-138](../../typescript/partial.md#ts-138)

**Where judgment is needed**

The expected contract depends on the values callers supply.

## Running the check

The YAML defaults to `off`. Run `npm run ast-grep:partial:scoped` after enrollment or preview the example at `hint`. See the [Partial policy guide](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/README.md#partial-checks).

> Review whether this parameter needs any.

The example targets `workers/example--api/src/api.{ts,tsx,mts,cts}`.

To preview this policy in the configured paths, run the following from the repository root.

````sh
./node_modules/.bin/ast-grep scan --filter '^(ts-refinement-138-01|ts-refinement-138-01-tsx)$' --hint=ts-refinement-138-01 --hint=ts-refinement-138-01-tsx
````

## Examples

### Matches

````ts
function count(items: any) { return items.length }
````

The primary snapshot highlights `items: any`.

### Alternative

````ts
function count(items: readonly unknown[]) { return items.length }
````

### Outside this check

````ts
function f(...items: any[]) {}
````

## Responding to a finding

Use `unknown` for opaque input or name the required capability and check consumers.

This check supplies no `rewrite`, `transform` or `fix`.

Reusable profiles are tracked in [#41 · Project path enrollment profiles](https://github.com/skyjaflaum/dev/issues/41).

## Implementation and evidence

**Rule types** · Atomic · Relational · Composite

| Parser and rule | Native test | Snapshot | Matches | Nonmatches |
| --- | --- | --- | ---: | ---: |
| TypeScript · [`ts-refinement-138-01`](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/rules/typescript/scoped/ts-refinement-138-01.yml) | [Cases](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/tests/typescript/ts-refinement-138-01.yml) | [Ranges](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/tests/__snapshots__/ts-refinement-138-01-snapshot.yml) | 2 | 5 |
| TSX · [`ts-refinement-138-01-tsx`](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/rules/tsx/scoped/ts-refinement-138-01-tsx.yml) | [Cases](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/tests/tsx/ts-refinement-138-01-tsx.yml) | [Ranges](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/tests/__snapshots__/ts-refinement-138-01-tsx-snapshot.yml) | 2 | 5 |

Integration tests · [Partial](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/integration/partial.test.mjs)

Counts refer to snippets, which can contain several matches. The [verification record](../index.md#verification) separates local tests from the historical batch results.
