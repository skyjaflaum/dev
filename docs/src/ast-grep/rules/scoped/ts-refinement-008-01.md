# Assertions on raw JSON results

[Rule catalog](../index.md) · [TS-008.01](../../typescript/partial.md#ts-008-01) · [TS-346.01](../../typescript/partial.md#ts-346-01) · [TS-385.01](../../typescript/partial.md#ts-385-01) · [Review data](../review-results.json)

`ts-refinement-008-01` · **Partial AST-Grep** · Project-specific checks · TypeScript / TSX

Review assertions on decoded JSON. For fetch ingress, use the first runtime parameter on a directly exported fetch function or the fetch method of a directly default-exported object. Keep the named adapters and module-wide JSON.parse branch.

## Limitation review

**Latest verdict** · Approved with limitations · 27 December 2026

| Limitation | Disposition | Follow-up |
| --- | --- | --- |
| JSON.parse coverage is module-wide within enrolled files. Fetch request.json is limited to the first runtime parameter of supported exported fetch entrypoints. Top-level decode/decodeRequest/parseRequest adapters accept an identifier named request at any parameter position. | Document | Give an enrolled example for each branch. Explain that supported exported fetch forms use the first runtime parameter, named top-level decode/decodeRequest/parseRequest adapters accept a required identifier named request at any position, and direct JSON.parse is checked throughout an enrolled module. |
| Written receiver name is not semantic identity. Mocks or shadowing can match. | Type-aware tooling | Use the owning project's checker to inspect the receiver type and resolved json declaration. Include native Request and a same-named local receiver in the proof. |
| Intermediate bindings and promise-before-await assertions can hide unsafe casts. Schema validation and unknown assertion are outside direct shape. | SKILL | Trace the decoded value from await through aliases to the first trusted use. Run the actual decoder with both valid data and data missing a required property, and verify narrowing or rejection before that use. |

The structured review records fixtures, diagnostic ranges and the decisions from both review passes. [Review evidence](../review-results.json)

## Observed ingress scope matrix

The following behavior was checked with the configured TypeScript and TSX rules, using the fixture's enrolled source path. An empty enrollment reports nothing.

| Enrolled source | Result |
| --- | --- |
| `export default { async fetch(request: Request) { return (await request.json()) as Job } }` | Reports the asserted decoded value on the supported default-export fetch method. |
| `export async function decodeRequest(input: string, request: Request) { return (await request.json()) as Job }` | Reports the required `request` identifier even in a later parameter position. |
| `function parsePayload(text: string) { return JSON.parse(text) as Job }` | Reports direct `JSON.parse` assertions anywhere in the enrolled module. |
| `request?: Request` adapter parameter | Quiet: optional adapter parameter is excluded. |
| `JSON.parse(text)` without an assertion | Quiet. |
| Identical copies outside the enrolled files | Quiet. |

These are enrollment and syntax boundaries, not receiver identity proofs. The rule does not establish that a same-named receiver is the platform `Request`; use the [compiler recipe](https://github.com/skyjaflaum/dev/blob/main/.agents/skills/typescript-worker-refinement/references/ingress-and-inference.md#resolve-requestjson-receivers). For indirect assertions, trace aliases and validate malformed input as described in the [data-flow recipe](https://github.com/skyjaflaum/dev/blob/main/.agents/skills/typescript-worker-refinement/references/ingress-and-inference.md#trace-decoded-values-through-aliases).

## Repair verification

**Repair review verdict** · Approved with limitations

Checks module-wide literal JSON.parse and direct request receivers in the supported entrypoints and adapters. Receiver identity is written-name based and can require human confirmation.

12 original reproducer checks passed. 20 fresh Sol probes. [TypeScript cases](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/tests/typescript/ts-refinement-008-01.yml) · [Tsx cases](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/tests/tsx/ts-refinement-008-01-tsx.yml)

## Compiler evidence: receiver identity

A synthetic, isolated `noEmit` fixture compiled with TypeScript 5.9.3 (`strict`, `lib: [ES2022, DOM]`, `types: []`). The checker reported `Request` for the platform receiver and resolved the mock's `json` declaration to the fixture source. This confirms the same spelling can have distinct receiver declarations; it is not evidence about an enrolled Worker deployment. [Compiler fixture](https://github.com/skyjaflaum/dev/blob/main/.github/config/type-refinement/tests/compiler.test.mjs).

## Original independent review

**Independent verdict** · Changes required · [Review method](../index.md#independent-review)

- **10-A · Changes required**. A recognized direct export with a leading TypeScript this parameter is missed in both parsers. The matcher counts this as the first required parameter before requiring an identifier and comparing the receiver. The compiler erases this, leaving the missed identifier as the first actual Worker request parameter.
  `ts-refinement-008-01` (11 fresh probes), `ts-refinement-008-01-tsx` (8 fresh probes).
- **10-B · Changes required**. Both grammars missed default fetch methods with the erased TypeScript this parameter and quoted fetch methods, and matched an unexported unrelated class method where there was no Worker ingress. The scoped raw JSON.parse branch also reports module-local parse assertions outside a handler or decoder, which is broader than the published prose suggests.
  `ts-refinement-008-01` (12 fresh probes), `ts-refinement-008-01-tsx` (12 fresh probes).

**Adjudication · ADJ-06**. Both parsers miss compiler-valid entrypoints that place the erased this before the first request argument and default-exported object methods that spell the same fetch key as a quoted string. The rule also uses a method-name heuristic and independently applies direct JSON.parse assertions across the enrolled module.

**Independent findings**

- Leading this occupies the first AST required_parameter position. The following identifier Request argument is never checked even though this disappears from emitted code. This affects both a default-exported method and a directly exported fetch declaration.
- A quoted fetch name produces a string node containing quote delimiters, so the method-name regex rejects a statically equivalent entrypoint key.
- The method predicate has no entrypoint-owner check. An unexported class method named fetch reported. This shows the documented method recognition is a name-and-parameter heuristic, and ownership narrowing requires a policy decision on supported entrypoint shapes.
- The JSON.parse branch has no callable boundary constraint and the native suite expects top-level matches. Report its scope as module-wide. The request.json branch uses the nearest supported callable and textual receiver equality.
- An assertion over the Promise before a grouped await stayed quiet. That fixture targets the unevaluated Promise and lies outside the direct decoded-result contract. TypeScript-only angle assertion over the awaited result matched.

**Catalog verdict** · Approved with limitations · [Review method](../index.md#review-method)

The same syntax covers three validation assessments. A parse followed by schema validation or an assertion to `unknown` remains outside this check.

Related design guidance · [TS-008](../../typescript/partial.md#ts-008) · [TS-346](../../typescript/partial.md#ts-346) · [TS-385](../../typescript/partial.md#ts-385)

**What changed**

F02. Grouping the call or the awaited expression preserves the check. The receiver must still match the first fetch parameter or the configured decoder parameter in the owning callable.

**Where judgment is needed**

A mock can have the same API. An intermediate variable can hide an unsafe cast.

## Running the check

The YAML defaults to `off`. Run `npm run ast-grep:partial:scoped` after enrollment or preview the example at `warning`. See the [Partial policy guide](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/README.md#partial-checks).

> Review direct assertions on decoded request input.

The example targets `workers/example--api/src/index.{ts,tsx,mts,cts}` and `workers/example--api/src/request-adapter.{ts,tsx,mts,cts}`.

To preview this policy in the configured paths, run the following from the repository root.

````sh
./node_modules/.bin/ast-grep scan --filter '^(ts-refinement-008-01|ts-refinement-008-01-tsx)$' --warning=ts-refinement-008-01 --warning=ts-refinement-008-01-tsx
````

## Examples

### Matches

````ts
export default { async fetch(input: Request) { return (await input.json()) as Job } }
````

The primary snapshot highlights `(await input.json()) as Job`.

### Alternative

````ts
export async function fetch(request: Request) { const typed = schema.parse(await request.json()) }
````

### Outside this check

````ts
export async function fetch(request: Request) { const typed = (await request.json()) as unknown }
````

## Responding to a finding

Treat input as unknown and validate it before use. Exercise malformed JSON and invalid fields through the actual boundary.

This check supplies no `rewrite`, `transform` or `fix`.

Reusable profiles are tracked in [#41 · Project path enrollment profiles](https://github.com/skyjaflaum/dev/issues/41).

## Implementation and evidence

**Rule types** · Atomic · Relational · Composite · Utility

Shared predicates · [`callable-boundary`](../utilities.md#callable-boundary) · [`direct-export`](../utilities.md#direct-export)

Local predicates · `awaited-request` · `belongs-to-default` · `grouped-await` · `json-parse` · `request-json` · `request-owner` · `runtime-parameter` · `unknown-type`

| Parser and rule | Native test | Snapshot | Matches | Nonmatches |
| --- | --- | --- | ---: | ---: |
| TypeScript · [`ts-refinement-008-01`](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/rules/typescript/scoped/ts-refinement-008-01.yml) | [Cases](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/tests/typescript/ts-refinement-008-01.yml) | [Ranges](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/tests/__snapshots__/ts-refinement-008-01-snapshot.yml) | 19 | 19 |
| TSX · [`ts-refinement-008-01-tsx`](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/rules/tsx/scoped/ts-refinement-008-01-tsx.yml) | [Cases](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/tests/tsx/ts-refinement-008-01-tsx.yml) | [Ranges](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/tests/__snapshots__/ts-refinement-008-01-tsx-snapshot.yml) | 16 | 20 |

Integration tests · [Partial](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/integration/partial.test.mjs)

Counts refer to snippets, which can contain several matches. The [verification record](../index.md#verification) separates local tests from the historical batch results.
