# Suppression in negative type tests

[Rule catalog](../index.md) · [TS-007.01](../../typescript/strong.md#ts-007-01) · [Review data](../review-results.json)

`ts-refinement-007-01` · **Strong AST-Grep** · Project-specific checks · TypeScript / TSX

Report recognized suppression directives in enrolled negative tests. Match TypeScript horizontal whitespace, including U+FEFF, with exact double-slash and tag boundaries.

## Repair verification

**Current verdict** · Approved

Exact double-slash directive, horizontal TypeScript whitespace, tag boundary, and explicit enrollment behaved as specified.

4 original reproducer checks passed. 8 fresh Sol probes. [TypeScript cases](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/tests/typescript/ts-refinement-007-01.yml) · [Tsx cases](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/tests/tsx/ts-refinement-007-01-tsx.yml) · [Integration regression](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/integration/compiler-regressions.test.mjs)

## Original independent review

**Independent verdict** · Changes required · [Review method](../index.md#independent-review)

- **04-A · Changes required**. Scoped comment matching correctly recognizes ordinary whole directives and ignores strings, block comments, and longer identifier tokens. Its whitespace definition disagrees with TypeScript on two code points, producing a verified false negative and false positive.
  `ts-refinement-007-01` (11 fresh probes), `ts-refinement-007-01-tsx` (11 fresh probes).
- **04-B · Approved with limitations**. Both grammars match only the intended double-slash spelling with optional whitespace and a word boundary in enrolled negative fixtures. The TypeScript compiler can honor additional spellings that this deliberately narrow policy leaves alone.
  `ts-refinement-007-01` (3 fresh probes), `ts-refinement-007-01-tsx` (3 fresh probes).

**Adjudication · ADJ-02**. The enrolled check uses Rust regex whitespace. Both parsers miss a TypeScript-active double-slash directive after U+FEFF and report compiler-inactive comment text after U+0085.

**Independent findings**

- TypeScript 5.9.3 honors U+FEFF before the exact directive and suppresses TS2322. The enrolled rule emits no finding in TS or TSX.
- TypeScript 5.9.3 emits TS2322 after U+0085 before the directive text. Both enrolled rule variants report the whole comment anyway.
- Triple-slash comments and longer directive prefixes are deliberate lexical exclusions. TypeScript 5.9.3 recognizes both tested exclusions as suppressions.

**Catalog verdict** · Approved · [Review method](../index.md#review-method)

The word boundary accepts an explanation after the directive and rejects longer names. A block comment, a triple slash or a mention later in a sentence is outside the check.

**Where judgment is needed**

A fixture shared across compiler versions may deliberately tolerate a disappearing error.

## Running the check

The YAML defaults to `off`. The [sample enrollment](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/examples/enrollments.json) uses `warning`. Select the project files and severity in the [enrollment configuration](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/enrollments.json), then run `npm run ast-grep:lint:scoped`.

> Use @ts-expect-error when the test must fail if this line stops producing a diagnostic.

The example targets `workers/example--api/type-tests/negative/**/*`.

## Examples

### Matches

````ts
// @ts-ignore legacy suppression
route(123)
````

The primary snapshot highlights `// @ts-ignore legacy suppression`.

### Alternative

````ts
// @ts-expect-error must fail
route(123)
````

### Outside this check

````ts
// @ts-ignoreExtra
````

## Responding to a finding

Use `@ts-expect-error` with the reason for the expected failure. Run the type test again and confirm the directive fails when the error disappears.

This check supplies no `rewrite`, `transform` or `fix`.

Reusable profiles are tracked in [#41 · Project path enrollment profiles](https://github.com/skyjaflaum/dev/issues/41).

## Implementation and evidence

**Rule types** · Atomic

| Parser and rule | Native test | Snapshot | Matches | Nonmatches |
| --- | --- | --- | ---: | ---: |
| TypeScript · [`ts-refinement-007-01`](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/rules/typescript/scoped/ts-refinement-007-01.yml) | [Cases](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/tests/typescript/ts-refinement-007-01.yml) | [Ranges](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/tests/__snapshots__/ts-refinement-007-01-snapshot.yml) | 4 | 6 |
| TSX · [`ts-refinement-007-01-tsx`](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/rules/tsx/scoped/ts-refinement-007-01-tsx.yml) | [Cases](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/tests/tsx/ts-refinement-007-01-tsx.yml) | [Ranges](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/tests/__snapshots__/ts-refinement-007-01-tsx-snapshot.yml) | 4 | 6 |

Integration tests · [Scans](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/integration/scans.test.mjs) · [Enrollments](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/integration/enrollments.test.mjs) · [Enrollment validation](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/integration/enrollment-validation.test.mjs)

Counts refer to snippets, which can contain several matches. The [verification record](../index.md#verification) separates local tests from the historical batch results.
