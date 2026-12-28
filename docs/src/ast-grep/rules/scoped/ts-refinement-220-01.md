# Exhaustiveness marker in a designated switch

[Rule catalog](../index.md) · [TS-220.01](../../typescript/partial.md#ts-220-01) · [Review data](../review-results.json)

`ts-refinement-220-01` · **Partial AST-Grep** · Project-specific checks · TypeScript / TSX

Review the configured switch when no direct never marker is present in the supported location. Inspect each eligible declarator and normalize grouping around the discriminant.

## Limitation review

**Latest verdict** · Approved with limitations · 27 December 2026

| Limitation | Disposition | Follow-up |
| --- | --- | --- |
| Marker is recognized by written syntactic name and location, not proof helper accepts never. Marker behind another condition is excluded. | Document | Document the supported direct locations and include a nested marker and unrelated variable as controls. Check a real never contract in the owning project when acting on exhaustiveness. |

The structured review records fixtures, diagnostic ranges and the decisions from both review passes. [Review evidence](../review-results.json)

## Repair verification

**Repair review verdict** · Approved with limitations

Both parsers recognized a typed never declarator in the middle of a declaration in the direct default or immediate following statement. Deep grouping around job.kind preserved the candidate, and another variable did not satisfy the marker. The matcher uses the written name.

8 original reproducer checks passed. 10 fresh Sol probes. [TypeScript cases](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/tests/typescript/ts-refinement-220-01.yml) · [Tsx cases](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/tests/tsx/ts-refinement-220-01-tsx.yml) · [Integration regression](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/integration/compiler-regressions.test.mjs)

## Original independent review

**Independent verdict** · Changes required · [Review method](../index.md#independent-review)

- **12-A · Changes required**. The switch owner, exact discriminant, shallow default traversal and next-statement search work as designed in both grammars. The implementation misses a direct typed let initializer that satisfies the intended never marker contract and independently rejects an added union member under the compiler.
  `ts-refinement-220-01` (8 fresh probes), `ts-refinement-220-01-tsx` (9 fresh probes).
- **12-B · Changes required**. Direct marker and sibling boundaries behave as designed for the tested forms. Both parsers report correctly typed never declarations when the never declarator shares a const statement or uses let. The TypeScript compiler accepts both closed-union examples and rejects both after a member is added.
  `ts-refinement-220-01` (8 fresh probes), `ts-refinement-220-01-tsx` (8 fresh probes).

**Adjudication · ADJ-07**. A valid never marker in a `let` declaration or later in a multi-declarator `const` is treated as absent in both parsers. The design calls for a never assignment in the direct default or next sibling, and both forms provide the intended compile-time check.

**Independent findings**

- The standalone const is recognized and an intervening non-comment statement blocks next-sibling recognition. Additional parentheses around the same discriminant also cause a false negative.
- A call on a shadowed local named `job` suppresses the diagnostic. The existing design explicitly limits the check to spelling and requires review of the referenced binding and helper contract.

**Catalog verdict** · Approved with limitations · [Review method](../index.md#review-method)

An assertion hidden behind another condition does not establish the expected direct marker.

Related design guidance · [TS-220](../../typescript/partial.md#ts-220)

**What changed**

F05. Direct `assertNever(job)` and `job satisfies never` statements work with either semicolon style in the default arm or immediately after the switch.

**Where judgment is needed**

A helper can have the expected name without accepting only `never`.

## Running the check

The YAML defaults to `off`. Run `npm run ast-grep:partial:scoped` after enrollment or preview the example at `info`. See the [Partial policy guide](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/README.md#partial-checks).

> Check that every job kind is handled.

The example targets `workers/example--api/src/jobs.{ts,tsx,mts,cts}`.

To preview this policy in the configured paths, run the following from the repository root.

````sh
./node_modules/.bin/ast-grep scan --filter '^(ts-refinement-220-01|ts-refinement-220-01-tsx)$' --info=ts-refinement-220-01 --info=ts-refinement-220-01-tsx
````

## Examples

### Matches

````ts
switch (job.kind) { default: { if (fallback) { assertNever(job) } } }
````

### Alternative

````ts
switch (job.kind) { case "run": return; default: return assertNever(job) }
````

### Outside this check

````ts
switch (other.kind) { default: throw new Error() }
````

## Responding to a finding

Add a typed exhaustiveness assertion and prove that adding a new union member produces a compiler error.

This check supplies no `rewrite`, `transform` or `fix`.

Reusable profiles are tracked in [#41 · Project path enrollment profiles](https://github.com/skyjaflaum/dev/issues/41).

## Implementation and evidence

**Rule types** · Atomic · Relational · Composite · Utility

Local predicates · `exhaustiveness-marker` · `job-kind`

| Parser and rule | Native test | Snapshot | Matches | Nonmatches |
| --- | --- | --- | ---: | ---: |
| TypeScript · [`ts-refinement-220-01`](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/rules/typescript/scoped/ts-refinement-220-01.yml) | [Cases](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/tests/typescript/ts-refinement-220-01.yml) | [Ranges](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/tests/__snapshots__/ts-refinement-220-01-snapshot.yml) | 11 | 15 |
| TSX · [`ts-refinement-220-01-tsx`](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/rules/tsx/scoped/ts-refinement-220-01-tsx.yml) | [Cases](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/tests/tsx/ts-refinement-220-01-tsx.yml) | [Ranges](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/tests/__snapshots__/ts-refinement-220-01-tsx-snapshot.yml) | 11 | 15 |

Integration tests · [Partial](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/integration/partial.test.mjs)

Counts refer to snippets, which can contain several matches. The [verification record](../index.md#verification) separates local tests from the historical batch results.
