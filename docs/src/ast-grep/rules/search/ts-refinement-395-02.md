# Locate explicit global augmentations

[Rule catalog](../index.md) · [TS-395.02](../../typescript/strong.md#ts-395-02) · [Review data](../review-results.json)

`ts-refinement-395-02` · **Strong AST-Grep** · Opt-in searches · TypeScript / TSX

Inventory explicit `declare global` blocks in authored source and maintained declaration files.

## Review result

**Independent verdict** · Approved · [Review method](../index.md#independent-review)

- **06-A · Approved with limitations**. The exact declare global form is found in both grammars, including maintained declarations. This syntax search does not inventory valid bare global blocks in ambient modules or validate whether a matched explicit block can compile.
  `ts-refinement-395-02` (6 fresh probes), `ts-refinement-395-02-tsx` (6 fresh probes).
- **06-B · Approved**. The contextual selector matches a complete explicit declare global ambient declaration in source and maintained declarations in both grammars. The expected spans survived comments, multiple members, an empty body, and JSX elsewhere. Script globals and a separate namespace named global remained outside the matcher.
  `ts-refinement-395-02` (6 fresh probes), `ts-refinement-395-02-tsx` (7 fresh probes).

**Adjudication · ADJ-04**. The matcher completely selects the written declare global block in the adjudicated syntax probes. The illustrative export in its contextual pattern does not validate external-module placement, compiler validity, or runtime backing.

**Independent findings**

- Both variants reported complete explicit blocks, including empty blocks and type-only members, and excluded an ambient module named "global" and generated files.
- In maintained declarations, bare global nested under declare module is accepted by TypeScript and falls outside the written declare global search. The explicit declare global spelling in that ambient context was found and generated TS1038 under the compiler.
- A global type alias was usable from a separate file without a corresponding runtime value. Runtime evidence applies to additions describing runtime values or behavior.

**Catalog verdict** · Approved · [Review method](../index.md#review-method)

The contextual pattern selects the block itself. An ambient module named `global` and a declaration in a script without a block are different constructs.

Related design guidance · [TS-395](../../typescript/partial.md#ts-395)

**Where judgment is needed**

Inventory each written augmentation and review whether its members describe types or values. For value APIs, verify where the runtime installs the behavior. Also inspect script-level globals outside the explicit block syntax.

## Running the check

`npm run ast-grep:search` enables this check at `info` for that run. The YAML defaults to `off`.

> Check the runtime implementation and scope of this global augmentation.

The [authored-source filters](../index.md#file-scope) apply under `workers/` and `packages/`. This search also includes maintained declaration files.

## Examples

### Matches

````ts
export {}; declare global { interface Window {} }
````

The primary snapshot highlights `declare global { interface Window {} }`.

### Alternative

````ts
export interface AppWindow { label: string }
````

### Outside this check

````ts
export {}; declare module 'global' {}
````

## Responding to a finding

Prefer a local wrapper when only one module needs the behavior. Keep a global augmentation only with a matching runtime guarantee and documented owner.

This check supplies no `rewrite`, `transform` or `fix`.

## Implementation and evidence

**Rule types** · Atomic

| Parser and rule | Native test | Snapshot | Matches | Nonmatches |
| --- | --- | --- | ---: | ---: |
| TypeScript · [`ts-refinement-395-02`](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/rules/typescript/search/ts-refinement-395-02.yml) | [Cases](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/tests/typescript/ts-refinement-395-02.yml) | [Ranges](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/tests/__snapshots__/ts-refinement-395-02-snapshot.yml) | 3 | 4 |
| TSX · [`ts-refinement-395-02-tsx`](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/rules/tsx/search/ts-refinement-395-02-tsx.yml) | [Cases](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/tests/tsx/ts-refinement-395-02-tsx.yml) | [Ranges](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/tests/__snapshots__/ts-refinement-395-02-tsx-snapshot.yml) | 3 | 4 |

Integration tests · [Scans](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/integration/scans.test.mjs)

Counts refer to snippets, which can contain several matches. The [verification record](../index.md#verification) separates local tests from the historical batch results.
