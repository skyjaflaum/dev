# Written rationale for assertions

[Rule catalog](../index.md) · [TS-288.03](../../typescript/partial.md#ts-288-03) · [Review data](../review-results.json)

`ts-refinement-288-03` · **Partial AST-Grep** · Project-specific checks · TypeScript / TSX

Find supported assertions without a leading rationale on the owning statement or export. Keep the inner statement range and const-assertion and callable boundaries.

## Limitation review

**Latest verdict** · Approved with limitations · 27 December 2026

| Limitation | Disposition | Follow-up |
| --- | --- | --- |
| Leading comment presence does not establish adequate rationale or truth of assertion. | SKILL | Read the assertion and its runtime guard. Exercise one value that passes the guard and one that fails or lacks a required property, then compare the comment to the observed behavior. |
| Ownership follows TypeScript including U+2028 trailing classification. Nested callable, const assertion, and supported statement boundaries matter. | Document | Compare standalone LF and prior-statement trailing comments on statement and export owners, including U+2028. Show the existing nested callable and const-assertion limits. |

The structured review records fixtures, diagnostic ranges and the decisions from both review passes. [Review evidence](../review-results.json)

## Repair verification

**Repair review verdict** · Approved with limitations

The configured runner verifies leading comments on the owning statement or export and retains the statement range. Its presence check leaves the sufficiency of the reason to review. TypeScript classifies a comment after a Unicode line separator following a statement as trailing.

14 original reproducer checks passed. 14 fresh Sol probes. [TypeScript cases](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/tests/typescript/ts-refinement-288-03.yml) · [Tsx cases](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/tests/tsx/ts-refinement-288-03-tsx.yml) · [Integration regression](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/integration/verifier.test.mjs)

Use the npm command for verified results. Its native YAML and snapshots show candidates.

## Original independent review

**Independent verdict** · Changes required · [Review method](../index.md#independent-review)

- **13-A · Changes required**. Both parsers match the statement-level assertion and respect nested callable boundaries. An actual leading explanation suppresses an unexported const but still flags the otherwise identical export const because the export node owns the adjacent comment. Conversely a trailing comment on a prior unrelated statement suppresses the next assertion.
  `ts-refinement-288-03` (10 fresh probes), `ts-refinement-288-03-tsx` (9 fresh probes).
- **13-B · Changes required**. The callable boundary and local statement ranges work on ordinary declarations and returns on both parsers. A correct leading rationale is ignored on an exported declaration because the matched declaration is nested inside the export wrapper.
  `ts-refinement-288-03` (10 fresh probes), `ts-refinement-288-03-tsx` (9 fresh probes).

**Adjudication · ADJ-08**. A genuine preceding rationale suppresses the ordinary declaration but still produces a diagnostic on an otherwise identical exported const or var in both parsers. The leading comment is attached to the export_statement’s sibling list and is inaccessible from the matched declaration’s sibling relation.

**Independent findings**

- The current rule checks the preceding AST sibling of a lexical declaration, var declaration, expression statement or return. The CST places exported const and var declarations under export_statement. The matching span starts at const or var, after export.
- An unrelated trailing comment can suppress a subsequent statement. An inline rationale inside a declaration does not suppress it. These examples identify what a sibling-only policy can verify. The authored policy asks for a leading rationale, and comment content or guard validity still needs review.
- The callable traversal boundary leaves the inner return responsible for its own assertion. Const assertions remain excluded, with angle assertions supported only by the TypeScript variant.
- When explicitly co-enabled in the registry fixture, 288-01 and 386-01 also matched the asserted initializer with different ranges and purposes. Manual triage can treat these as one review event.

**Catalog verdict** · Approved with limitations · [Review method](../index.md#review-method)

The check recognizes a preceding comment. An assertion within a nested arrow can belong to another context.

Related design guidance · [TS-288](../../typescript/partial.md#ts-288)

**Where judgment is needed**

A comment cannot establish that the asserted condition is true.

## Running the check

The YAML defaults to `off`. Run `npm run ast-grep:partial:scoped` after enrollment or preview the example at `info`. See the [Partial policy guide](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/README.md#partial-checks).

> Document the reason for this assertion.

The example targets `workers/example--api/src/registry.{ts,tsx,mts,cts}`.

To preview this policy in the configured paths, run the following from the repository root.

````sh
./node_modules/.bin/ast-grep scan --filter '^(ts-refinement-288-03|ts-refinement-288-03-tsx)$' --info=ts-refinement-288-03 --info=ts-refinement-288-03-tsx
````

## Examples

### Matches

The configured verifier treats a rationale comment after U+2028 as trailing to the preceding statement, so the following exported assertion is reported. An LF makes the same comment leading and suppresses the finding. The published example reports the declaration span `const value = input!`. The configured fixtures report `const unicodeSeparated = input!;` for the exported case and `const unicodeLocal = input!;` for the local case. Nested callable ownership and `as const` controls remain separate. [Configured TypeScript and TSX comparisons](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/integration/verifier.test.mjs).

````ts
const target = registry.get(id)!
````

### Alternative

````ts
// Startup initializes this.
const target = registry.get(id)!

````

### Comment ownership

The first block contains U+2028 before the rationale and reports the declaration. The second uses LF and is suppressed by the configured verifier.

````ts
prepare(); // rationale
export const value = input!
````

````ts
prepare();
// rationale
export const value = input!
````

### Outside this check

````ts
const value = { done: true } as const
````

## Responding to a finding

Prefer a guard. If an external invariant is necessary, document who enforces it and how it is tested.

This check supplies no `rewrite`, `transform` or `fix`.

Reusable profiles are tracked in [#41 · Project path enrollment profiles](https://github.com/skyjaflaum/dev/issues/41).

## Implementation and evidence

**Rule types** · Atomic · Relational · Composite · Utility

Shared predicates · [`callable-boundary`](../utilities.md#callable-boundary)

| Parser and rule | Native test | Snapshot | Matches | Nonmatches |
| --- | --- | --- | ---: | ---: |
| TypeScript · [`ts-refinement-288-03`](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/rules/typescript/scoped/ts-refinement-288-03.yml) | [Cases](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/tests/typescript/ts-refinement-288-03.yml) | [Ranges](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/tests/__snapshots__/ts-refinement-288-03-snapshot.yml) | 7 | 2 |
| TSX · [`ts-refinement-288-03-tsx`](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/rules/tsx/scoped/ts-refinement-288-03-tsx.yml) | [Cases](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/tests/tsx/ts-refinement-288-03-tsx.yml) | [Ranges](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/tests/__snapshots__/ts-refinement-288-03-tsx-snapshot.yml) | 6 | 2 |

Integration tests · [Partial](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/integration/partial.test.mjs)

Counts refer to snippets, which can contain several matches. The [verification record](../index.md#verification) separates local tests from the historical batch results.
