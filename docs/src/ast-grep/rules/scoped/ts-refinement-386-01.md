# Review assertions on authored registry literals

[Rule catalog](../index.md) · [TS-386.01](../../typescript/partial.md#ts-386-01) · [Review data](../review-results.json)

`ts-refinement-386-01` · **Partial AST-Grep** · Project-specific checks · TypeScript / TSX

Find an object literal asserted to a target type as the direct value of the binding named `registry`.

## Review result

**Independent verdict** · Approved with limitations · [Review method](../index.md#independent-review)

- **14-A · Approved with limitations**. The focused registry advisory meets its published contract. Both parsers use a direct variable-declarator value and the exact registry binding name, so unrelated bindings and wrapped assertions are excluded while direct object values are reported.
  `ts-refinement-386-01` (10 fresh probes), `ts-refinement-386-01-tsx` (10 fresh probes).
- **14-B · Approved with limitations**. The shared assertion utility recognizes direct or grouped object operands and ignores const assertions. The immediate variable_declarator value field and exact-name child enforce registry ownership in both grammars. This supports a manual suggestion in explicitly chosen registries.
  `ts-refinement-386-01` (8 fresh probes), `ts-refinement-386-01-tsx` (7 fresh probes).

**Independent findings**

- The shared unadorned-object-assertion utility recursively unwraps immediate object-operand parentheses and excludes const assertions. TS supports direct as and angle forms. TSX checks only as. The inside value field and the has name field make the intended relationship explicit.
- The contextual registry check reports only the assertion. Activating 288-01 and 288-03 yields three nested ranges for a plain, unannotated and undocumented registry binding. The checks respectively address registration inference, annotation and documentation. The separately scoped Worker default export check does not share the binding.
- The grouped assertion in a declaration list, a typed registry and the TypeScript angle branch all matched the assertion only. An object property named registry and const assertions were quiet.
- On the unannotated exported registry, broader rules 288-01 and 288-03 reported a declarator and statement respectively while this rule reported the assertion. The typed registry still triggered this check and 288-03 but suppressed 288-01. An adjacent justification comment suppressed 288-03 while the registry intent check remained. The shared handler assertion utility consumer was independently exercised in the separate entrypoint control.

**Catalog verdict** · Approved with limitations · [Review method](../index.md#review-method)

The initializer must belong to that name. A `satisfies` expression already checks the chosen contract.

Related design guidance · [TS-386](../../typescript/partial.md#ts-386)

**Where judgment is needed**

An intentional assertion can widen a public API. A replacement may change which keys callers see.

## Running the check

The YAML defaults to `off`. Run `npm run ast-grep:partial:scoped` after enrollment or preview the example at `hint`. See the [Partial policy guide](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/README.md#partial-checks).

> Consider satisfies so the registry is checked and authored keys remain visible.

The example targets `workers/example--api/src/registry.{ts,tsx,mts,cts}`.

To preview this policy in the configured paths, run the following from the repository root.

````sh
./node_modules/.bin/ast-grep scan --filter '^(ts-refinement-386-01|ts-refinement-386-01-tsx)$' --hint=ts-refinement-386-01 --hint=ts-refinement-386-01-tsx
````

## Examples

### Matches

````ts
const registry = { health: healthHandler } as Record<string, Handler>
````

The primary snapshot highlights `{ health: healthHandler } as Record<string, Handler>`.

### Alternative

````ts
const registry = { health: healthHandler } satisfies Record<string, Handler>
````

### Outside this check

````ts
const unrelated = { health: healthHandler } as Record<string, Handler>
````

## Responding to a finding

Consider `satisfies` and verify inferred keys and downstream consumer types.

This check supplies no `rewrite`, `transform` or `fix`.

Reusable profiles are tracked in [#41 · Project path enrollment profiles](https://github.com/skyjaflaum/dev/issues/41).

## Implementation and evidence

**Rule types** · Atomic · Relational · Composite · Utility

Shared predicates · [`unadorned-object-assertion`](../utilities.md#unadorned-object-assertion)

| Parser and rule | Native test | Snapshot | Matches | Nonmatches |
| --- | --- | --- | ---: | ---: |
| TypeScript · [`ts-refinement-386-01`](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/rules/typescript/scoped/ts-refinement-386-01.yml) | [Cases](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/tests/typescript/ts-refinement-386-01.yml) | [Ranges](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/tests/__snapshots__/ts-refinement-386-01-snapshot.yml) | 3 | 5 |
| TSX · [`ts-refinement-386-01-tsx`](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/rules/tsx/scoped/ts-refinement-386-01-tsx.yml) | [Cases](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/tests/tsx/ts-refinement-386-01-tsx.yml) | [Ranges](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/tests/__snapshots__/ts-refinement-386-01-tsx-snapshot.yml) | 2 | 4 |

Integration tests · [Partial](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/integration/partial.test.mjs)

Counts refer to snippets, which can contain several matches. The [verification record](../index.md#verification) separates local tests from the historical batch results.
