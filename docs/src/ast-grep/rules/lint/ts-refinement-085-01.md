# Parallel property unions

[Rule catalog](../index.md) · [TS-085.01](../../typescript/partial.md#ts-085-01) · [Review data](../review-results.json)

`ts-refinement-085-01` · **Partial AST-Grep** · Advisory lint · TypeScript / TSX

Find sibling interface properties that each have a direct union annotation.

## Review result

**Independent verdict** · Approved with limitations · [Review method](../index.md#independent-review)

- **07-A · Approved with limitations**. Both grammars use the direct interface and type annotation fields, then correlate each union property to a later matching sibling. The singleton utility handles a leading pipe with one operand and ignores comments in the operand count. The result is suitable for opt-in structural lint triage.
  `ts-refinement-085-01` (5 fresh probes), `ts-refinement-085-01-tsx` (5 fresh probes).
- **07-B · Approved with limitations**. The property predicate selects direct union annotations in one interface and considers later siblings through the end. It excludes leading-pipe singletons and excludes unions wrapped in another type. Three eligible fields produced two diagnostics at the earlier property signatures.
  `ts-refinement-085-01` (6 fresh probes), `ts-refinement-085-01-tsx` (6 fresh probes).

**Independent findings**

- Union properties in separate declarations and a union-returning method do not qualify. A comment and singleton union between two multi-arm unions do not prevent the first qualifying property from matching.
- TS-085.02 reports the same first property in Partial search when both properties are optional. This is separate from lint activation and asks about optional-property co-occurrence.
- The property-local utility is reused for both sides of the relation and the shared singleton-union utility handles the leading-pipe form. The property span includes modifiers and optional markers.
- An optional union property can receive 085-02 in the separate opt-in search mode. The rules ask different questions about the same interface.
- Opt-in hint lint is appropriate. Converting an interface to a discriminated union can change admissible combinations, structural assignability and interface extension or augmentation.

**Catalog verdict** · Approved with limitations · [Review method](../index.md#review-method)

A union wrapped inside a type argument does not qualify. The check operates on an interface body.

Related design guidance · [TS-085](../../typescript/partial.md#ts-085)

**What changed**

F08. Both properties need multiple union operands. A leading bar on a single type is insufficient.

**Where judgment is needed**

The properties might vary independently. A shared discriminator is a domain decision.

## Running the check

`npm run ast-grep:partial` enables this check at `hint` for that run. The YAML defaults to `off`.

> Review parallel property unions for a discriminated union.

The [authored-source filters](../index.md#file-scope) apply under `workers/` and `packages/`.

## Examples

### Matches

````ts
interface A { readonly kind: 'a' | 'b' | 'c'; id: string; value?: Item | string }
````

The primary snapshot highlights `readonly kind: 'a' | 'b' | 'c'`.

### Alternative

````ts
type A = { kind: 'a'; value: Item } | { kind: 'b'; value: string }
````

### Outside this check

````ts
interface A { kind: 'a' | 'b'; value: Array<Item | string> }
````

## Responding to a finding

If only some combinations are valid, represent each state as its own object type.

This check supplies no `rewrite`, `transform` or `fix`.

## Implementation and evidence

**Rule types** · Atomic · Relational · Composite · Utility

Shared predicates · [`singleton-union`](../utilities.md#singleton-union)

Local predicates · [`union-property`](../utilities.md#ts-refinement-085-01-union-property)

| Parser and rule | Native test | Snapshot | Matches | Nonmatches |
| --- | --- | --- | ---: | ---: |
| TypeScript · [`ts-refinement-085-01`](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/rules/typescript/lint/ts-refinement-085-01.yml) | [Cases](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/tests/typescript/ts-refinement-085-01.yml) | [Ranges](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/tests/__snapshots__/ts-refinement-085-01-snapshot.yml) | 2 | 5 |
| TSX · [`ts-refinement-085-01-tsx`](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/rules/tsx/lint/ts-refinement-085-01-tsx.yml) | [Cases](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/tests/tsx/ts-refinement-085-01-tsx.yml) | [Ranges](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/tests/__snapshots__/ts-refinement-085-01-tsx-snapshot.yml) | 2 | 5 |

Integration tests · [Partial](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/integration/partial.test.mjs)

Counts refer to snippets, which can contain several matches. The [verification record](../index.md#verification) separates local tests from the historical batch results.
