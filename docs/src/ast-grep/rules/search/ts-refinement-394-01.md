# Catch-all ambient package shims

[Rule catalog](../index.md) · [TS-394.01](../../typescript/strong.md#ts-394-01) · [Review data](../review-results.json)

`ts-refinement-394-01` · **Strong AST-Grep** · Opt-in searches · TypeScript

Search authored declaration files for an ambient module whose written name is a quoted literal `*`, with or without a body. Escaped spellings that the compiler decodes to the same name are outside this literal search.

## Review result

**Independent verdict** · Approved · [Review method](../index.md#independent-review)

- **06-A · Approved with limitations**. The matcher implements the original exact source-spelling design across authored TypeScript declaration paths. A TypeScript compiler probe showed that an escaped spelling decodes to a real catch-all, so this is materially narrower than a semantic wildcard inventory.
  `ts-refinement-394-01` (5 fresh probes).
- **06-B · Approved**. The ambient declaration has an immediate module child and a string in its name field. Anchored alternatives accept only the exact single- or double-quoted wildcard. The TypeScript grammar and maintained declaration suffixes matched the intended search.
  `ts-refinement-394-01` (5 fresh probes).

**Adjudication · ADJ-04**. The search implements the exact original lexical spelling contract for authored declaration files. The compiler interprets an escaped single-character module name as a real wildcard, a different contract from matching its two literal source tokens.

**Independent findings**

- The ambient declaration is the diagnostic range. An immediate module child with its named string field anchored to a raw star matched with and without a body. The bodyless range ends before the semicolon. The positive bodyless fixture matched at .d.ts, .d.mts and .d.cts; a .ts source and an out-of-scope declaration did not.
- The escaped star was excluded on the same three declaration suffixes. The compiler accepted an otherwise missing default import with the escaped wildcard and returned TS2307 without the shim.

**Catalog verdict** · Approved · [Review method](../index.md#review-method)

A suffix wildcard such as `*.svg` describes a narrower asset family. Only the bare wildcard qualifies.

**Where judgment is needed**

Package-specific shims can also hide missing types. This search does not verify what a consuming project resolves.

## Running the check

`npm run ast-grep:search` enables this check at `info` for that run. The YAML defaults to `off`.

> Prefer a package-specific declaration over a catch-all module shim.

The search covers maintained `.d.ts`, `.d.mts` and `.d.cts` files under `workers/` and `packages/`. The [standard exclusions](../index.md#file-scope) for tests, dependencies and generated output apply.

## Examples

### Matches

````ts
declare module '*' {}
````

### Alternative

````ts
declare module 'some-pkg' {}
````

### Outside this check

````ts
declare module '*.svg' {}
````

## Responding to a finding

Replace a blanket shim with a package declaration or a narrow asset pattern. Verify that an unrelated missing import still fails type checking.

This check supplies no `rewrite`, `transform` or `fix`.

## Implementation and evidence

**Rule types** · Atomic · Relational · Composite

| Parser and rule | Native test | Snapshot | Matches | Nonmatches |
| --- | --- | --- | ---: | ---: |
| TypeScript · [`ts-refinement-394-01`](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/rules/typescript/search/ts-refinement-394-01.yml) | [Cases](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/tests/typescript/ts-refinement-394-01.yml) | [Ranges](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/tests/__snapshots__/ts-refinement-394-01-snapshot.yml) | 2 | 3 |

Integration tests · [Scans](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/integration/scans.test.mjs)

Counts refer to snippets, which can contain several matches. The [verification record](../index.md#verification) separates local tests from the historical batch results.
