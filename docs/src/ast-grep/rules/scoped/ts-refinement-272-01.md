# Declared receiver for known callback types

[Rule catalog](../index.md) · [TS-272.01](../../typescript/partial.md#ts-272-01) · [Review data](../review-results.json)

`ts-refinement-272-01` · **Partial AST-Grep** · Project-specific checks · TypeScript / TSX

Review the first parameter of the outer callback type on the designated alias. Transparent parentheses preserve the callback.

## Limitation review

**Latest verdict** · Approved with limitations · 27 December 2026

| Limitation | Disposition | Follow-up |
| --- | --- | --- |
| Only designated Visitor alias outer callback first parameter is considered. Union constituents and other aliases are excluded, and namespace-local same spelling can match. | Document | Show grouped direct Visitor, a namespace-local name match and exclusions for a different alias and a callback reached through an outer union or property. |
| Typed this including void satisfies syntax but invocation determines whether receiver is bound. | Type-aware tooling | Use strictBindCallApply to compare .call with the required receiver, an incompatible object and a bare invocation. Exercise the real invocation path if runtime binding is important. |

The structured review records fixtures, diagnostic ranges and the decisions from both review passes. [Review evidence](../review-results.json)

## Repair verification

**Repair review verdict** · Approved with limitations

Both parsers reported the grouped outer callback without a typed first receiver. A grouped typed receiver and a callback inside a property stayed quiet. Invocation determines whether the receiver is actually bound.

12 original reproducer checks passed. 6 fresh Sol probes. [TypeScript cases](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/tests/typescript/ts-refinement-272-01.yml) · [Tsx cases](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/tests/tsx/ts-refinement-272-01-tsx.yml)

## Original independent review

**Independent verdict** · Changes required · [Review method](../index.md#independent-review)

- **13-A · Changes required**. Both parsers correctly distinguish a generic direct Visitor function type, a typed first receiver and an optional parameter before this. Wrapping the same function-type alias in transparent parentheses hides the absent receiver in both parsers. A different Visitor alias inside a namespace is indistinguishable from the known callback using a file-level enrollment and spelling alone.
  `ts-refinement-272-01` (6 fresh probes), `ts-refinement-272-01-tsx` (6 fresh probes).
- **13-B · Changes required**. Both parsers honor the first typed this parameter and reject a nested receiver as a substitute. Both miss the same Visitor signature wrapped in a semantically transparent parenthesized type.
  `ts-refinement-272-01` (7 fresh probes), `ts-refinement-272-01-tsx` (7 fresh probes).

**Adjudication · ADJ-08**. Both parsers miss the same function-type Visitor alias when written with one or more transparent parenthesized_type wrappers. The original check calls for the alias’s own first parameter, which remains the same with grouping.

**Independent findings**

- A grouped alias exposes parenthesized_type on the direct value field, so the current function_type kind check fails before checking parameters. Ordinary and generic unwrapped aliases diagnose correctly. The whole alias is highlighted.
- Direct field checks and the filtered first-parameter ordinal correctly recognize a typed first this despite a leading comment and prevent a nested callback’s receiver from satisfying the outer signature.
- Other aliases and function-type constituents of an outer union remain outside the contract. A namespace-local Visitor with the same spelling does match, so enrolling the file requires a confirmed naming and runtime receiver policy.

**Catalog verdict** · Approved with limitations · [Review method](../index.md#review-method)

A receiver inside a nested callback cannot satisfy the outer signature. The check also accepts a `this` parameter typed as `void`.

Related design guidance · [TS-272](../../typescript/partial.md#ts-272)

**Where judgment is needed**

The invocation contract determines whether callers actually bind a receiver.

## Running the check

The YAML defaults to `off`. Run `npm run ast-grep:partial:scoped` after enrollment or preview the example at `info`. See the [Partial policy guide](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/README.md#partial-checks).

> Declare the callback receiver type.

The example targets `workers/example--api/src/visitors.{ts,tsx,mts,cts}`.

To preview this policy in the configured paths, run the following from the repository root.

````sh
./node_modules/.bin/ast-grep scan --filter '^(ts-refinement-272-01|ts-refinement-272-01-tsx)$' --info=ts-refinement-272-01 --info=ts-refinement-272-01-tsx
````

## Examples

### Matches

````ts
type Visitor = (record: RecordValue) => void
````

### Alternative

````ts
type Visitor = (this: Context, record: RecordValue) => void
````

### Outside this check

````ts
type Visitor = (/* receiver */ this: void) => void
````

## Responding to a finding

Declare the real receiver or `this: void` and verify the call sites.

This check supplies no `rewrite`, `transform` or `fix`.

Reusable profiles are tracked in [#41 · Project path enrollment profiles](https://github.com/skyjaflaum/dev/issues/41).

## Implementation and evidence

**Rule types** · Atomic · Relational · Composite

Local predicates · `visitor-without-receiver`

| Parser and rule | Native test | Snapshot | Matches | Nonmatches |
| --- | --- | --- | ---: | ---: |
| TypeScript · [`ts-refinement-272-01`](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/rules/typescript/scoped/ts-refinement-272-01.yml) | [Cases](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/tests/typescript/ts-refinement-272-01.yml) | [Ranges](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/tests/__snapshots__/ts-refinement-272-01-snapshot.yml) | 7 | 7 |
| TSX · [`ts-refinement-272-01-tsx`](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/rules/tsx/scoped/ts-refinement-272-01-tsx.yml) | [Cases](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/tests/tsx/ts-refinement-272-01-tsx.yml) | [Ranges](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/tests/__snapshots__/ts-refinement-272-01-tsx-snapshot.yml) | 7 | 7 |

Integration tests · [Partial](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/integration/partial.test.mjs)

Counts refer to snippets, which can contain several matches. The [verification record](../index.md#verification) separates local tests from the historical batch results.

## Namespace alias and runtime receiver

Both enrolled parser variants report the direct namespace-local `Visitor` alias at byte range `[14, 58)`.

```ts
namespace N { type Visitor = (record: RecordValue) => void }
```

A typed `this` parameter, an alternate alias, and a callback under an outer union stay quiet. A callback within an object property also falls outside the check.

```ts
namespace N { type Visitor = (this: void, record: RecordValue) => void; }
namespace Other {
  type Alternate = (record: RecordValue) => void;
  type Visitor = ((record: RecordValue) => void) | undefined;
}
```

[Configured replay](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/integration/enrollments.test.mjs)

Under TypeScript 5.9.3 with `strictBindCallApply`, `visit.call({ id: "a" }, "row")` compiles. A mismatched receiver and an unbound call produce TS2322 and TS2684. Trace the actual invocation to confirm the receiver is bound.
[Compiler fixture](https://github.com/skyjaflaum/dev/blob/main/.github/config/type-refinement/tests/milestone-public-contracts.test.mjs)
