# Constructor parameter properties

[Rule catalog](../index.md) · [TS-335.02](../../typescript/strong.md#ts-335-02) · [Review data](../review-results.json)

`ts-refinement-335-02` · **Strong AST-Grep** · Advisory lint · TypeScript / TSX

Report parameter properties in nonambient instance constructors, including ordinary and escaped quoted constructor names.

## Repair verification

**Current verdict** · Approved

The configured advisory reports whole constructor parameter properties for ordinary and escaped quoted constructor names. Computed names, readonly nested in the parameter type, and unrelated methods are excluded.

10 original reproducer checks passed. 10 fresh Sol probes. [TypeScript cases](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/tests/typescript/ts-refinement-335-02.yml) · [Tsx cases](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/tests/tsx/ts-refinement-335-02-tsx.yml) · [Integration regression](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/integration/verifier.test.mjs) · [Integration regression](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/integration/compiler-regressions.test.mjs)

Use the npm command for verified results. Its native YAML and snapshots show candidates.

## Original independent review

**Independent verdict** · Changes required · [Review method](../index.md#independent-review)

- **03-A · Changes required**. The modifier and immediate parameter/class checks reach actual parameter properties on ordinary and quoted constructors, including class expressions, optional/defaulted parameters, and override. The name regex compares raw text and misses a compiler-valid escaped quoted spelling of constructor in both grammars.
  `ts-refinement-335-02` (8 fresh probes), `ts-refinement-335-02-tsx` (8 fresh probes).
- **03-B · Changes required**. Both parsers agree on optional, initialized, accessibility, override and readonly parameter shapes in the normal fixtures. The raw-name regex misses the cooked constructor name when a quoted name uses an escape. TypeScript 5.9.3 emits the constructor field and assignment and rejects the parameter property under erasableSyntaxOnly for the same source.
  `ts-refinement-335-02` (7 fresh probes), `ts-refinement-335-02-tsx` (7 fresh probes).

**Adjudication · ADJ-01**. Both grammars miss compiler-valid escape sequences in quoted constructor names. TypeScript emits a constructor field and an assignment, and reports TS1294 under erasableSyntaxOnly. The ordinary quoted control produces the expected warning range.

**Independent findings**

- The class with the hex escape in the quoted constructor name compiles to a real parameter property but produces zero findings in both parsers. The matching parameter should receive one warning at byte offsets 34–53.

**Catalog verdict** · Approved · [Review method](../index.md#review-method)

A read-only array type and a parameter named `readonly` do not create a field. Nested callback parameters belong to their own signature.

Related design guidance · [TS-335](../../typescript/partial.md#ts-335)

**What changed**

The constructor-name test now accepts ordinary and quoted spellings and excludes a computed member named by an expression.

**Where judgment is needed**

Moving a field assignment can affect initialization order, inherited setters and the point at which `super()` completes.

## Running the check

`npm run ast-grep:lint` runs this advisory at `warning`. Findings do not block a pull request.

> Declare the field and assign it explicitly when the project requires erasable syntax.

The [authored-source filters](../index.md#file-scope) apply under `workers/` and `packages/`.

## Examples

### Matches

````ts
class C { "constructor"(readonly id: string) {} }
````

The primary snapshot highlights `readonly id: string`.

### Alternative

````ts
class C { readonly id: string; constructor(id: string) { this.id = id } }
````

### Outside this check

````ts
class C { constructor(ids: readonly string[]) {} }
````

## Responding to a finding

If the project requires erasable syntax, declare the field and assign it explicitly. Preserve the original access level and initialization order.

This check supplies no `rewrite`, `transform` or `fix`.

## Implementation and evidence

**Rule types** · Atomic · Relational · Composite

Shared predicates · [`written-instance-constructor`](../utilities.md#written-instance-constructor)

| Parser and rule | Native test | Snapshot | Matches | Nonmatches |
| --- | --- | --- | ---: | ---: |
| TypeScript · [`ts-refinement-335-02`](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/rules/typescript/lint/ts-refinement-335-02.yml) | [Cases](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/tests/typescript/ts-refinement-335-02.yml) | [Ranges](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/tests/__snapshots__/ts-refinement-335-02-snapshot.yml) | 9 | 9 |
| TSX · [`ts-refinement-335-02-tsx`](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/rules/tsx/lint/ts-refinement-335-02-tsx.yml) | [Cases](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/tests/tsx/ts-refinement-335-02-tsx.yml) | [Ranges](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/tests/__snapshots__/ts-refinement-335-02-tsx-snapshot.yml) | 9 | 9 |

Integration tests · [Scans](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/integration/scans.test.mjs)

Counts refer to snippets, which can contain several matches. The [verification record](../index.md#verification) separates local tests from the historical batch results.
