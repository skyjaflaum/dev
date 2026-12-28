# Primitive annotations on mutable locals

[Rule catalog](../index.md) · [TS-005.01](../../typescript/strong.md#ts-005-01) · [TS-015.01](../../typescript/strong.md#ts-015-01) · [Review data](../review-results.json)

`ts-refinement-015-01` · **Strong AST-Grep** · Advisory lint · TypeScript / TSX

Report a single function-local `let` declarator whose explicit primitive type agrees with a quoted string, a boolean keyword or an unsigned decimal integer.

## Review result

**Independent verdict** · Approved · [Review method](../index.md#independent-review)

- **01-A · Approved**. Both grammars honored the single-declarator, function-local, matching primitive-literal contract. The diagnostic highlighted the declarator. Nested lexical blocks matched while static initialization and for headers were excluded. The file-scoped lint emitted info and no replacement.
  `ts-refinement-015-01` (8 fresh probes), `ts-refinement-015-01-tsx` (9 fresh probes).
- **01-B · Approved**. The direct identifier, type and value fields and paired scalar alternatives implement the narrow local-let contract. The declarator must be unique among its siblings. It must sit directly under a lexical let in a statement block or switch arm with a qualifying callable ancestor. The class-static stop preserves the boundary without suppressing nested real callables. Both variants reported the complete declarator with info severity and provided no replacement.
  `ts-refinement-015-01` (8 fresh probes), `ts-refinement-015-01-tsx` (9 fresh probes).

**Independent findings**

- The alert is anchored on the declarator, consistent with the published example and current guidance. The earlier annotation-only target and fix suggestions describe different historical design choices.
- The local scalar helper serves one rule. Both parser variants use the same field and boundary logic, so shared utilities add no benefit here.

**Catalog verdict** · Approved · [Review method](../index.md#review-method)

The two inference assessments describe one diagnostic. A local in a switch branch qualifies, while a declaration in a class static block belongs to class initialization.

Related design guidance · [TS-005](../../typescript/partial.md#ts-005) · [TS-015](../../typescript/partial.md#ts-015)

**What changed**

The matcher now includes both switch arms and stops at a static block. A function nested inside that block starts a new local scope.

**Where judgment is needed**

The check skips `const`, destructuring, multiple declarators, loop headers, expressions and other numeric spellings.

## Running the check

`npm run ast-grep:lint` runs this advisory at `info`. Findings do not block a pull request.

> Consider removing the primitive annotation if this local should use inference.

The [authored-source filters](../index.md#file-scope) apply under `workers/` and `packages/`.

## Examples

### Matches

````ts
function f() { let n: number = 3 }
````

The primary snapshot highlights `n: number = 3`.

### Alternative

````ts
function f() { let n = 3 }
````

### Outside this check

````ts
function f() { let a: number = 1, b: number = 2 }
````

## Responding to a finding

Remove only the annotation when the intended type stays the same. Preserve comments and check inference with the project compiler.

**Automatic edit decision** · No CLI rewrite, YAML `fix`, or transform. TS-005.01 and TS-015.01 share one check; preserving local inference can depend on contextual types and later assignments, so this remains manual review. See [#40 · Automatic source changes](https://github.com/skyjaflaum/dev/issues/40).

## Implementation and evidence

**Rule types** · Atomic · Relational · Composite · Utility

Local predicates · [`scalar-local`](../utilities.md#ts-refinement-015-01-scalar-local)

| Parser and rule | Native test | Snapshot | Matches | Nonmatches |
| --- | --- | --- | ---: | ---: |
| TypeScript · [`ts-refinement-015-01`](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/rules/typescript/lint/ts-refinement-015-01.yml) | [Cases](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/tests/typescript/ts-refinement-015-01.yml) | [Ranges](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/tests/__snapshots__/ts-refinement-015-01-snapshot.yml) | 8 | 13 |
| TSX · [`ts-refinement-015-01-tsx`](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/rules/tsx/lint/ts-refinement-015-01-tsx.yml) | [Cases](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/tests/tsx/ts-refinement-015-01-tsx.yml) | [Ranges](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/tests/__snapshots__/ts-refinement-015-01-tsx-snapshot.yml) | 8 | 13 |

Integration tests · [Scans](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/integration/scans.test.mjs) · [Matcher regressions](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/integration/matcher-regressions.test.mjs)

Counts refer to snippets, which can contain several matches. The [verification record](../index.md#verification) separates local tests from the historical batch results.
