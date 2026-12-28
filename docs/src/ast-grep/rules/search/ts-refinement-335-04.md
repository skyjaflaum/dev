# Class member accessibility modifiers

[Rule catalog](../index.md) · [TS-335.04](../../typescript/strong.md#ts-335-04) · [Review data](../review-results.json)

`ts-refinement-335-04` · **Strong AST-Grep** · Opt-in searches · TypeScript / TSX

Inventory explicit class member visibility, including static methods named constructor. Exclude instance constructors even with escaped quoted names.

## Repair verification

**Current verdict** · Approved

Explicit visibility ranges identify ordinary class members and static methods named constructor. Instance constructors, including cooked quoted names and overloads, are excluded.

2 original reproducer checks passed. 8 fresh Sol probes. [TypeScript cases](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/tests/typescript/ts-refinement-335-04.yml) · [Tsx cases](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/tests/tsx/ts-refinement-335-04-tsx.yml) · [Integration regression](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/integration/verifier.test.mjs)

Use the npm command for verified results. Its native YAML and snapshots show candidates.

## Original independent review

**Independent verdict** · Changes required · [Review method](../index.md#independent-review)

- **05-A · Changes required**. Immediate class-member ancestry and the ambient check correctly isolate explicit modifiers. The local instance-constructor predicate compares raw name text, so a valid escaped quoted constructor name is mistaken for an ordinary method in both grammars. TypeScript classifies it as Constructor and rejects external instantiation with TS2673.
  `ts-refinement-335-04` (10 fresh probes), `ts-refinement-335-04-tsx` (10 fresh probes).
- **05-B · Changes required**. The search correctly owns accessibility tokens on ordinary and static members, but reports a private escaped quoted constructor in both parsers. The compiler recognizes that source as a Constructor and the design excludes constructors.
  `ts-refinement-335-04` (9 fresh probes), `ts-refinement-335-04-tsx` (10 fresh probes).

**Adjudication · ADJ-03**. Both variants report visibility on an escaped quoted constructor because the local predicate checks the raw name. The compiler recognizes the member as a Constructor and enforces its private visibility.

**Independent findings**

- An escaped hex spelling reported private at bytes 12–19. TypeScript classifies the member as a Constructor and produces TS2673 when it is instantiated from outside the class.
- The otherwise equivalent computed name is a MethodDeclaration in TypeScript and remains in search, along with the static computed method. The ordinary quoted constructor, constructor parameter property and ambient member were correctly excluded.
- The constructor parameter-property lint owns its separate diagnostics. The search rule reports only the visibility token and provides no replacement.

**Catalog verdict** · Approved · [Review method](../index.md#review-method)

Ordinary instance constructors, parameter properties, ambient classes and ECMAScript private names are excluded. The current rule can report visibility on an escaped quoted constructor name that TypeScript recognizes as a constructor.

Related design guidance · [TS-335](../../typescript/partial.md#ts-335)

**What changed**

The instance-constructor exclusion now preserves static methods named `constructor`, including quoted names.

**Where judgment is needed**

Moving to a private field changes runtime behavior. A protected member can be a deliberate extension point.

## Running the check

`npm run ast-grep:search` enables this check at `info` for that run. The YAML defaults to `off`.

> Review explicit member visibility and any subclass contract before changing it.

The [authored-source filters](../index.md#file-scope) apply under `workers/` and `packages/`.

## Examples

### Matches

````ts
class C { public go() {} }
````

The primary snapshot highlights `public`.

### Alternative

````ts
class C { go() {} }
````

### Outside this check

````ts
class C { constructor(private x: number) {} }
````

## Responding to a finding

Consider dropping redundant `public` from a simple undecorated instance method. Preserve other modifiers, comments and subclass contracts.

**Automatic edit decision** · CLI rewrite only, for one authored file and one candidate at a time. YAML `fix` and source-wide transforms remain unavailable. The command accepts an explicit project, rule and file, prints a digest-bound preview, and requires that digest to apply. It accepts only an undecorated, concrete class with no heritage and one simple public instance method; compiler checks must pass and JavaScript plus declaration output must remain byte-identical. Constructor encodings, overloads, comments at the edit boundary, extra modifiers, and uncertain cases are skipped. For example, run `npm run ast-grep:fix -- --project workers/example/tsconfig.json --rule ts-refinement-335-04 --file workers/example/src/file.ts`. A preview writes nothing. The target must be a regular, authored file in the project. Ignored or generated files, links, and paths with parent traversal are skipped. Finish any concurrent edits before applying a reviewed preview. See [#40 · Automatic source changes](https://github.com/skyjaflaum/dev/issues/40).

## Implementation and evidence

**Rule types** · Atomic · Relational · Composite · Utility

Shared predicates · [`written-instance-constructor`](../utilities.md#written-instance-constructor)

| Parser and rule | Native test | Snapshot | Matches | Nonmatches |
| --- | --- | --- | ---: | ---: |
| TypeScript · [`ts-refinement-335-04`](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/rules/typescript/search/ts-refinement-335-04.yml) | [Cases](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/tests/typescript/ts-refinement-335-04.yml) | [Ranges](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/tests/__snapshots__/ts-refinement-335-04-snapshot.yml) | 12 | 9 |
| TSX · [`ts-refinement-335-04-tsx`](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/rules/tsx/search/ts-refinement-335-04-tsx.yml) | [Cases](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/tests/tsx/ts-refinement-335-04-tsx.yml) | [Ranges](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/tests/__snapshots__/ts-refinement-335-04-tsx-snapshot.yml) | 12 | 9 |

Integration tests · [Scans](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/integration/scans.test.mjs) · [Matcher regressions](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/integration/matcher-regressions.test.mjs)

Counts refer to snippets, which can contain several matches. The [verification record](../index.md#verification) separates local tests from the historical batch results.
