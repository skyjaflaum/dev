# Parameters used as object keys

[Rule catalog](../index.md) · [TS-091.02](../../typescript/partial.md#ts-091-02) · [Review data](../review-results.json)

`ts-refinement-091-02` · **Partial AST-Grep** · Advisory lint · TypeScript / TSX

Review direct indexed reads on the owning function's parameters when the key has a written string type. Recognize optional keys and distinguish reads from destinations and invocation targets.

## Limitation review

**Latest verdict** · Approved with limitations · 27 December 2026

| Limitation | Disposition | Follow-up |
| --- | --- | --- |
| Written string key and same-owner parameter identity are syntactic. Destructuring/loop destinations and transparent wrapped callees are excluded, but computed keys and arguments are reads. | Document | Document the two bare parameter names and written string key type. Verify both variant spans with evaluated computed keys and defaults, destructuring and loop targets, wrapped callee and call argument controls, alongside the shared read-access consumer regression. |
| Index signatures, prior guards and shadowing can justify or alter interpretation. Spelling alone cannot establish types or binding identity. | Type-aware tooling | Use a TypeScript project with production strictness. Resolve both parameter and use-site symbols, inspect the narrowed key at the access and compare a `Record<string, V>` with a finite object and arbitrary string. Check guard-based narrowing and compile callers after any keyof change. |

The structured review records fixtures, diagnostic ranges and the decisions from both review passes. [Review evidence](../review-results.json)

## Repair verification

**Repair review verdict** · Approved with limitations

Destructuring and loop destinations and wrapped callees are excluded. Computed keys, defaults, indexes and call arguments still report the exact evaluated indexed access.

10 original reproducer checks passed. 12 fresh Sol probes. [TypeScript cases](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/tests/typescript/ts-refinement-091-02.yml) · [Tsx cases](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/tests/tsx/ts-refinement-091-02-tsx.yml) · [Integration regression](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/integration/read-access-repairs.test.mjs)

## Compiler evidence: narrowing and key symbols

A synthetic isolated TypeScript 5.9.3 fixture compiled with `strict` and `noEmit`. Guarded access on a finite object and unguarded access on `Record<string, number>` compiled; unguarded access on the finite object produced exactly TS7053. In a nested shadowing case, the guard referenced the parameter declaration while the indexed access referenced the inner `const key`. This demonstrates why spelling alone cannot establish binding identity. [Compiler fixture](https://github.com/skyjaflaum/dev/blob/main/.github/config/type-refinement/tests/compiler.test.mjs).

## Original independent review

**Independent verdict** · Changes required · [Review method](../index.md#independent-review)

- **07-A · Changes required**. Ordered field captures and a callable stop bound select a useful same-name bracket-access candidate, but the read-access utility misclassifies array destructuring writes and for-of assignment targets in both parsers. The published indexed-read contract is violated.
  `ts-refinement-091-02` (10 fresh probes), `ts-refinement-091-02-tsx` (10 fresh probes).
- **07-B · Changes required**. The capture and callable-boundary checks implement the intended name correlation, but the shared read-access utility reports destructuring targets, for-of assignment targets and non-null call operands as indexed reads in both parsers.
  `ts-refinement-091-02` (12 fresh probes), `ts-refinement-091-02-tsx` (12 fresh probes).

**Adjudication · ADJ-04**. The published rule is for indexed reads. Standard destructuring and loop assignment targets and a non-null-wrapped callee were reported in both grammars. The same required-parameter gate also omits an otherwise qualifying guarded optional string index.

**Independent findings**

- Both parsers recognized the same-name direct indexed read, a parenthesized read and a call-argument read. Parenthesized direct assignments and direct or parenthesized invocation targets were excluded.
- Both parsers reported the inner subscript under array and object assignment patterns, the left side of a for-of statement, and the subscript in a non-null-wrapped callee. All these probes passed strict TypeScript compilation in both source grammars. The shared utility recurses through parentheses but lacks these other path and field roles.
- A subscript used to compute an outer write key and a subscript used as an outer write receiver both remained genuine reads. A required string parameter narrowed by an ordinary guard was still found; the guarded optional parameter was missed. Binding identity and closed keys still need type-aware review.

**Catalog verdict** · Approved with limitations · [Review method](../index.md#review-method)

The matcher compares parameter names with the receiver and index in the same function declaration.

Related design guidance · [TS-091](../../typescript/partial.md#ts-091)

**What changed**

F06. The receiver and key must have distinct parameter names. The rule skips writes, deletes and callable targets even through parentheses.

**Where judgment is needed**

An index signature, an earlier guard or shadowed binding can justify the access.

## Running the check

`npm run ast-grep:partial` enables this check at `hint` for that run. The YAML defaults to `off`.

> Review string-keyed object access for a keyof relationship.

The [authored-source filters](../index.md#file-scope) apply under `workers/` and `packages/`.

## Examples

### Matches

````ts
function get(obj: Info, key: string) { return obj[key] }
````

The primary snapshot highlights `obj[key]`.

### Alternative

````ts
function get(obj: Info, key: keyof Info) { return obj[key] }
````

### Outside this check

````ts
function get(obj: Info, key: number) { return obj[key] }
````

## Responding to a finding

Use `keyof` or a constrained key parameter if callers must choose a declared property.

This check supplies no `rewrite`, `transform` or `fix`.

## Implementation and evidence

**Rule types** · Atomic · Relational · Composite · Utility

Shared predicates · [`callable-boundary`](../utilities.md#callable-boundary) · [`read-access`](../utilities.md#read-access)

| Parser and rule | Native test | Snapshot | Matches | Nonmatches |
| --- | --- | --- | ---: | ---: |
| TypeScript · [`ts-refinement-091-02`](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/rules/typescript/lint/ts-refinement-091-02.yml) | [Cases](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/tests/typescript/ts-refinement-091-02.yml) | [Ranges](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/tests/__snapshots__/ts-refinement-091-02-snapshot.yml) | 7 | 12 |
| TSX · [`ts-refinement-091-02-tsx`](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/rules/tsx/lint/ts-refinement-091-02-tsx.yml) | [Cases](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/tests/tsx/ts-refinement-091-02-tsx.yml) | [Ranges](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/tests/__snapshots__/ts-refinement-091-02-tsx-snapshot.yml) | 7 | 12 |

Integration tests · [Partial](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/integration/partial.test.mjs)

Counts refer to snippets, which can contain several matches. The [verification record](../index.md#verification) separates local tests from the historical batch results.
