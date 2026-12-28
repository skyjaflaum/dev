# Review empty assertion functions

[Rule catalog](../index.md) · [TS-392.01](../../typescript/partial.md#ts-392-01) · [Review data](../review-results.json)

`ts-refinement-392-01` · **Partial AST-Grep** · Advisory lint · TypeScript / TSX

Report an assertion function with a whitespace-only body, including U+FEFF. Comments and statements prevent the empty-body match.

## Repair verification

**Current verdict** · Approved

An assertion declaration is reported for whitespace-only bodies across CRLF, LS, and U+FEFF. Comments, empty statements, and ordinary void returns are excluded.

2 original reproducer checks passed. 10 fresh Sol probes. [TypeScript cases](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/tests/typescript/ts-refinement-392-01.yml) · [Tsx cases](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/tests/tsx/ts-refinement-392-01-tsx.yml)

## Original independent review

**Independent verdict** · Changes required · [Review method](../index.md#independent-review)

- **10-A · Changes required**. Both parsers select the body-bearing assertion declaration through its return_type and body fields. An empty block containing ECMAScript whitespace U+FEFF escapes detection in both parsers. The compiler accepts the fixture, and both CSTs show a statement_block with only brace children.
  `ts-refinement-392-01` (6 fresh probes), `ts-refinement-392-01-tsx` (6 fresh probes).
- **10-B · Approved**. Both parsers match the complete whitespace-only assertion declaration and preserve the stated exclusions for methods, ordinary type predicates, ambient signatures, comments and statement-bearing bodies. The direct return_type and body fields and anchored whitespace regex match the intended structural contract.
  `ts-refinement-392-01` (5 fresh probes), `ts-refinement-392-01-tsx` (5 fresh probes).

**Adjudication · ADJ-06**. Both parsers miss an assertion function with a body containing just U+FEFF. TypeScript accepts the source and the concrete syntax tree has only brace children in the body. This violates the documented whitespace-only contract.

**Independent findings**

- The direct return_type and body checks select the expected declaration. The Rust regular expression whitespace class omits U+FEFF. ASCII whitespace and U+2028 matched, while a comment and an empty statement stayed quiet.
- The match range begins at the function declaration. The surrounding export keyword stays outside the primary range.

**Catalog verdict** · Approved with limitations · [Review method](../index.md#review-method)

A comment alone makes the body nonempty for this exact text test, even if no invariant is checked.

Related design guidance · [TS-392](../../typescript/partial.md#ts-392)

**Where judgment is needed**

Meaningless nonempty assertions are outside this match.

## Running the check

`npm run ast-grep:partial` enables this check at `hint` for that run. The YAML defaults to `off`.

> Verify the assertion checks its invariant before returning, and add the missing runtime check if needed.

The [authored-source filters](../index.md#file-scope) apply under `workers/` and `packages/`.

## Examples

### Matches

````ts
function yes(x: unknown): asserts x is string {  }
````

### Alternative

````ts
function check(x: unknown): asserts x is string { if (typeof x !== 'string') throw new TypeError() }
````

### Outside this check

````ts
function no(x: unknown): asserts x is string { /* comment */ }
````

## Responding to a finding

Check the invariant and throw on the failing path. Include a negative runtime test.

This check supplies no `rewrite`, `transform` or `fix`.

## Implementation and evidence

**Rule types** · Atomic · Relational · Composite

| Parser and rule | Native test | Snapshot | Matches | Nonmatches |
| --- | --- | --- | ---: | ---: |
| TypeScript · [`ts-refinement-392-01`](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/rules/typescript/lint/ts-refinement-392-01.yml) | [Cases](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/tests/typescript/ts-refinement-392-01.yml) | [Ranges](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/tests/__snapshots__/ts-refinement-392-01-snapshot.yml) | 4 | 1 |
| TSX · [`ts-refinement-392-01-tsx`](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/rules/tsx/lint/ts-refinement-392-01-tsx.yml) | [Cases](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/tests/tsx/ts-refinement-392-01-tsx.yml) | [Ranges](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/tests/__snapshots__/ts-refinement-392-01-tsx-snapshot.yml) | 4 | 1 |

Integration tests · [Partial](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/integration/partial.test.mjs)

Counts refer to snippets, which can contain several matches. The [verification record](../index.md#verification) separates local tests from the historical batch results.
