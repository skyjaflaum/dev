# Local named signature types

[Rule catalog](../index.md) · [TS-263.01](../../typescript/partial.md#ts-263-01) · [Review data](../review-results.json)

`ts-refinement-263-01` · **Partial AST-Grep** · Project-specific checks · TypeScript / TSX

Review a local named type exposed through a directly exported function signature, including overload, ambient, and generator forms.

## Limitation review

**Latest verdict** · Approved with limitations · 27 December 2026

| Limitation | Disposition | Follow-up |
| --- | --- | --- |
| Same-file bare direct named references only. Buried or inferred references, aliases, declaration merging, barrels and package export conditions need resolution. | Document | Keep explicit exported and inferred return examples paired, and add qualified or nested alias cases only if the inventory is deliberately broadened. |
| A local name can already be public via merged declarations or barrel. Adding export changes supported API. | Type-aware tooling | Emit public declarations and compile structural use, direct named imports and barrel imports before proposing an export change. Inspect the actual package entry point and any merged symbol declarations. |

The structured review records fixtures, diagnostic ranges and the decisions from both review passes. [Review evidence](../review-results.json)

## Repair verification

**Repair review verdict** · Approved with limitations

A bare local named type directly written in an exported signature produces one declaration diagnostic. Resolved aliasing, buried references, merged symbols, and barrel exports require review.

6 original reproducer checks passed. 10 fresh Sol probes. [TypeScript cases](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/tests/typescript/ts-refinement-263-01.yml) · [Tsx cases](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/tests/tsx/ts-refinement-263-01-tsx.yml) · [Integration regression](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/integration/compiler-regressions.test.mjs)

## Original independent review

**Independent verdict** · Changes required · [Review method](../index.md#independent-review)

- **12-A · Changes required**. The rule connects a top-level local interface or alias to direct name annotations in ordinary exported function declarations. Both parsers miss a public overload signature using the same local type while the public implementation uses a wider type, because signature-export only accepts function_declaration.
  `ts-refinement-263-01` (7 fresh probes), `ts-refinement-263-01-tsx` (8 fresh probes).
- **12-B · Changes required**. Top-level capture, sibling traversal, direct annotation and export-list handling work on implemented functions. Both parsers miss a local type that occurs only in a directly exported overload signature, where the public type is actually consumed.
  `ts-refinement-263-01` (7 fresh probes), `ts-refinement-263-01-tsx` (7 fresh probes).

**Adjudication · ADJ-07**. Both parsers miss a local type used directly by public overload, ambient and generator signatures. The design looks for a sibling exported function that repeats the local name in a direct annotation and does not restrict the contract to ordinary implementations.

**Independent findings**

- The local top-level declaration is the diagnostic range for an ordinary exported function, and an explicit export list silences the finding.
- The local signature utility requires `function_declaration`. An overload whose implementation uses a wider type still exposes the local type in emitted declarations, as do the ambient and generator fixtures.

**Catalog verdict** · Approved with limitations · [Review method](../index.md#review-method)

The declaration can occur before or after the function. A shadowing generic parameter changes which type the name denotes.

Related design guidance · [TS-263](../../typescript/partial.md#ts-263)

**Where judgment is needed**

A barrel export or a merged declaration can already make the type public.

## Running the check

The YAML defaults to `off`. Run `npm run ast-grep:partial:scoped` after enrollment or preview the example at `info`. See the [Partial policy guide](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/README.md#partial-checks).

> Export signature types used by public APIs.

The example targets `workers/example--api/src/public-api.{ts,tsx,mts,cts}`.

To preview this policy in the configured paths, run the following from the repository root.

````sh
./node_modules/.bin/ast-grep scan --filter '^(ts-refinement-263-01|ts-refinement-263-01-tsx)$' --info=ts-refinement-263-01 --info=ts-refinement-263-01-tsx
````

## Examples

### Matches

````ts
interface Query { key: string }
export function find(token: string, q: Query) { return q.key }

````

The primary snapshot highlights `interface Query { key: string }`.

### Alternative

````ts
export interface Query { key: string }; export function find(q: Query) { return q.key }
````

### Outside this check

````ts
interface Local { key: string }; export function unrelated<Local>(x: Local): Local { return x }
````

## Responding to a finding

Check what a package consumer can name through the supported entrypoint before exporting more types.

This check supplies no `rewrite`, `transform` or `fix`.

Reusable profiles are tracked in [#41 · Project path enrollment profiles](https://github.com/skyjaflaum/dev/issues/41).

## Implementation and evidence

**Rule types** · Atomic · Relational · Composite · Utility

Local predicates · `exported-name` · `local-type-annotation` · `signature-export` · `uses-local-type`

| Parser and rule | Native test | Snapshot | Matches | Nonmatches |
| --- | --- | --- | ---: | ---: |
| TypeScript · [`ts-refinement-263-01`](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/rules/typescript/scoped/ts-refinement-263-01.yml) | [Cases](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/tests/typescript/ts-refinement-263-01.yml) | [Ranges](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/tests/__snapshots__/ts-refinement-263-01-snapshot.yml) | 8 | 8 |
| TSX · [`ts-refinement-263-01-tsx`](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/rules/tsx/scoped/ts-refinement-263-01-tsx.yml) | [Cases](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/tests/tsx/ts-refinement-263-01-tsx.yml) | [Ranges](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/tests/__snapshots__/ts-refinement-263-01-tsx-snapshot.yml) | 8 | 8 |

Integration tests · [Partial](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/integration/partial.test.mjs)

Counts refer to snippets, which can contain several matches. The [verification record](../index.md#verification) separates local tests from the historical batch results.

## Explicit return and emitted package contract

Both parsers report the exact interface span `[0, 31)` in an enrolled file. The exported function names the local interface in its return annotation.

```ts
interface Query { key: string } declare const result: Query; export function find(): Query { return result; }
```

The same function with an inferred return yields zero findings in a separate enrolled file.

```ts
interface Query { key: string } declare const result: Query; export function find() { return result; }
```

[Configured replay](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/integration/enrollments.test.mjs)

The TypeScript 5.9.3 fixture compiles real package-entry consumers against emitted declarations. Structural use succeeds. A named `Query` import fails with TS2305 until the emitted entry exports the type. Review merged declarations and barrels before changing the API.
[Compiler fixture](https://github.com/skyjaflaum/dev/blob/main/.github/config/type-refinement/tests/milestone-public-contracts.test.mjs)
