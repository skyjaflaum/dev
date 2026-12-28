# Repeated indexed reads

[Rule catalog](../index.md) · [TS-225.02](../../typescript/partial.md#ts-225-02) · [Review data](../review-results.json)

`ts-refinement-225-02` · **Partial AST-Grep** · Opt-in searches · TypeScript / TSX

Review an ordinary for-of loop whose first non-comment statement is a `const` declaration. Its first declarator must read the same object and key. A type annotation and later declarators are allowed.

## Limitation review

**Latest verdict** · Approved with limitations · 27 December 2026

| Limitation | Disposition | Follow-up |
| --- | --- | --- |
| A type-only declaration or an empty statement before the first const can prevent a finding. | Document · wording corrected | The page now specifies the first non-comment statement and first declarator. Keep the type-only and empty-statement probes as scope controls. |
| Eager reads can change getter, proxy or mutation behavior during iteration. | SKILL | In the SKILL, identify getters, proxies and all writes from the loop body or callees. Run both versions against an object with logged get and ownKeys behavior, a body mutation, and an early exit. Compare the timing and count of reads as well as observed values. |

The structured review records fixtures, diagnostic ranges and the decisions from both review passes. [Review evidence](../review-results.json)

## Repair verification

**Repair review verdict** · Approved with limitations

The required read starts the first non-comment const declaration, including a type annotation and later declarators. Earlier statements and later first-statement declarators do not qualify, and asynchronous iteration is excluded.

10 original reproducer checks passed. 12 fresh Sol probes. [TypeScript cases](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/tests/typescript/ts-refinement-225-02.yml) · [Tsx cases](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/tests/tsx/ts-refinement-225-02-tsx.yml)

## Original independent review

**Independent verdict** · Changes required · [Review method](../index.md#independent-review)

- **18-A · Changes required**. The exact loop template correlates receiver and key but misses the same first executable indexed-read statement when a comment precedes it. An explicit type annotation on the local constant also prevents a hit.
  `ts-refinement-225-02` (12 fresh probes), `ts-refinement-225-02-tsx` (12 fresh probes).
- **18-B · Changes required**. The whole-loop pattern enforces repeated receiver and key and rejects a preceding real statement. A comment before the first declaration suppresses a hit for a loop that meets the structural contract in both grammars. Smart pattern matching also admits for-await-of, which differs from the ordinary loop in the design pattern and needs explicit treatment.
  `ts-refinement-225-02` (13 fresh probes), `ts-refinement-225-02-tsx` (13 fresh probes).

**Adjudication · ADJ-11**. Either form of leading comment suppresses a hit even though the same indexed read is still the first executable statement. An explicit local type annotation also hides the qualifying read. The plain for-of pattern unexpectedly reports for-await-of in both grammars.

**Independent findings**

- The repeated receiver and key reject a different subscript. An earlier executable statement stayed clear. Both variants highlight the full loop.
- A block or line comment appears before the lexical_declaration in the AST. An annotated declarator adds a type_annotation. Smart matching admits the extra anonymous await token.
- A multi-declarator constant still begins by reading the corresponding value, so its hit supports an informational inventory. Preserve any later bindings if considering a change. The separate for-in fixture reported under TS-225.01 only.
- Review Object binding identity, receiver stability, enumerable-own behavior, eager reads, getter or proxy effects, key/value types, and comments before changing the loop manually.

**Catalog verdict** · Approved with limitations · [Review method](../index.md#review-method)

The first indexed read must repeat both the key and object. Later statements can consume the local several times.

Related design guidance · [TS-225](../../typescript/partial.md#ts-225)

**What changed**

F05. The opening constant declaration may end at a newline or closing brace. Both captured names must still match the loop.

**Where judgment is needed**

Eager reads can change behavior for getters, proxies and mutation during iteration.

## Running the check

`npm run ast-grep:partial:search` enables this check at `info` for that run. The YAML defaults to `off`.

> Review whether Object.entries can replace this key loop and indexed read.

The [authored-source filters](../index.md#file-scope) apply under `workers/` and `packages/`.

The paired early-exit trace is executable in the synthetic repository Node fixture: [Enumeration fixtures](https://github.com/skyjaflaum/dev/blob/main/.github/config/type-refinement/tests/enumeration-effects.test.mjs).

## Examples

### Matches

````ts
for (const key of Object.keys(config)) { const value = config[key]; emit(key, value) }
````

### Alternative

````ts
for (const [key, value] of Object.entries(config)) { emit(key, value) }
````

### Outside this check

````ts
for (const key of keys) { const value = config[key]; emit(key, value) }
````

## Responding to a finding

For a stable plain record, consider destructuring the entries. Verify key typing, comment placement and evaluation order.

No automatic edit is available. The design considered `rewrite`, `fix` under additional safeguards. See [#40 · Automatic source changes](https://github.com/skyjaflaum/dev/issues/40).

## Implementation and evidence

**Rule types** · Atomic

| Parser and rule | Native test | Snapshot | Matches | Nonmatches |
| --- | --- | --- | ---: | ---: |
| TypeScript · [`ts-refinement-225-02`](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/rules/typescript/search/ts-refinement-225-02.yml) | [Cases](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/tests/typescript/ts-refinement-225-02.yml) | [Ranges](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/tests/__snapshots__/ts-refinement-225-02-snapshot.yml) | 5 | 12 |
| TSX · [`ts-refinement-225-02-tsx`](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/rules/tsx/search/ts-refinement-225-02-tsx.yml) | [Cases](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/tests/tsx/ts-refinement-225-02-tsx.yml) | [Ranges](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/tests/__snapshots__/ts-refinement-225-02-tsx-snapshot.yml) | 5 | 12 |

Integration tests · [Partial](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/integration/partial.test.mjs)

Counts refer to snippets, which can contain several matches. The [verification record](../index.md#verification) separates local tests from the historical batch results.
