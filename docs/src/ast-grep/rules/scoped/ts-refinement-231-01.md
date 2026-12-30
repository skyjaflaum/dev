# Explicit contract on a named registry

[Rule catalog](../index.md) · [TS-231.01](../../typescript/strong.md#ts-231-01) · [Review data](../review-results.json)

`ts-refinement-231-01` · **Strong AST-Grep** · Project-specific checks · TypeScript / TSX

Require the enrolled registry's written Record contract. Reject built-in open key types at enrollment, then verify that a named alias resolves to a finite key set.

## Limitation review

**Latest verdict** · Approved with limitations · 27 December 2026

| Limitation | Disposition | Follow-up |
| --- | --- | --- |
| Matching is exact enrolled declarator spelling within enrolled files, including nested shadowing. Wrapped initializer, factory and alias registries are outside direct-object coverage. | Document | Document exact registry and key spelling, direct annotation or satisfies form, and same-name nested declarations inside enrolled files. Retain the no-enrollment and off-path controls. |
| A named key alias may resolve to an open domain and local Record may be shadowed. Syntax does not resolve symbol or finite key set. Primitive open key enrollment is now rejected, superseding historical validator defect. | Type-aware tooling | Resolve the Record symbol and inspect required properties and index signatures. Compile complete and missing finite keys, string and pattern aliases, and a local Record shadow before relying on coverage. |
| Enrollment rejects primitive `string`. A named key type can still resolve to an open domain. | Document · wording corrected | The page now records primitive rejection. Use the separate compiler check to verify that an enrolled alias resolves to a finite key type. |

The structured review records fixtures, diagnostic ranges and the decisions from both review passes. [Review evidence](../review-results.json)

## Repair verification

**Repair review verdict** · Approved with limitations

Both parsers honored the enrolled registry name and named Record key. The enrollment validator rejected primitive open key types and accepted Season. A named alias can still resolve to an open type, which requires TypeScript verification.

2 original reproducer checks passed. 10 fresh Sol probes. [TypeScript cases](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/tests/typescript/ts-refinement-231-01.yml) · [Tsx cases](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/tests/tsx/ts-refinement-231-01-tsx.yml) · [Integration regression](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/integration/compiler-regressions.test.mjs)

## Original independent review

**Independent verdict** · Changes required · [Review method](../index.md#independent-review)

- **04-A · Approved with limitations**. The scoped check enforced the written name and direct Record annotation or satisfies spelling in both grammars. The predicate leaves the finite meaning of the key type and the identity of the Record type to the compiler and project.
  `ts-refinement-231-01` (16 fresh probes), `ts-refinement-231-01-tsx` (16 fresh probes).
- **04-B · Changes required**. Both canonical matchers enforce the direct configured forms in their default configuration. The real enrollment runner admits keyType string and then treats Record<string, number> as the required finite key contract, despite the explicit exclusion of open key domains.
  `ts-refinement-231-01` (5 fresh probes), `ts-refinement-231-01-tsx` (5 fresh probes).

**Adjudication · ADJ-02**. The enrollment runner treats the built-in string type as a permitted key-name option. This exempts an explicitly open Record in both parsers and asks the finite-alias controls to use the open string contract.

**Independent findings**

- The actual validation command exits 0 for `keyType: "string"`. The configured matcher then accepts `Record<string, number>` and instructs the finite-alias alternative to declare the finite string key contract.
- Enrollment with the finite `Season` name restores the intended matching in both parsers. The appointed alias still needs compiler verification for finiteness.

**Catalog verdict** · Approved with limitations · [Review method](../index.md#review-method)

The example registry is `outcomes` and its key type is `Outcome`. A broad `Record<string, V>` does not establish that spelling. Both names can be configured per project.

Related design guidance · [TS-231](../../typescript/partial.md#ts-231)

**Where judgment is needed**

Enrollment rejects the primitive spelling `string`. Verify that an accepted named alias resolves to a finite key type. Helpers, aliases and computed registries require separate review.

## Running the check

The YAML defaults to `off`. The [sample enrollment](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/examples/enrollments.json) uses `warning`. Select the project files and severity in the [enrollment configuration](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/enrollments.json), then run `npm run ast-grep:lint:scoped`.

> Declare the finite Outcome key contract on this registry.

The example targets `workers/example--api/src/registry.{ts,tsx,mts,cts}`.

## Examples

### Matches

````ts
const outcomes = { ok: 200 }
````

The primary snapshot highlights `outcomes = { ok: 200 }`.

### Alternative

````ts
const outcomes: Record<Outcome, number> = { ok: 200 }
````

### Outside this check

````ts
const outcomes = registry()
````

## Responding to a finding

Use the finite domain of keys in the annotation or `satisfies` clause. Ask the compiler to check missing and extra keys.

This check supplies no `rewrite`, `transform` or `fix`.

Reusable profiles are tracked in [#41 · Project path enrollment profiles](https://github.com/skyjaflaum/dev/issues/41).

## Implementation and evidence

**Rule types** · Atomic · Relational · Composite · Utility

Local predicates · `registry-contract` · `registry-name`

| Parser and rule | Native test | Snapshot | Matches | Nonmatches |
| --- | --- | --- | ---: | ---: |
| TypeScript · [`ts-refinement-231-01`](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/rules/typescript/scoped/ts-refinement-231-01.yml) | [Cases](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/tests/typescript/ts-refinement-231-01.yml) | [Ranges](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/tests/__snapshots__/ts-refinement-231-01-snapshot.yml) | 6 | 6 |
| TSX · [`ts-refinement-231-01-tsx`](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/rules/tsx/scoped/ts-refinement-231-01-tsx.yml) | [Cases](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/tests/tsx/ts-refinement-231-01-tsx.yml) | [Ranges](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/tests/__snapshots__/ts-refinement-231-01-tsx-snapshot.yml) | 6 | 6 |

Integration tests · [Scans](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/integration/scans.test.mjs) · [Enrollments](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/integration/enrollments.test.mjs) · [Enrollment validation](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/integration/enrollment-validation.test.mjs)

Counts refer to snippets, which can contain several matches. The [verification record](../index.md#verification) separates local tests from the historical batch results.

## Enrolled registry spelling and compiler keys

Enroll both files for `outcomes` with key type `Outcome`. Both parsers report exactly the inner `outcomes = {}` declarator.

```ts
const outcomes: Record<Outcome, number> = { ok: 200 }; function f() { const outcomes = {} }
```

The typed declarator and the matching `satisfies` initializer stay quiet. The positive source also stays quiet off the enrolled path and after enrollment is removed.

```ts
const outcomes: Record<Outcome, number> = { ok: 200 };
function f() { const outcomes = {} satisfies Record<Outcome, number>; }
```

[Configured replay](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/integration/enrollments.test.mjs)

The TypeScript 5.9.3 fixture checks fixed keys and index signatures on finite, open string and template-literal domains. It separately resolves the built-in and a shadowing local `Record`.
[Compiler fixture](https://github.com/skyjaflaum/dev/blob/main/.github/config/type-refinement/tests/milestone-public-contracts.test.mjs)
