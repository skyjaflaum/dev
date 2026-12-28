# Literal null tag in typeof comparisons

[Rule catalog](../index.md) · [TS-403.01](../../typescript/strong.md#ts-403-01) · [Review data](../review-results.json)

`ts-refinement-403-01` · **Strong AST-Grep** · Advisory lint · TypeScript / TSX

Report the full direct comparison of a typeof result with the exact quoted null tag, including non-null assertions and property access inside the typeof operand.

## Limitation review

**Latest verdict** · Approved with limitations · 27 December 2026

| Limitation | Disposition | Follow-up |
| --- | --- | --- |
| Requires direct typeof comparison against exact quoted null with equality operators. Variable tags, escaped spellings, templates, actual null and assertion on typeof result are excluded. | Document | Show both orders with the configured lint runner and compare full byte range and primary label with native candidates. Keep alternate tags, escaped and template literals, actual null and a parenthesized assertion on the typeof result as controls. |
| Native suppression attached to an earlier raw candidate anchor can suppress the corrected diagnostic even when its visible corrected range starts later. | Document | Show a parser-specific ignore immediately above the visible comparison. Document that an earlier native anchor can also suppress a nested finding, depending on the syntax and operand order. Use npm lint in both parsers to verify each placement against raw candidate output and an unrelated or wrong-parser ignore. |
| Replacing typeof check with direct read can throw for an undeclared identifier. | SKILL | In the SKILL, resolve the identifier and verify availability in every supported runtime before replacing the comparison with a read. Exercise both a declared nullable binding and an absent optional host global. Keep an appropriate typeof test when probing existence. |

The structured review records fixtures, diagnostic ranges and the decisions from both review passes. [Review evidence](../review-results.json)

## Repair verification

**Repair review verdict** · Approved with limitations

The npm runner verifies the exact comparison range and primary label for both orders, grouped and asserted operands, and logical chains. Direct typeof placement and exact quoted null remain required. Targeted ignores on the corrected range work for the checked forms. Native suppression at an earlier raw candidate anchor can still suppress the corrected diagnostic.

10 original reproducer checks passed. 29 fresh Sol probes. [TypeScript cases](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/tests/typescript/ts-refinement-403-01.yml) · [Tsx cases](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/tests/tsx/ts-refinement-403-01-tsx.yml) · [Integration regression](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/integration/verifier.test.mjs)

Use the npm command for verified results. Its native YAML and snapshots show candidates.

## Original independent review

**Independent verdict** · Changes required · [Review method](../index.md#independent-review)

- **04-A · Changes required**. Direct binary comparisons at the four equality operator fields and the exact quoted tag produce one warning. Both grammars miss an ordinary direct typeof expression when its operand has an unparenthesized TypeScript non-null assertion.
  `ts-refinement-403-01` (17 fresh probes), `ts-refinement-403-01-tsx` (17 fresh probes).
- **04-B · Approved**. The binary-expression anchor, exact comparison operators and parenthesis-only recursive utilities enforce the written comparison contract. Both grammars report the comparison range and preserve nested non-operand exclusions.
  `ts-refinement-403-01` (5 fresh probes), `ts-refinement-403-01-tsx` (4 fresh probes).

**Adjudication · ADJ-02**. Both parsers miss direct comparisons when typeof is written first and its operand has an unparenthesized non-null assertion. With the operands reversed, the finding omits the assertion from its range. The TypeScript compiler parses both full comparisons with typeof as the direct binary operand.

**Independent findings**

- Both parsers miss the direct comparison `typeof source! !== 'null'`. Giving the asserted operand its own parentheses restores the match.
- Both parsers warn on the reversed comparison but stop before the suffix in `'null' !== typeof source!` and before `!.name` in the tested property-access case.
- The obvious assertion on the already parenthesized typeof result is a different shape. The reverse order currently also reports a truncated comparison for this form.

**Catalog verdict** · Approved · [Review method](../index.md#review-method)

The integration matrix exercises both quote styles, four operators and both orders. Actual `null`, escaped spellings, templates and variable tags are outside the check.

Related design guidance · [TS-403](../../typescript/partial.md#ts-403)

**Where judgment is needed**

Reading an undeclared identifier directly can throw even where `typeof` succeeds.

## Running the check

`npm run ast-grep:lint` runs this advisory at `warning`. Findings do not block a pull request.

> Check the value directly for null or choose the intended typeof tag.

The [authored-source filters](../index.md#file-scope) apply under `workers/` and `packages/`.

## Ignore placement and raw candidates

The configured runner reports the verified comparison span. A native scan shows the parser's raw candidate. For a forward comparison in a logical expression, an ignore immediately above the comparison leaves the earlier native candidate visible. The configured runner suppresses it.

```ts
ok &&
// ast-grep-ignore: ts-refinement-403-01
typeof x! === "null";
```

An ignore above the earlier logical anchor suppresses the forward candidate in both native and configured output. Use the TSX rule ID in a TSX source file.

```tsx
// ast-grep-ignore: ts-refinement-403-01-tsx
ok &&
typeof x! === "null";
```

For reversed operands below an earlier logical anchor, both layers report. The configured span includes `!`; the native span stops before it. Moving the ignore immediately above the reversed comparison suppresses both results.

```tsx
// ast-grep-ignore: ts-refinement-403-01-tsx
ok &&
"null" === typeof x!;
```

Repeat with and without each ignore in `workers/example--api/src/` on a synthetic project, once as `.ts` and once as `.tsx`. Use the corresponding parser ID in each file, and repeat with the other parser's ID as a control. The wrong parser's ID leaves the finding visible. Keep a separate unsuppressed comparison in each file.

```sh
./node_modules/.bin/ast-grep scan --filter '^ts-refinement-403-01(-tsx)?$' --json=compact
npm run ast-grep:lint -- --json=compact
npm run ast-grep:test:integration
```

[Paired TypeScript and TSX replay](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/integration/typeof-ignore-placement.test.mjs)

## Examples

### Matches

````ts
typeof x === 'null'
````

### Alternative

````ts
x === null
````

### Outside this check

````ts
typeof x === 'n\u0075ll'
````

## Responding to a finding

If absence is the question and reading the value is safe, compare it directly with `null`. Otherwise use the intended `typeof` tag.

This check supplies no `rewrite`, `transform` or `fix`.

## Implementation and evidence

**Rule types** · Atomic · Relational · Composite · Utility

Local predicates · `null-string` · `typeof-operand`

| Parser and rule | Native test | Snapshot | Matches | Nonmatches |
| --- | --- | --- | ---: | ---: |
| TypeScript · [`ts-refinement-403-01`](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/rules/typescript/lint/ts-refinement-403-01.yml) | [Cases](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/tests/typescript/ts-refinement-403-01.yml) | [Ranges](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/tests/__snapshots__/ts-refinement-403-01-snapshot.yml) | 19 | 8 |
| TSX · [`ts-refinement-403-01-tsx`](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/rules/tsx/lint/ts-refinement-403-01-tsx.yml) | [Cases](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/tests/tsx/ts-refinement-403-01-tsx.yml) | [Ranges](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/tests/__snapshots__/ts-refinement-403-01-tsx-snapshot.yml) | 19 | 8 |

Integration tests · [Scans](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/integration/scans.test.mjs)

Counts refer to snippets, which can contain several matches. The [verification record](../index.md#verification) separates local tests from the historical batch results.
