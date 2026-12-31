# Widening of named discriminants

[Rule catalog](../index.md) · [TS-021.01](../../typescript/partial.md#ts-021-01) · [Review data](../review-results.json)

`ts-refinement-021-01` · **Partial AST-Grep** · Project-specific checks · TypeScript / TSX

Review a plain named binding with a direct object initializer and a written string discriminant for potential widening.

## Limitation review

**Latest verdict** · Approved with limitations · 27 December 2026

| Limitation | Disposition | Follow-up |
| --- | --- | --- |
| Only plain identifier bindings with direct object initializers and configured literal string keys/values. Annotations, destructuring, grouped or satisfies expressions, nested, escaped/computed keys and templates can be excluded. | Document | Document direct identifier and initializer requirements. Keep destructured or annotated bindings separate from grouped and satisfies initializer controls. |
| Syntactic tag does not establish inferred type or consumers. Intentional mutable widening and later spread override make a finding context dependent. | Type-aware tooling | Check the inferred tag, intended writes and consumer assignability. Exercise both spread orders before suggesting a narrow or readonly contract. |

The structured review records fixtures, diagnostic ranges and the decisions from both review passes. [Review evidence](../review-results.json)

## Observed initializer syntax matrix

The configured TypeScript and TSX scans use these direct source forms:

| Initializer | Result |
| --- | --- |
| `const job = { kind: 'flush' }` | Reported: direct object initializer on an identifier. |
| `const grouped = ({ kind: 'flush' })` | Quiet: parenthesized initializer. |
| `const { kind } = { kind: 'flush' }` | Quiet: destructuring declaration, not an identifier target. |
| `const annotated: Job = { kind: 'flush' }` | Quiet: explicit variable annotation. |
| `const checked = { kind: 'flush' } satisfies Job` | Quiet: initializer is a satisfies expression. |

The matrix describes structural matching. Widening, spread precedence, writes, and downstream consumers need the project checker; see the [compiler evidence](https://github.com/skyjaflaum/dev/blob/main/.agents/skills/typescript-worker-refinement/references/ingress-and-inference.md#check-inference-spreads-and-consumers).

## Repair verification

**Repair review verdict** · Approved with limitations

Both parsers reported a named later declarator with a quoted discriminant. Destructuring and a written binding annotation stayed quiet. The initializer shape leaves its inferred type to TypeScript.

8 original reproducer checks passed. 6 fresh Sol probes. [TypeScript cases](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/tests/typescript/ts-refinement-021-01.yml) · [Tsx cases](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/tests/tsx/ts-refinement-021-01-tsx.yml)

## Compiler evidence: widening and spread order

A synthetic isolated TypeScript 5.9.3 fixture compiled with `strict` and `noEmit`. With a union-valued object spread last, the resulting `kind` remained the union; placing a literal-valued spread last retained the `"flush"` literal and satisfied a literal consumer. The same consumer rejected the union-valued result with TS2322. Reassigning the ordinary mutable property compiled, while assigning to the `as const` property produced TS2540. The check records compiler behavior separately from the AST initializer matrix above. [Compiler fixture](https://github.com/skyjaflaum/dev/blob/main/.github/config/type-refinement/tests/compiler.test.mjs).

## Original independent review

**Independent verdict** · Changes required · [Review method](../index.md#independent-review)

- **10-A · Changes required**. Both parsers diagnose a destructuring declaration whose initializer is an object literal. The declaration creates no object local for a later discriminated use, even though the check is designed to review widening of an object local’s tag.
  `ts-refinement-021-01` (8 fresh probes), `ts-refinement-021-01-tsx` (8 fresh probes).
- **10-B · Changes required**. Both parsers reported a false positive on destructuring an initializer whose literal tag is discarded. The intended plain object local is absent, yet the matcher tests the initializer without checking the declarator name node.
  `ts-refinement-021-01` (9 fresh probes), `ts-refinement-021-01-tsx` (9 fresh probes).

**Adjudication · ADJ-06**. Both parsers report compiler-valid object destructuring even when the syntax introduces no variable at all. The design calls for a plain object local whose discriminant may widen, and the matcher does not constrain the declarator name field.

**Independent findings**

- The valid minimal reproducer is const {} = { kind: 'work' };. The concrete syntax tree has an object_pattern in the name field. Extracting the tag under a different name and an empty nested binding pattern also matched. None names the initialized object.
- The originally proposed unrelated-key binding was reproduced syntactically but TypeScript rejects it with TS2353. The empty and renamed binding cases confirm the false positive on valid source.
- The matcher scans a direct object initializer and direct string literal kind or type pair with exact key spelling. Explicit annotations, satisfies, nested properties and string concatenation stayed quiet. The observed syntax alone cannot prove widening.

**Catalog verdict** · Approved with limitations · [Review method](../index.md#review-method)

The keys can be quoted. An unrelated label field does not qualify.

Related design guidance · [TS-021](../../typescript/partial.md#ts-021)

**Where judgment is needed**

The property may need to change, and the matcher cannot establish its inferred type.

## Running the check

The YAML defaults to `off`. Run `npm run ast-grep:partial:scoped` after enrollment or preview the example at `info`. See the [Partial policy guide](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/README.md#partial-checks).

> Review widened named discriminants in direct object initializers.

The example targets `workers/example--api/src/jobs.{ts,tsx,mts,cts}`.

To preview this policy in the configured paths, run the following from the repository root.

````sh
./node_modules/.bin/ast-grep scan --filter '^(ts-refinement-021-01|ts-refinement-021-01-tsx)$' --info=ts-refinement-021-01 --info=ts-refinement-021-01-tsx
````

## Examples

### Matches

````ts
const job = { kind: 'flush' }
````

The primary snapshot highlights `job = { kind: 'flush' }`.

### Alternative

````ts
const job: Job = { kind: 'flush' }
````

### Outside this check

````ts
const job = { label: "flush" }
````

## Responding to a finding

Confirm the intended tag type with the compiler before adding a discriminated contract.

This check supplies no `rewrite`, `transform` or `fix`.

Reusable profiles are tracked in [#41 · Project path enrollment profiles](https://github.com/skyjaflaum/dev/issues/41).

## Implementation and evidence

**Rule types** · Atomic · Relational · Composite

| Parser and rule | Native test | Snapshot | Matches | Nonmatches |
| --- | --- | --- | ---: | ---: |
| TypeScript · [`ts-refinement-021-01`](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/rules/typescript/scoped/ts-refinement-021-01.yml) | [Cases](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/tests/typescript/ts-refinement-021-01.yml) | [Ranges](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/tests/__snapshots__/ts-refinement-021-01-snapshot.yml) | 3 | 3 |
| TSX · [`ts-refinement-021-01-tsx`](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/rules/tsx/scoped/ts-refinement-021-01-tsx.yml) | [Cases](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/tests/tsx/ts-refinement-021-01-tsx.yml) | [Ranges](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/tests/__snapshots__/ts-refinement-021-01-tsx-snapshot.yml) | 3 | 3 |

Integration tests · [Partial](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/integration/partial.test.mjs)

Counts refer to snippets, which can contain several matches. The [verification record](../index.md#verification) separates local tests from the historical batch results.
