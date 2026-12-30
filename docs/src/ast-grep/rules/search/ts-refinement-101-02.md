# Clusters of optional properties

[Rule catalog](../index.md) · [TS-101.02](../../typescript/partial.md#ts-101-02) · [Review data](../review-results.json)

`ts-refinement-101-02` · **Partial AST-Grep** · Opt-in searches · TypeScript / TSX

Identify a cluster of at least three optional properties directly in one interface.

## Review result

**Independent verdict** · Approved with limitations · [Review method](../index.md#independent-review)

- **17-A · Approved with limitations**. The third directly optional property is reported once when the threshold is met. The threshold is a review heuristic and independent options or patch fields can be intentional.
  `ts-refinement-101-02` (3 fresh probes), `ts-refinement-101-02-tsx` (3 fresh probes).
- **17-B · Approved with limitations**. Filtered nthChild position 3, the shared question-token predicate and a direct interface-body parent select the third written optional property once even when there are four. The number is an inventory threshold and supplies no domain invariant.
  `ts-refinement-101-02` (4 fresh probes), `ts-refinement-101-02-tsx` (4 fresh probes).

**Independent findings**

- Filtered nthChild applies the parser-specific optional-property utility before counting. The immediate interface_body relation prevents matches inside anonymous nested objects.
- Both search rules ran on a three-field interface. TS-085.02 reported the first optional property and TS-101.02 the third. Native fixtures cover a fourth optional field and the exact third-field range.
- Both parsers agreed on third-property primary ranges with required and method members interleaved.
- TS-085.02 can also report the first optional property, at a different cutoff and anchor. Sharing the optional-property predicate keeps the meaning of an optional field consistent.

**Catalog verdict** · Approved with limitations · [Review method](../index.md#review-method)

The test counts members of the same interface. A nested object with three options does not qualify.

Related design guidance · [TS-101](../../typescript/partial.md#ts-101)

**Where judgment is needed**

An options object may intentionally expose several independent choices.

## Running the check

`npm run ast-grep:partial:search` enables this check at `info` for that run. The YAML defaults to `off`.

> Review interface clusters with three optional fields.

The [authored-source filters](../index.md#file-scope) apply under `workers/` and `packages/`.

## Examples

### Matches

````ts
interface Auth { token?: string; user?: string; password?: string }
````

The primary snapshot highlights `password?: string`.

### Alternative

````ts
interface Auth { credentials: TokenAuth | PasswordAuth }
````

### Outside this check

````ts
interface Nested { options: { a?: string; b?: string; c?: string } }
````

## Responding to a finding

Group fields by invariant and model mutually exclusive configurations as separate states.

This check supplies no `rewrite`, `transform` or `fix`.

## Implementation and evidence

**Rule types** · Atomic · Relational · Composite · Utility

Shared predicates · [`optional-property`](../utilities.md#optional-property)

| Parser and rule | Native test | Snapshot | Matches | Nonmatches |
| --- | --- | --- | ---: | ---: |
| TypeScript · [`ts-refinement-101-02`](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/rules/typescript/search/ts-refinement-101-02.yml) | [Cases](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/tests/typescript/ts-refinement-101-02.yml) | [Ranges](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/tests/__snapshots__/ts-refinement-101-02-snapshot.yml) | 2 | 2 |
| TSX · [`ts-refinement-101-02-tsx`](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/rules/tsx/search/ts-refinement-101-02-tsx.yml) | [Cases](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/tests/tsx/ts-refinement-101-02-tsx.yml) | [Ranges](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/tests/__snapshots__/ts-refinement-101-02-tsx-snapshot.yml) | 2 | 2 |

Integration tests · [Partial](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/integration/partial.test.mjs)

Counts refer to snippets, which can contain several matches. The [verification record](../index.md#verification) separates local tests from the historical batch results.
