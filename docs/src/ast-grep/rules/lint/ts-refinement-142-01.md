# Unchecked double assertion in an exported initializer

[Rule catalog](../index.md) · [TS-142.01](../../typescript/partial.md#ts-142-01) · [Review data](../review-results.json)

`ts-refinement-142-01` · **Partial AST-Grep** · Advisory lint · TypeScript / TSX

Find a double assertion through `any` or `unknown` that directly initializes an exported variable.

## Review result

**Independent verdict** · Approved with limitations · [Review method](../index.md#independent-review)

- **08-A · Approved with limitations**. Both grammars select the outermost cast of a chain with an earlier any or unknown bridge only when the cast directly initializes an exported declarator, with grouping transparent. The selected node and division of ownership with 158-02 survived independent probes and example-range checks.
  `ts-refinement-142-01` (5 fresh probes), `ts-refinement-142-01-tsx` (4 fresh probes).
- **08-B · Approved with limitations**. The shared assertion matcher identifies the outermost cast over an any/unknown bridge. The initializer predicate climbs only grouping and requires the immediate value, declaration and export fields. Authoring a second rule with the negated ownership predicate correctly delegates wrapped and local casts. The warning still depends on a human checking where validation happened.
  `ts-refinement-142-01` (5 fresh probes), `ts-refinement-142-01-tsx` (4 fresh probes).

**Independent findings**

- The rule intersects double-assertion with exported-initializer. The former recursively follows only immediate casts or parentheses, and the latter requires the declarator value and immediate exported declaration. Shared predicates keep the ordinary and exported assertion rules mutually exclusive on the cast node.
- Both grammar variants matched nested type parentheses, a namespace export with a var declaration, and the same grouped multiline initializer. TS also matched a mixed angle/as chain. The wrapper and later-export probes correctly produced no hit.
- The documentation examples and spans agree. The title and validation advice should be read as a prompt to verify boundary evidence.
- Grouped and comma-separated direct export initializers matched the outer assertion. A call-wrapped exported initializer was handled only by 158-02. A union containing unknown and a bridge-less cast were quiet. Explicit any remains a separate type-token diagnostic served by 158-01.

**Catalog verdict** · Approved with limitations · [Review method](../index.md#review-method)

The outer assertion owns the diagnostic, even through grouping. Ordinary local double assertions belong to TS-158.02.

Related design guidance · [TS-142](../../typescript/partial.md#ts-142)

**What changed**

F04. A directly exported chain through `unknown` or `any` reports the outer cast once, including mixed chains. Calls separate independent expressions.

**Where judgment is needed**

An indirectly exported value can carry the same unchecked assumption.

## Running the check

`npm run ast-grep:partial` enables this check at `warning` for that run. The YAML defaults to `off`.

> Validate the value before exporting it under the asserted type.

The [authored-source filters](../index.md#file-scope) apply under `workers/` and `packages/`.

## Examples

### Matches

````ts
export const event = payload as unknown as Event
````

The primary snapshot highlights `payload as unknown as Event`.

### Alternative

````ts
export const event = EventSchema.parse(payload)
````

### Outside this check

````ts
const event = payload as unknown as Event
````

## Responding to a finding

Validate the value before export and derive its public type from the checked result.

This check supplies no `rewrite`, `transform` or `fix`.

## Implementation and evidence

**Rule types** · Atomic · Relational · Composite · Utility

Shared predicates · [`double-assertion`](../utilities.md#double-assertion) · [`exported-initializer`](../utilities.md#exported-initializer)

| Parser and rule | Native test | Snapshot | Matches | Nonmatches |
| --- | --- | --- | ---: | ---: |
| TypeScript · [`ts-refinement-142-01`](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/rules/typescript/lint/ts-refinement-142-01.yml) | [Cases](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/tests/typescript/ts-refinement-142-01.yml) | [Ranges](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/tests/__snapshots__/ts-refinement-142-01-snapshot.yml) | 7 | 7 |
| TSX · [`ts-refinement-142-01-tsx`](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/rules/tsx/lint/ts-refinement-142-01-tsx.yml) | [Cases](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/tests/tsx/ts-refinement-142-01-tsx.yml) | [Ranges](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/tests/__snapshots__/ts-refinement-142-01-tsx-snapshot.yml) | 4 | 7 |

Integration tests · [Partial](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/integration/partial.test.mjs)

Counts refer to snippets, which can contain several matches. The [verification record](../index.md#verification) separates local tests from the historical batch results.
