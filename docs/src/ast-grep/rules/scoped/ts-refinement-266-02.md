# Type syntax in documentation tags

[Rule catalog](../index.md) · [TS-266.02](../../typescript/partial.md#ts-266-02) · [Review data](../review-results.json)

`ts-refinement-266-02` · **Partial AST-Grep** · Project-specific checks · TypeScript / TSX

Report conventional braced parameter and return tags, including unstarred continuation lines, standalone blocks, and fenced examples.

## Repair verification

**Current verdict** · Approved

Conventional braced tags are detected lexically in the whole documentation block, including unstarred continuation, standalone, and fenced cases.

8 original reproducer checks passed. 8 fresh Sol probes. [TypeScript cases](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/tests/typescript/ts-refinement-266-02.yml) · [Tsx cases](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/tests/tsx/ts-refinement-266-02-tsx.yml)

## Original independent review

**Independent verdict** · Changes required · [Review method](../index.md#independent-review)

- **13-A · Changes required**. Both parsers find a starred singular @return and ignore an ordinary block comment and an inline tag mention. A real unstarred @param line is missed in both parsers despite the design's optional doc-comment prefix. TypeScript 5.9.3 identifies the missing case as an attached @param tag with type number in both file types.
  `ts-refinement-266-02` (7 fresh probes), `ts-refinement-266-02-tsx` (7 fresh probes).
- **13-B · Changes required**. Both parsers match conventional star-prefixed braced tags, but miss unstarred multiline tag lines that the TypeScript parser recognizes. The diagnostic also leaves the intended action unclear.
  `ts-refinement-266-02` (7 fresh probes), `ts-refinement-266-02-tsx` (7 fresh probes).

**Adjudication · ADJ-08**. Both parsers miss braced @param and @returns on unstarred continuation lines that TypeScript 5.9.3 recognizes as attached tags with type expressions. The authored matcher design explicitly allows an optional documentation line prefix. The diagnostic also leaves the required removal of redundant brace types unclear.

**Independent findings**

- The local utility requires a /** opening marker or a continuation star on the tag line after establishing a JSDoc comment. It recognizes singular @return as well as @param and @returns. The diagnostic covers the whole comment, which can contain multiple offending tags.
- Unattached JSDoc-shaped blocks and fenced documentation examples can match. These are expected lexical boundaries and candidates for manual review. The rule performs no signature lookup, attachment validation, fence parsing or tag/type correspondence check.
- The existing message “Use TypeScript syntax in documentation tags” is materially ambiguous. It can invite the user to add or translate a type where the intended action is to remove duplicate type notation from the tag.

**Catalog verdict** · Approved with limitations · [Review method](../index.md#review-method)

An inline example mentioning a tag later on the line stays outside the match.

Related design guidance · [TS-266](../../typescript/partial.md#ts-266)

**Where judgment is needed**

A fenced documentation example with a tag at the start of a line can still match.

## Running the check

The YAML defaults to `off`. Run `npm run ast-grep:partial:scoped` after enrollment or preview the example at `info`. See the [Partial policy guide](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/README.md#partial-checks).

> Use TypeScript syntax in documentation tags.

The example targets `workers/example--api/src/public-api.{ts,tsx,mts,cts}`.

To preview this policy in the configured paths, run the following from the repository root.

````sh
./node_modules/.bin/ast-grep scan --filter '^(ts-refinement-266-02|ts-refinement-266-02-tsx)$' --info=ts-refinement-266-02 --info=ts-refinement-266-02-tsx
````

## Examples

### Matches

````ts
/** @param {number} ttl - Lifetime. */
````

### Alternative

````ts
/** @param ttl Lifetime in seconds. */
````

### Outside this check

````ts
/** @example @param {number} ttl */
````

## Responding to a finding

Keep the type in the TypeScript signature and preserve the meaning, units and constraints in prose.

This check supplies no `rewrite`, `transform` or `fix`.

Reusable profiles are tracked in [#41 · Project path enrollment profiles](https://github.com/skyjaflaum/dev/issues/41).

## Implementation and evidence

**Rule types** · Atomic · Composite · Utility

Shared predicates · [`typed-doc-tag`](../utilities.md#typed-doc-tag)

| Parser and rule | Native test | Snapshot | Matches | Nonmatches |
| --- | --- | --- | ---: | ---: |
| TypeScript · [`ts-refinement-266-02`](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/rules/typescript/scoped/ts-refinement-266-02.yml) | [Cases](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/tests/typescript/ts-refinement-266-02.yml) | [Ranges](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/tests/__snapshots__/ts-refinement-266-02-snapshot.yml) | 2 | 2 |
| TSX · [`ts-refinement-266-02-tsx`](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/rules/tsx/scoped/ts-refinement-266-02-tsx.yml) | [Cases](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/tests/tsx/ts-refinement-266-02-tsx.yml) | [Ranges](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/tests/__snapshots__/ts-refinement-266-02-tsx-snapshot.yml) | 2 | 2 |

Integration tests · [Partial](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/integration/partial.test.mjs)

Counts refer to snippets, which can contain several matches. The [verification record](../index.md#verification) separates local tests from the historical batch results.
