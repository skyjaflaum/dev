# Double assertions

[Rule catalog](../index.md) · [TS-158.02](../../typescript/partial.md#ts-158-02) · [Review data](../review-results.json)

`ts-refinement-158-02` · **Partial AST-Grep** · Advisory lint · TypeScript / TSX

Find the outer double assertion through `unknown` or `any` outside a directly exported initializer.

## Review result

**Independent verdict** · Approved with limitations · [Review method](../index.md#independent-review)

- **08-A · Approved with limitations**. Both parsers identify the outermost direct assertion chain with an earlier any or unknown bridge and exclude chains owned by the exported variable initializer rule. A cast nested in a call argument still owns its own distinct chain.
  `ts-refinement-158-02` (6 fresh probes), `ts-refinement-158-02-tsx` (6 fresh probes).
- **08-B · Approved with limitations**. The shared matcher follows only nested cast operands and transparent grouping, and reports the outer cast after an inner any/unknown bridge. The negated initializer test gives 142-01 exclusive ownership of direct exported variable initializers. The narrower advisory needs human judgment when adapter validation already exists.
  `ts-refinement-158-02` (5 fresh probes), `ts-refinement-158-02-tsx` (4 fresh probes).

**Independent findings**

- The shared double-assertion predicate recursively follows direct assertion children or grouping and rejects cast nodes that are earlier in the same chain. Its bridge predicate uses predefined-type leaves with optional type grouping. The export utility uses the value and declaration fields and is negated here.
- A cast to a generic type with any as its argument did not match as a bridge. Separate qualifying chains across a call produced two exact outer spans, and a qualifying default export expression was selected. TS angle and TSX JSX-expression probes passed.
- The examples and primary match agree. Document the actual export boundary and frame the remediation around checking the evidence for the assertion.
- The parenthesized multi-cast operand under a call produced one outer diagnostic. A cast whose outer type was unknown but whose inner type was concrete did not match. Default-export expressions matched here, whereas grouped directly exported variable values matched only 142-01. 158-01 retains distinct ownership of any tokens.

**Catalog verdict** · Approved with limitations · [Review method](../index.md#review-method)

Longer chains should report the outer migration candidate once. TS-142.01 handles the directly exported case.

Related design guidance · [TS-158](../../typescript/partial.md#ts-158)

**What changed**

F04. Grouped and mixed assertion chains report the outer cast once. An independently asserted argument inside a call retains its own diagnostic.

**Where judgment is needed**

An adapter can have a genuine interop requirement. A cast provides no runtime evidence.

## Running the check

`npm run ast-grep:partial` enables this check at `warning` for that run. The YAML defaults to `off`.

> Validate this value before applying the asserted type.

The [authored-source filters](../index.md#file-scope) apply under `workers/` and `packages/`.

## Examples

### Matches

````ts
const event = payload as any as unknown as Event
````

The primary snapshot highlights `payload as any as unknown as Event`.

### Alternative

````ts
const event = EventSchema.parse(payload)
````

### Outside this check

````ts
export const event = payload as unknown as Event
````

## Responding to a finding

Validate the source or narrow it with a checked guard before using the target type.

This check supplies no `rewrite`, `transform` or `fix`.

## Implementation and evidence

**Rule types** · Atomic · Relational · Composite · Utility

Shared predicates · [`double-assertion`](../utilities.md#double-assertion) · [`exported-initializer`](../utilities.md#exported-initializer)

| Parser and rule | Native test | Snapshot | Matches | Nonmatches |
| --- | --- | --- | ---: | ---: |
| TypeScript · [`ts-refinement-158-02`](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/rules/typescript/lint/ts-refinement-158-02.yml) | [Cases](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/tests/typescript/ts-refinement-158-02.yml) | [Ranges](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/tests/__snapshots__/ts-refinement-158-02-snapshot.yml) | 9 | 8 |
| TSX · [`ts-refinement-158-02-tsx`](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/rules/tsx/lint/ts-refinement-158-02-tsx.yml) | [Cases](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/tests/tsx/ts-refinement-158-02-tsx.yml) | [Ranges](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/tests/__snapshots__/ts-refinement-158-02-tsx-snapshot.yml) | 7 | 8 |

Integration tests · [Partial](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/integration/partial.test.mjs)

Counts refer to snippets, which can contain several matches. The [verification record](../index.md#verification) separates local tests from the historical batch results.
