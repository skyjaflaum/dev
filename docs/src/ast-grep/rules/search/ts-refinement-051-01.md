# Fulfillment-only then chains

[Rule catalog](../index.md) · [TS-051.01](../../typescript/partial.md#ts-051-01) · [Review data](../review-results.json)

`ts-refinement-051-01` · **Partial AST-Grep** · Opt-in searches · TypeScript / TSX

Inventory a returned fulfillment-only then chain with an expression arrow and exactly one written formal. Count optional, defaulted, destructured, and rest forms together.

## Limitation review

**Latest verdict** · Approved with limitations · 27 December 2026

| Limitation | Disposition | Follow-up |
| --- | --- | --- |
| Only returned fulfillment-only then calls with expression arrow and one written formal in closest async callable are covered. Rejection handlers and nested sync contexts are excluded. | Document | Document the non-optional direct .then call, expression arrow and sole written formal. Keep a trailing comma and default, rest or destructured formal positive, with optional chaining, extra formal, rejection handler and nearest synchronous callable negative. |
| Arbitrary thenables and rejection boundaries may behave differently under an await conversion. | SKILL | In the SKILL, resolve the receiver to its actual Promise or thenable implementation and trace where the original returns, rejects and runs finally. Compare native rejection and a custom thenable that returns a sentinel with the rewritten version, including observed result, catch path and cleanup order. |

The structured review records fixtures, diagnostic ranges and the decisions from both review passes. [Review evidence](../review-results.json)

## Repair verification

**Repair review verdict** · Approved with limitations

Both parsers counted a sole rest or typed destructured parameter and rejected two optional parameters. A nested synchronous callable stayed outside the outer async owner. The match leaves thenable and rejection semantics for review.

6 original reproducer checks passed. 8 fresh Sol probes. [TypeScript cases](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/tests/typescript/ts-refinement-051-01.yml) · [Tsx cases](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/tests/tsx/ts-refinement-051-01-tsx.yml)


## Follow-up evidence · fulfillment chain scope

The defaulted formal with trailing comma reports in TS and TSX. Optional chaining, a second callback formal, a rejection callback supplied as a second `.then` argument, and a nearest synchronous callable all stay quiet. Runtime Promise and custom thenable return, catch and finally paths are asserted separately in [control-flow evidence](https://github.com/skyjaflaum/dev/blob/main/.agents/skills/typescript-worker-refinement/references/control-flow.md#ts-05101--fulfillment-and-rejection).

## Original independent review

**Independent verdict** · Changes required · [Review method](../index.md#independent-review)

- **16-A · Changes required**. The nearest-callable boundary and return anchor worked in both parsers. The parenthesized callback predicate admits two parameters when an optional parameter comes before the first required/defaulted parameter. It also misses sole optional and destructured parameters covered by the broad description.
  `ts-refinement-051-01` (10 fresh probes), `ts-refinement-051-01-tsx` (10 fresh probes).
- **16-B · Changes required**. Both parsers correctly constrain the return to its nearest async callable, but the documented single-parameter contract includes one optional parameter or one destructured parameter. The formal-parameter branch rejects both valid structures, while an ordinary typed parameter with a default succeeds.
  `ts-refinement-051-01` (7 fresh probes), `ts-refinement-051-01-tsx` (8 fresh probes).

**Adjudication · ADJ-10**. Both grammars accept a valid two-formal callback with an optional parameter before a defaulted parameter. They reject sole optional and sole destructured parameters despite the published one-parameter contract.

**Independent findings**

- The formal-parameters branch counts the first required_parameter and only looks forward for additional parameters. An optional_parameter before a defaulted required_parameter slips through.
- A sole optional_parameter, destructured binding and rest parameter do not fit the required identifier branch. TypeScript 5.9.3 accepted the optional, object-destructured and two-formal defaulted examples under strict checking.
- Both grammars honor the nearest non-async callable boundary and reject a second then argument and an optional then call. The diagnostic spans the return statement.

**Catalog verdict** · Approved with limitations · [Review method](../index.md#review-method)

A second argument can handle rejection and is outside this pattern. The closest callable supplies the async context.

Related design guidance · [TS-051](../../typescript/partial.md#ts-051)

**What changed**

F09. The closest callable must have an `async` modifier. A synchronous function or method named `async` is excluded.

**Where judgment is needed**

An arbitrary thenable or rejection boundary may behave differently after conversion.

## Running the check

`npm run ast-grep:partial:search` enables this check at `info` for that run. The YAML defaults to `off`.

> Review a fulfillment-only then chain in an async function.

The [authored-source filters](../index.md#file-scope) apply under `workers/` and `packages/`.

## Examples

### Matches

````ts
async function run() { return load().then(value => encode(value)) }
````

The primary snapshot highlights `return load().then(value => encode(value))`.

### Alternative

````ts
async function run() { return encode(await load()) }
````

### Outside this check

````ts
async function run() { return load().then(value => encode(value), onError) }
````

## Responding to a finding

Compare error timing and return behavior before expressing the fulfillment step with `await`.

This check supplies no `rewrite`, `transform` or `fix`.

## Implementation and evidence

**Rule types** · Atomic · Relational · Composite · Utility

Shared predicates · [`callable-boundary`](../utilities.md#callable-boundary)

| Parser and rule | Native test | Snapshot | Matches | Nonmatches |
| --- | --- | --- | ---: | ---: |
| TypeScript · [`ts-refinement-051-01`](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/rules/typescript/search/ts-refinement-051-01.yml) | [Cases](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/tests/typescript/ts-refinement-051-01.yml) | [Ranges](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/tests/__snapshots__/ts-refinement-051-01-snapshot.yml) | 5 | 10 |
| TSX · [`ts-refinement-051-01-tsx`](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/rules/tsx/search/ts-refinement-051-01-tsx.yml) | [Cases](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/tests/tsx/ts-refinement-051-01-tsx.yml) | [Ranges](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/tests/__snapshots__/ts-refinement-051-01-tsx-snapshot.yml) | 5 | 10 |

Integration tests · [Partial](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/integration/partial.test.mjs)

Counts refer to snippets, which can contain several matches. The [verification record](../index.md#verification) separates local tests from the historical batch results.
