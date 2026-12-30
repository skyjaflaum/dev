# Missing docs on direct exports

[Rule catalog](../index.md) · [TS-266.01](../../typescript/partial.md#ts-266-01) · [Review data](../review-results.json)

`ts-refinement-266-01` · **Partial AST-Grep** · Project-specific checks · TypeScript / TSX

Review named nondefault direct exports with no immediately leading JSDoc block, including abstract classes and generators.

## Repair verification

**Current verdict** · Approved

Named nondefault declarations are checked using the runner's owning leading comment. An unrelated trailing comment or intervening non-doc comment does not suppress the finding. TypeScript classifies a comment after a Unicode line separator following a statement as trailing.

16 original reproducer checks passed. 12 fresh Sol probes. [TypeScript cases](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/tests/typescript/ts-refinement-266-01.yml) · [Tsx cases](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/tests/tsx/ts-refinement-266-01-tsx.yml) · [Integration regression](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/integration/verifier.test.mjs)

Use the npm command for verified results. Its native YAML and snapshots show candidates.

## Original independent review

**Independent verdict** · Changes required · [Review method](../index.md#independent-review)

- **13-A · Changes required**. Both parsers found an undocumented interface and respected an ordinary leading JSDoc and a barrel re-export. The direct declaration utility also admits named default functions and classes, misses non-default generators and abstract classes, and an unrelated same-line JSDoc after the previous statement suppresses an undocumented export.
  `ts-refinement-266-01` (9 fresh probes), `ts-refinement-266-01-tsx` (9 fresh probes).
- **13-B · Changes required**. Both parsers correctly diagnose an ordinary named direct export without an adjacent doc comment and ignore a re-export. Both miss named abstract classes and generator functions. A named default class also enters the rule despite the need for separate default attachment handling in the guidance.
  `ts-refinement-266-01` (10 fresh probes), `ts-refinement-266-01-tsx` (10 fresh probes).

**Adjudication · ADJ-08**. Both parsers miss directly named non-default generator functions and abstract classes. The preceding-sibling predicate also lets a trailing comment on an unrelated statement mask a missing JSDoc block. The compiler confirms that this comment is unattached to the export. Named default exports enter the predicate even though the source guidance assigns defaults to separate attachment handling.

**Independent findings**

- The shared direct-export predicate selects the declaration field of an export_statement, so re-exports and anonymous default function values are already excluded. Its four accepted kinds omit generator_function_declaration and abstract_class_declaration, and its class/function branches permit named default declarations.
- A trailing JSDoc-like sibling suppressed the rule even though TypeScript 5.9.3 resolved no attached doc. In the inverse control, an intervening line-comment sibling triggered the rule even though the compiler still attached the preceding JSDoc. The inverse is consistent with the prescribed immediate-neighbor convention and illustrates its limit.
- 266-01 and 170-01 produced the same export range for an undocumented generic interface with both enabled. A JSDoc block carrying a conventional @typeParam and braced @returns produced only 266-02 on the comment. Human review may combine the generic advisories into a single documentation edit.

**Catalog verdict** · Approved with limitations · [Review method](../index.md#review-method)

Function, class, interface and type-alias declarations qualify. Variable exports are outside this predicate.

Related design guidance · [TS-266](../../typescript/partial.md#ts-266)

**Where judgment is needed**

An adjacent comment can be detached in meaning. Re-exports and overload documentation need separate review.

## Running the check

The YAML defaults to `off`. Run `npm run ast-grep:partial:scoped` after enrollment or preview the example at `info`. See the [Partial policy guide](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/README.md#partial-checks).

> Add documentation for this direct export.

The example targets `workers/example--api/src/public-api.{ts,tsx,mts,cts}`.

To preview this policy in the configured paths, run the following from the repository root.

````sh
./node_modules/.bin/ast-grep scan --filter '^(ts-refinement-266-01|ts-refinement-266-01-tsx)$' --info=ts-refinement-266-01 --info=ts-refinement-266-01-tsx
````

## Examples

### Matches

````ts
export function readCache() {}
````

### Alternative

````ts
/** Read value. */
export function read() {}
````

### Outside this check

````ts
export const value = 1
````

## Responding to a finding

Add a concise public contract explaining purpose, inputs and failure behavior.

This check supplies no `rewrite`, `transform` or `fix`.

Reusable profiles are tracked in [#41 · Project path enrollment profiles](https://github.com/skyjaflaum/dev/issues/41).

## Implementation and evidence

**Rule types** · Atomic · Relational · Composite · Utility

| Parser and rule | Native test | Snapshot | Matches | Nonmatches |
| --- | --- | --- | ---: | ---: |
| TypeScript · [`ts-refinement-266-01`](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/rules/typescript/scoped/ts-refinement-266-01.yml) | [Cases](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/tests/typescript/ts-refinement-266-01.yml) | [Ranges](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/tests/__snapshots__/ts-refinement-266-01-snapshot.yml) | 6 | 4 |
| TSX · [`ts-refinement-266-01-tsx`](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/rules/tsx/scoped/ts-refinement-266-01-tsx.yml) | [Cases](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/tests/tsx/ts-refinement-266-01-tsx.yml) | [Ranges](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/tests/__snapshots__/ts-refinement-266-01-tsx-snapshot.yml) | 6 | 4 |

Integration tests · [Partial](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/integration/partial.test.mjs)

Counts refer to snippets, which can contain several matches. The [verification record](../index.md#verification) separates local tests from the historical batch results.
