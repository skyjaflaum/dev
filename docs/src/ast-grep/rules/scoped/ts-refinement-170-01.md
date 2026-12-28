# Type parameter names and documentation

[Rule catalog](../index.md) · [TS-170.01](../../typescript/partial.md#ts-170-01) · [Review data](../review-results.json)

`ts-refinement-170-01` · **Partial AST-Grep** · Project-specific checks · TypeScript / TSX

Review an exported generic declaration with no immediately leading conventional type-parameter tag. Include abstract classes, generators, overloads, and ambient functions.

## Limitation review

**Latest verdict** · Approved with limitations · 27 December 2026

| Limitation | Disposition | Follow-up |
| --- | --- | --- |
| A single conventional leading type-parameter tag can suppress multiple parameters and cannot ensure name or explanation correctness. | Document | Include a two-parameter declaration with one tag and a conventionally shaped wrong-name tag. Review name coverage and explanations separately. |
| Leading-comment ownership follows TypeScript, including Unicode line separator trailing classification. Lexical conventional tag does not establish semantic completeness. | Document | Show standalone leading and previous-statement trailing forms including U+2028, using configured output for policy decisions. |

The structured review records fixtures, diagnostic ranges and the decisions from both review passes. [Review evidence](../review-results.json)

## Repair verification

**Repair review verdict** · Approved with limitations

The configured runner verifies leading JSDoc and a conventional type-parameter name on the owning export. Tag presence does not prove coverage of all type parameters. The scanner follows TypeScript leading-comment ownership, including its trailing classification after a Unicode line separator.

10 original reproducer checks passed. 20 fresh Sol probes. [TypeScript cases](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/tests/typescript/ts-refinement-170-01.yml) · [Tsx cases](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/tests/tsx/ts-refinement-170-01-tsx.yml) · [Integration regression](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/integration/verifier.test.mjs)

Use the npm command for verified results. Its native YAML and snapshots show candidates.

## Original independent review

**Independent verdict** · Changes required · [Review method](../index.md#independent-review)

- **12-A · Changes required**. Direct generic type aliases, interfaces, concrete classes and concrete function declarations match as intended. Both configured parsers miss a directly exported generic abstract class and a directly exported generic overload because the declaration kind filter omits their AST kinds.
  `ts-refinement-170-01` (7 fresh probes), `ts-refinement-170-01-tsx` (8 fresh probes).
- **12-B · Changes required**. Both parsers correctly anchor ordinary generic interfaces, aliases, concrete classes and implemented functions. Each misses an untagged directly exported abstract generic class and generic function signatures, including an overload whose implementation alone is documented.
  `ts-refinement-170-01` (9 fresh probes), `ts-refinement-170-01-tsx` (9 fresh probes).

**Adjudication · ADJ-07**. The declaration-kind list misses abstract classes, overload signatures, ambient functions and generators in both parsers. Each is a directly exported generic class or function covered by the original scope.

**Independent findings**

- The ordinary generic class range spans the complete export. A documented implementation does not supply a leading JSDoc sibling for its preceding overload.
- A JSDoc line beginning with bare `@typeParam` and no following horizontal whitespace does not suppress the diagnostic. A tag with an unrelated name does suppress it. This is a tag spelling convention and the design leaves tag quality and name pairing to review.

**Catalog verdict** · Approved with limitations · [Review method](../index.md#review-method)

A reference to the tag inside a link is insufficient. A single recognized tag can suppress the finding for multiple parameters.

**Where judgment is needed**

Tag presence cannot establish that every name and relationship is explained.

## Running the check

The YAML defaults to `off`. Run `npm run ast-grep:partial:scoped` after enrollment or preview the example at `info`. See the [Partial policy guide](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/README.md#partial-checks).

> Document the exported type parameters.

The example targets `workers/example--api/src/public-api.{ts,tsx,mts,cts}`.

To preview this policy in the configured paths, run the following from the repository root.

````sh
./node_modules/.bin/ast-grep scan --filter '^(ts-refinement-170-01|ts-refinement-170-01-tsx)$' --info=ts-refinement-170-01 --info=ts-refinement-170-01-tsx
````

## Examples

### Matches

The configured verifier follows TypeScript comment ownership: a type-parameter JSDoc after U+2028 is trailing and the following export is reported, while the same comment after LF is leading and suppresses it. A conventional `@typeParam` spelling is only lexical evidence: an unrelated name can suppress a finding, and one tag can suppress a declaration with multiple type parameters. Review parameter names and explanatory text separately. [Configured TypeScript and TSX comparisons](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/integration/verifier.test.mjs).

````ts
export type Decoder<T> = (input: T) => T
````

### Alternative

````ts
/** @typeParam T Input value */
export type Decoder<T> = T
````

### Comment ownership

The first block contains U+2028 between the call and the comment. The second uses LF. The raw matcher finds the export in both, and the configured verifier reports only the first.

````ts
prepare(); /** @typeParam T reason */
export type X<T> = T
````

````ts
prepare();
/** @typeParam T reason */
export type X<T> = T
````

### Written tag coverage

The configured verifier reports the untagged export. The wrong-name and partial examples stay quiet because each has a conventional tag on its owning export.

````ts
export function find<T>(item: T): T { return item; }

/** @typeParam Missing reason */
export function wrong<T>(item: T): T { return item; }
/** @typeParam U reason */
export function partial<T, U>(item: T, other: U): T { return item; }
````

### Outside this check

````ts
/** @typeParam U Output value */
export type Decoder<T, U> = (input: T) => U
````

## Responding to a finding

Explain what each type parameter controls and how a caller supplies or infers it.

This check supplies no `rewrite`, `transform` or `fix`.

Reusable profiles are tracked in [#41 · Project path enrollment profiles](https://github.com/skyjaflaum/dev/issues/41).

## Implementation and evidence

**Rule types** · Atomic · Relational · Composite

Local predicates · `generic-declaration`

| Parser and rule | Native test | Snapshot | Matches | Nonmatches |
| --- | --- | --- | ---: | ---: |
| TypeScript · [`ts-refinement-170-01`](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/rules/typescript/scoped/ts-refinement-170-01.yml) | [Cases](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/tests/typescript/ts-refinement-170-01.yml) | [Ranges](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/tests/__snapshots__/ts-refinement-170-01-snapshot.yml) | 11 | 2 |
| TSX · [`ts-refinement-170-01-tsx`](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/rules/tsx/scoped/ts-refinement-170-01-tsx.yml) | [Cases](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/tests/tsx/ts-refinement-170-01-tsx.yml) | [Ranges](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/tests/__snapshots__/ts-refinement-170-01-tsx-snapshot.yml) | 11 | 2 |

Integration tests · [Partial](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/integration/partial.test.mjs)

Counts refer to snippets, which can contain several matches. The [verification record](../index.md#verification) separates local tests from the historical batch results.
