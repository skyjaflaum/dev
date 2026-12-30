# Explicit any on a JSON body boundary

[Rule catalog](../index.md) · [TS-147.02](../../typescript/partial.md#ts-147-02) · [Review data](../review-results.json)

`ts-refinement-147-02` · **Partial AST-Grep** · Project-specific checks · TypeScript / TSX

Report each non-exported const declarator with a bare any annotation and a direct awaited zero-argument .json() call in an enrolled request adapter. Confirm the receiver is the request API.

## Limitation review

**Latest verdict** · Approved with limitations · 27 December 2026

| Limitation | Disposition | Follow-up |
| --- | --- | --- |
| Only non-exported const declarators with bare any and direct awaited zero-argument json are in scope. Grouped or optional calls, let and other types are excluded. | Document | Use distinct binding names in examples with bare any, let, an optional call, a grouped call and a directly exported declaration. Clarify that a later export list leaves the declaration's syntactic shape intact. |
| Any written receiver qualifies without confirming Request identity. A shadow or mock can match and any-to-unknown alone is not validation. | Type-aware tooling | Resolve the receiver and method declaration in the owning project, then add a decoder test with a valid body and a body rejected before any trusted use. |

The structured review records fixtures, diagnostic ranges and the decisions from both review passes. [Review evidence](../review-results.json)

## Repair verification

**Repair review verdict** · Approved with limitations

Each independently qualified non-exported const declarator is reported by exact range for a directly awaited zero-argument json call on any receiver. Optional and grouped calls, other types, let and exported declarations remain excluded.

10 original reproducer checks passed. 10 fresh Sol probes. [TypeScript cases](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/tests/typescript/ts-refinement-147-02.yml) · [Tsx cases](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/tests/tsx/ts-refinement-147-02-tsx.yml)

## Original independent review

**Independent verdict** · Changes required · [Review method](../index.md#independent-review)

- **11-A · Changes required**. Both grammars match a direct request.json binding as advertised, but a target in a later const declarator is silently missed. When the first declarator matches, the reported range can cover unrelated siblings and multiple matching declarators collapse to one declaration-wide result.
  `ts-refinement-147-02` (12 fresh probes), `ts-refinement-147-02-tsx` (12 fresh probes).
- **11-B · Changes required**. The matches are on lexical_declaration, which misses a qualifying binding after another declarator and spans the whole statement when the qualifying binding comes first. Grouping the direct call also suppresses detection. Both placements and grouping were reproduced in both grammars. A request receiver with another name is missed, narrower than the original receiver-metavariable design but consistent with the published literal request example.
  `ts-refinement-147-02` (17 fresh probes), `ts-refinement-147-02-tsx` (17 fresh probes).

**Adjudication · ADJ-07**. Both parsers report the entire const statement when its first binding qualifies, miss qualifying later bindings, and collapse two qualifying bindings into one diagnostic. A real Request parameter with a different name is also missed, although the original design specified a receiver metavariable.

**Independent findings**

- A grouped initializer stays quiet under the direct call pattern. The design already identifies wrapped forms as a limitation.
- The exact receiver spelling `request` is consistent with the current examples and narrower than the original design. A different kind of object spelled `request` still matches, consistent with the design’s stated need to verify the request API.
- The configured matcher also reports an exported top-level const. Catalog wording should describe the current statement scope without assuming a function-local or unexported binding restriction.

**Catalog verdict** · Approved with limitations · [Review method](../index.md#review-method)

An immediate validation call later in the body does not change the declared annotation.

Related design guidance · [TS-147](../../typescript/partial.md#ts-147)

**Where judgment is needed**

The receiver may be shadowed. Changing only the annotation does not validate the payload.

## Running the check

The YAML defaults to `off`. Run `npm run ast-grep:partial:scoped` after enrollment or preview the example at `hint`. See the [Partial policy guide](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/README.md#partial-checks).

> Use unknown at the JSON boundary and validate it.

The example targets `workers/example--api/src/request-adapter.{ts,tsx,mts,cts}`.

To preview this policy in the configured paths, run the following from the repository root.

````sh
./node_modules/.bin/ast-grep scan --filter '^(ts-refinement-147-02|ts-refinement-147-02-tsx)$' --hint=ts-refinement-147-02 --hint=ts-refinement-147-02-tsx
````

### Boundary examples and range

The enrolled TypeScript and TSX scans report the declarator `payload: any = await request.json()` from zero-based byte 6 through 41. The later export list leaves the direct declaration shape eligible.

````ts
const payload: any = await request.json(); export { payload }
````

````ts
export const directBody: any = await request.json();
let mutableBody: any = await request.json();
const groupedBody: any = await (request.json());
const optionalBody: any = await request.json?.();
const checkedBody: unknown = await request.json();
````

The second block and an unenrolled copy stay quiet. [Configured boundary tests](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/integration/milestone-boundaries.test.mjs).

Receiver-resolution evidence uses the synthetic `strict`, `noEmit` fixture with `lib: [ES2022, DOM]` and TypeScript 5.9.3. The checker resolves `Request.json` to the DOM library and `Mock.json` to the fixture declaration. Both the native request and mock feed their JSON result into the decoder. A string ID returns a trusted value and a numeric ID throws a `TypeError`. See [Compiler fixtures](https://github.com/skyjaflaum/dev/blob/main/.github/config/type-refinement/tests/milestone-boundaries.test.mjs). This is fixture evidence, not an enrolled Worker result.

## Examples

### Matches

````ts
const body: any = await request.json()
````

### Alternative

````ts
const body: unknown = await request.json()
````

### Outside this check

````ts
const body: any = await (request.json())
````

## Responding to a finding

Use `unknown` for the decoded value, validate it and compile every downstream use.

No automatic edit is available. The design considered `rewrite`, `fix` under additional safeguards. See [#40 · Automatic source changes](https://github.com/skyjaflaum/dev/issues/40).

Reusable profiles are tracked in [#41 · Project path enrollment profiles](https://github.com/skyjaflaum/dev/issues/41).

## Implementation and evidence

**Rule types** · Atomic

Shared predicates · [`explicit-any`](../utilities.md#explicit-any)

| Parser and rule | Native test | Snapshot | Matches | Nonmatches |
| --- | --- | --- | ---: | ---: |
| TypeScript · [`ts-refinement-147-02`](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/rules/typescript/scoped/ts-refinement-147-02.yml) | [Cases](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/tests/typescript/ts-refinement-147-02.yml) | [Ranges](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/tests/__snapshots__/ts-refinement-147-02-snapshot.yml) | 8 | 14 |
| TSX · [`ts-refinement-147-02-tsx`](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/rules/tsx/scoped/ts-refinement-147-02-tsx.yml) | [Cases](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/tests/tsx/ts-refinement-147-02-tsx.yml) | [Ranges](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/tests/__snapshots__/ts-refinement-147-02-tsx-snapshot.yml) | 8 | 14 |

Integration tests · [Partial](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/integration/partial.test.mjs)

Counts refer to snippets, which can contain several matches. The [verification record](../index.md#verification) separates local tests from the historical batch results.
