# Explicit Node imports in browser declarations

[Rule catalog](../index.md) · [TS-277.02](../../typescript/strong.md#ts-277-02) · [Review data](../review-results.json)

`ts-refinement-277-02` · **Strong AST-Grep** · Project-specific checks · TypeScript

Identify Node module specifiers in enrolled browser declarations, including exported import-equals statements whose module strings are separated by comments.

## Limitation review

**Latest verdict** · Approved with limitations · 27 December 2026

| Limitation | Disposition | Follow-up |
| --- | --- | --- |
| The rule checks written node: specifiers. It does not decode escaped string source whose cooked module specifier is node:fs, and it excludes unprefixed builtins. | Document | Show literal node:, escaped spelling, bare fs and excluded sibling paths across .d.ts, .d.mts and .d.cts. Keep cooked or transitive dependency assessment in the separate resolution guidance. |
| Lexical inventory cannot resolve dependency graph or establish browser compatibility. | Type-aware tooling | Import the emitted entry in an isolated browser consumer without ambient Node types. Compile checked declarations, confirm the diagnostic occurs in the transitive dependency, and repeat with a browser-only passing control. |

The structured review records fixtures, diagnostic ranges and the decisions from both review passes. [Review evidence](../review-results.json)

## Repair verification

**Repair review verdict** · Approved with limitations

Configured enrollment found exact written node: strings across .d.ts, .d.mts, and .d.cts, including a commented exported import-equals. Escaped spellings whose cooked value starts node: are outside the literal search.

3 original reproducer checks passed. 18 fresh Sol probes. [TypeScript cases](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/tests/typescript/ts-refinement-277-02.yml)

## Original independent review

**Independent verdict** · Changes required · [Review method](../index.md#independent-review)

- **04-A · Changes required**. The observed imports, re-exports, type queries, and ordinary import-equals forms land on their string ranges on enrolled declarations. A valid exported import-equals split by a standalone comment bypasses the parser workaround on all three enrolled declaration suffixes.
  `ts-refinement-277-02` (31 fresh probes).
- **04-B · Approved with limitations**. The TypeScript-only enrolled declaration policy detects written node: sources and returns the module string across imports, re-exports, import type queries and import-equals. The matcher depends on successful declaration emit and does not resolve dependency graphs.
  `ts-refinement-277-02` (13 fresh probes).

**Adjudication · ADJ-02**. A valid exported import-equals declaration can be split into an export, a standalone comment and a parenthesized expression by the grammar. The fallback tests the immediate preceding node and misses the module source on all three enrolled declaration suffixes.

**Independent findings**

- The scoped runner reports no match for the compiler-checked export import-equals when a standalone comment follows require. It reports the module string after removing the comment.
- Stock TypeScript 5.9.3 declaration emit normalizes the tested layout, and the resulting declaration files match. The rule misses valid published declarations when a build or packaging step retains the split layout.
- The recovery parser reports a node: string in the second argument of an invalid import type query. TypeScript reports syntax errors, and this example cannot arise as a complete checked emitted declaration.

**Catalog verdict** · Approved with limitations · [Review method](../index.md#review-method)

Only enrolled declaration output is scanned. A string literal used as a type, an ambient module name and a bare built-in specifier are distinct cases.

**What changed**

The exported import-equals path handles the parser splitting the declaration after `require`. A terminated alias followed by an unrelated string expression stays excluded.

**Where judgment is needed**

An unprefixed built-in or a transitive dependency can still require Node types. Verify with a browser consumer build.

## Running the check

The YAML defaults to `off`. The [sample enrollment](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/examples/enrollments.json) uses `warning`. Select the project files and severity in the [enrollment configuration](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/enrollments.json), then run `npm run ast-grep:lint:scoped`.

> Remove this explicit Node dependency from the browser declaration.

The example targets `packages/example-browser/dist/**/*.d.{ts,mts,cts}`.

## Examples

### Matches

````ts
type X = import('node:buffer').Buffer
````

The primary snapshot highlights `'node:buffer'`.

### Alternative

````ts
type X = Uint8Array
````

### Outside this check

````ts
type X = 'node:fs'
````

## Responding to a finding

Replace the Node-specific public contract with a browser-compatible type where the operations are equivalent. Rebuild and check the emitted declarations.

This check supplies no `rewrite`, `transform` or `fix`.

Reusable profiles are tracked in [#41 · Project path enrollment profiles](https://github.com/skyjaflaum/dev/issues/41).

## Implementation and evidence

**Rule types** · Atomic · Relational · Composite

| Parser and rule | Native test | Snapshot | Matches | Nonmatches |
| --- | --- | --- | ---: | ---: |
| TypeScript · [`ts-refinement-277-02`](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/rules/typescript/scoped/ts-refinement-277-02.yml) | [Cases](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/tests/typescript/ts-refinement-277-02.yml) | [Ranges](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/tests/__snapshots__/ts-refinement-277-02-snapshot.yml) | 18 | 12 |

Integration tests · [Scans](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/integration/scans.test.mjs) · [Enrollments](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/integration/enrollments.test.mjs) · [Enrollment validation](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/integration/enrollment-validation.test.mjs)

Counts refer to snippets, which can contain several matches. The [verification record](../index.md#verification) separates local tests from the historical batch results.

## Written and resolved module specifiers

The policy reports the exact written string `"node:fs"` in an enrolled `.d.ts`, `.d.mts`, or `.d.cts` file. Unenrolled copies stay quiet.

```ts
type X = import("node:fs").Stats;
```

The escaped source and unprefixed specifier stay quiet. Resolve the cooked specifier with the owning project.

```ts
type X = import("node\u003afs").Stats;
type Y = import("fs").Stats;
```

[Configured replay](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/integration/enrollments.test.mjs)

The TypeScript 5.9.3 probe compiles the same browser consumer and entry declaration with `types: []` and `skipLibCheck: false`. A transitive dependency on `node:buffer` fails with TS2307. A browser-only declaration using `Uint8Array` compiles.
[Compiler fixture](https://github.com/skyjaflaum/dev/blob/main/.github/config/type-refinement/tests/milestone-public-contracts.test.mjs)
