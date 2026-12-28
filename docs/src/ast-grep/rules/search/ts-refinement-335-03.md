# Triple-slash reference directives

[Rule catalog](../index.md) · [TS-335.03](../../typescript/strong.md#ts-335-03) · [Review data](../review-results.json)

`ts-refinement-335-03` · **Strong AST-Grep** · Opt-in searches · TypeScript / TSX

Inventory leading triple-slash references with compiler-recognized case and quoting, including empty quoted targets.

## Limitation review

**Latest verdict** · Approved with limitations · 27 December 2026

| Limitation | Disposition | Follow-up |
| --- | --- | --- |
| Lexical reference matcher does not apply compiler precedence among multiple attributes. No-default-lib plus types can match even where compiler selects no-default-lib. | Document | Show both the types-only and mixed-attribute examples. Inspect SourceFile.hasNoDefaultLib and typeReferenceDirectives before claiming that a matched attribute takes effect. |
| Some compiler-recognized directives with otherwise malformed trailing attributes are excluded by lexical pattern. | Document | Publish a clean leading reference and the exact malformed example. Explain that TypeScript directive recognition, lexical inventory and subsequent resolution are separate checks. |
| Syntax inventory cannot determine whether a referenced library is already supplied or required. | SKILL | Compile the owning project with and without the reference while exercising the referenced API in both. Check the actual configured lib and project environment before removing the directive. |

The structured review records fixtures, diagnostic ranges and the decisions from both review passes. [Review evidence](../review-results.json)

## Repair verification

**Repair review verdict** · Approved with limitations

Recognizes leading self-closing reference spellings, including mixed case and empty targets. This is a lexical inventory and does not apply compiler precedence when several directives share an element or accept otherwise malformed attributes.

4 original reproducer checks passed. 10 fresh Sol probes. [TypeScript cases](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/tests/typescript/ts-refinement-335-03.yml) · [Tsx cases](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/tests/tsx/ts-refinement-335-03-tsx.yml) · [Integration regression](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/integration/compiler-regressions.test.mjs)

## Original independent review

**Independent verdict** · Changes required · [Review method](../index.md#independent-review)

- **05-A · Approved with limitations**. Leading-program and preceding-node checks matched supported reference forms and rejected nested and post-statement comments. The anchored comment regex requires nonempty argument text. TypeScript parses an empty quoted path as a directive, but compilation failed while resolving the empty target with TS6231.
  `ts-refinement-335-03` (9 fresh probes), `ts-refinement-335-03-tsx` (9 fresh probes).
- **05-B · Changes required**. Leading direct program comments, shebangs, declarations and non-leading exclusions behave as designed. Both parsers miss a quoted empty path, which the bundled TypeScript compiler recognizes as a reference pragma. The published quoted-attribute claim does not specify a nonempty value.
  `ts-refinement-335-03` (8 fresh probes), `ts-refinement-335-03-tsx` (9 fresh probes).

**Adjudication · ADJ-03**. Both variants miss a leading reference with mixed-case tag and attribute names that the bundled compiler recognizes and resolves successfully. An empty double-quoted path is a separate reproduced mismatch between parser recognition and target resolution.

**Independent findings**

- The lowercase regexp rejected the complete 0–30 comment span for the mixed-case lib directive. TypeScript 5.9.3 recorded the es2020 library directive and returned no diagnostics for TS or TSX.
- The regexp requires a nonempty value. TypeScript records the empty quoted path with no parse diagnostic and reports TS6231 when it resolves the target in the synthetic project.
- Ordinary leading lib references were found, including in an authored .d.ts file. The search excluded comments after a statement, no-default-lib-only comments and generated files.

**Catalog verdict** · Approved · [Review method](../index.md#review-method)

Comments and a hashbang can precede a directive. A preceding statement or an enclosing function excludes it. The scan includes maintained declaration files.

Related design guidance · [TS-335](../../typescript/partial.md#ts-335)

**Where judgment is needed**

Matching directive syntax cannot determine whether a library is already included or still needed.

## Running the check

`npm run ast-grep:search` enables this check at `info` for that run. The YAML defaults to `off`.

> Review whether this reference belongs in the project configuration or a module import.

The [authored-source filters](../index.md#file-scope) apply under `workers/` and `packages/`. This search also includes maintained declaration files.

## Examples

### Matches

````ts
/// <reference types="node" />
````

### Alternative

This version compiles with `lib: ["ES2020"]`.

```ts
/// <reference lib="es2022.array" />
const values: number[] = [];
values.at(0);
```

Without the directive, the same source yields TS2550 under `ES2020` and compiles under `lib: ["ES2022"]`.

```ts
const values: number[] = [];
values.at(0);
```

### Outside this check

````ts
const x = 1;
/// <reference types="node" />
````


### Compiler directive contrasts

The clean reference is lexically inventoried. TypeScript 5.9.3 recognizes `node` in `typeReferenceDirectives` with no parse diagnostics:

```ts
/// <reference types="node" />
export {};
```

The malformed trailing-attribute form is recognized by TypeScript and TSX SourceFiles too, but is outside this check's lexical contract:

```ts
/// <reference types="node" trailing-garbage />
export {};
```

Both following forms are lexical matches. Compiler precedence differs: the mixed form sets `hasNoDefaultLib` and has no type-reference directives; the types-only form records `node` and leaves `hasNoDefaultLib` false. These fields describe compiler recognition, not package resolution. See the [TS/TSX compiler regression](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/integration/compiler-regressions.test.mjs) and the [Array.at library-need recipe](../references/compiler-and-types.md#triple-slash-reference-need-ts-33503).

```ts
/// <reference no-default-lib="true" types="node" />
export {};
```

```ts
/// <reference types="node" />
export {};
```

## Responding to a finding

Review the owning TypeScript configuration and module imports. Remove a reference only after checking the resulting compiler environment.

This check supplies no `rewrite`, `transform` or `fix`.

## Implementation and evidence

**Rule types** · Atomic · Relational · Composite

| Parser and rule | Native test | Snapshot | Matches | Nonmatches |
| --- | --- | --- | ---: | ---: |
| TypeScript · [`ts-refinement-335-03`](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/rules/typescript/search/ts-refinement-335-03.yml) | [Cases](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/tests/typescript/ts-refinement-335-03.yml) | [Ranges](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/tests/__snapshots__/ts-refinement-335-03-snapshot.yml) | 12 | 8 |
| TSX · [`ts-refinement-335-03-tsx`](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/rules/tsx/search/ts-refinement-335-03-tsx.yml) | [Cases](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/tests/tsx/ts-refinement-335-03-tsx.yml) | [Ranges](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/tests/__snapshots__/ts-refinement-335-03-tsx-snapshot.yml) | 12 | 8 |

Integration tests · [Scans](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/integration/scans.test.mjs)

Counts refer to snippets, which can contain several matches. The [verification record](../index.md#verification) separates local tests from the historical batch results.
