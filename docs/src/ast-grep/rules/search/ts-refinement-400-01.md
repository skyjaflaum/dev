# Optional data coupled to a state

[Rule catalog](../index.md) · [TS-400.01](../../typescript/partial.md#ts-400-01) · [Review data](../review-results.json)

`ts-refinement-400-01` · **Partial AST-Grep** · Opt-in searches · TypeScript / TSX

Inventory an object type with required literal-union status and an optional typed value, including immediate quoted names and grouped literal arms.

## Limitation review

**Latest verdict** · Approved with limitations · 27 December 2026

| Limitation | Disposition | Follow-up |
| --- | --- | --- |
| Only direct object_type required status literal union and direct optional typed value. Interface, nested members, aliases and methods fall outside. Quoted direct keys and grouped arms are now supported. | Document | Describe immediate field co-ownership and exact object span. Keep a complete nested object separate from fields split between the outer and inner objects. |
| A match does not establish status-dependent payload. Value may be independently optional. | SKILL | Check producer and consumer invariants, then compile representative present, omitted and explicitly undefined payloads with the repository’s exactOptionalPropertyTypes setting. |

The structured review records fixtures, diagnostic ranges and the decisions from both review passes. [Review evidence](../review-results.json)

## Repair verification

**Repair review verdict** · Approved with limitations

Both parsers reported the whole object with quoted readonly fields and a genuine union beneath grouping. Mixed or singleton domains, optional status, and a nested optional value stayed quiet. State-dependent payload presence remains a design question.

10 original reproducer checks passed. 12 fresh Sol probes. [TypeScript cases](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/tests/typescript/ts-refinement-400-01.yml) · [Tsx cases](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/tests/tsx/ts-refinement-400-01-tsx.yml)

## Original independent review

**Independent verdict** · Changes required · [Review method](../index.md#independent-review)

- **19-A · Changes required**. The required-status/direct-optional-value check matches bare and readonly keys with the intended object range. It misses equivalent static quoted status or value names and an otherwise literal union with a grouped arm in both parsers.
  `ts-refinement-400-01` (14 fresh probes), `ts-refinement-400-01-tsx` (14 fresh probes).
- **19-B · Approved with limitations**. Two immediate has predicates operate on one object_type. A bare required status field with a direct, multi-arm literal union and a bare typed optional value field trigger one whole-object diagnostic. The matcher excludes separate nested owners, alias operands and optional status, so usefulness depends on the domain-specific link between status and payload.
  `ts-refinement-400-01` (12 fresh probes), `ts-refinement-400-01-tsx` (12 fresh probes).

**Adjudication · ADJ-12**. Both parsers skip a directly present required status or optional value when either equivalent static name is quoted. Grouping one literal arm also loses the match even though the property still has a direct literal union. The original design specifies immediate property signatures and the two names without limiting their spelling.

**Independent findings**

- Quoted keys are immediate property_signature children with a string name instead of property_identifier. The bare contextual value pattern also rejects a quoted name.
- Parenthesized_type interrupts the shared literal-union utility even when the enclosing union remains direct. Readonly bare fields retain the same required/optional distinction.
- Optional status, required value, nested value, interface bodies and leading-pipe singleton status remained silent. The positive range spans only the object_type.

**Catalog verdict** · Approved with limitations · [Review method](../index.md#review-method)

Nested payloads, optional tags and nonliteral alternatives are outside this specific pairing.

**Where judgment is needed**

The payload may be optional independently of status. Aliased tags can hide equivalent state relationships.

## Running the check

`npm run ast-grep:partial:search` enables this check at `info` for that run. The YAML defaults to `off`.

> Review whether payload presence should follow the state of this type.

The [authored-source filters](../index.md#file-scope) apply under `workers/` and `packages/`.

## Nested object ownership

For `type S = { inner: { status: "a" | "b"; value?: X } }`, the complete inner object owns both fields and is reported at exactly `{ status: "a" | "b"; value?: X }` in both parsers. An outer object with `status` and a nested object with `value` is quiet because no single object owns both direct fields.

## Examples

### Matches

````ts
type S = { inner: { status: "a" | "b"; value?: X } }
````

Both parsers highlight the inner object `{ status: "a" | "b"; value?: X }`.

### Alternative

````ts
type State = { status: 'pending' } | { status: 'ready'; value: Payload }
````

### Outside this check

````ts
type S = { status: "a" | "b"; inner: { value?: X } };
````

## Responding to a finding

When the state determines payload presence, use separate variants and test impossible combinations.

This check supplies no `rewrite`, `transform` or `fix`.

## Implementation and evidence

**Rule types** · Atomic · Relational · Composite · Utility

Shared predicates · [`literal-union`](../utilities.md#literal-union) · [`optional-property`](../utilities.md#optional-property) · [`singleton-union`](../utilities.md#singleton-union)

| Parser and rule | Native test | Snapshot | Matches | Nonmatches |
| --- | --- | --- | ---: | ---: |
| TypeScript · [`ts-refinement-400-01`](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/rules/typescript/search/ts-refinement-400-01.yml) | [Cases](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/tests/typescript/ts-refinement-400-01.yml) | [Ranges](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/tests/__snapshots__/ts-refinement-400-01-snapshot.yml) | 8 | 7 |
| TSX · [`ts-refinement-400-01-tsx`](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/rules/tsx/search/ts-refinement-400-01-tsx.yml) | [Cases](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/tests/tsx/ts-refinement-400-01-tsx.yml) | [Ranges](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/tests/__snapshots__/ts-refinement-400-01-tsx-snapshot.yml) | 8 | 7 |

Integration tests · [Partial](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/integration/partial.test.mjs)

Counts refer to snippets, which can contain several matches. The [verification record](../index.md#verification) separates local tests from the historical batch results.
