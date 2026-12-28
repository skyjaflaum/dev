# Assertions on event targets

[Rule catalog](../index.md) · [TS-353.01](../../typescript/partial.md#ts-353-01) · [Review data](../review-results.json)

`ts-refinement-353-01` · **Partial AST-Grep** · Project-specific checks · TypeScript / TSX

Review assertions to an allowlisted DOM type when the direct operand is a `.target` access, including transparent grouping and TypeScript angle assertions. A call may supply the receiver of `.target`.

## Limitation review

**Latest verdict** · Approved with limitations · 27 December 2026

| Limitation | Disposition | Follow-up |
| --- | --- | --- |
| The assertion must apply to `.target` itself. The receiver of `.target` may be a call. | Document · wording corrected | The page now distinguishes `make().target` from an assertion directly on a call result. Keep both cases as paired controls. |
| Bubbling and retargeting mean actual event target can differ from listener element. | SKILL | In the SKILL, dispatch a bubbling event from a nested button and from an inner element in an open shadow root with a composed event. Record target, currentTarget and composedPath at the listener. Guard the actual target with instanceof or an intentional closest selection and test a non-element or null path. |

The structured review records fixtures, diagnostic ranges and the decisions from both review passes. [Review evidence](../review-results.json)

## Repair verification

**Repair review verdict** · Approved with limitations

Direct target assertions accept redundant operand grouping and preserve exact assertion ranges. Computed access, call results, and element unions are outside the current shape.

13 original reproducer checks passed. 10 fresh Sol probes. [TypeScript cases](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/tests/typescript/ts-refinement-353-01.yml) · [Tsx cases](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/tests/tsx/ts-refinement-353-01-tsx.yml)

## Original independent review

**Independent verdict** · Changes required · [Review method](../index.md#independent-review)

- **13-A · Approved with limitations**. Both parsers found a direct chained receiver .target assertion to HTMLInputElement and excluded currentTarget and a qualified mock type. TypeScript found the angle-style div assertion and TSX found the div assertion inside a JSX prop. The narrow pattern can flag assertions already protected by an outer guard, and it deliberately leaves other access and operand spellings outside the match.
  `ts-refinement-353-01` (8 fresh probes), `ts-refinement-353-01-tsx` (8 fresh probes).
- **13-B · Changes required**. The intended bare target and both parser-appropriate assertion spellings work, but the matcher drops a direct .target operand solely because it is parenthesized. This affects both supported parsers.
  `ts-refinement-353-01` (8 fresh probes), `ts-refinement-353-01-tsx` (8 fresh probes).

**Adjudication · ADJ-08**. The direct .target operand still denotes the same member access with transparent grouping. Both parsers miss the grouped as form and TypeScript also misses the grouped angle form. The design limits support to selected property and type spellings, but gives no separate exclusion for grouping the direct operand.

**Independent findings**

- In both parsers the bare property wins. One or two parenthesized_expression nodes around the whole operand block the fixed pattern. Parentheses around the receiver alone or around the entire assertion preserve the match. The diagnostic spans just the assertion.
- An expression containing target only as a descendant of a nested call remains outside the intended scope. Bracket access, currentTarget and DOM types outside HTMLButtonElement, HTMLInputElement and HTMLDivElement also stay outside this lexical check.
- A prior instanceof guard does not suppress an assertion report. The rule does not resolve the receiver or asserted type symbol. A guarded assertion may be redundant or have another purpose and warrants review.

**Catalog verdict** · Approved with limitations · [Review method](../index.md#review-method)

The match is limited to selected DOM subtype names. A broader target assertion has different syntax.

Related design guidance · [TS-353](../../typescript/partial.md#ts-353)

**Where judgment is needed**

Event bubbling and retargeting can make the actual target differ from the listener element.

## Running the check

The YAML defaults to `off`. Run `npm run ast-grep:partial:scoped` after enrollment or preview the example at `info`. See the [Partial policy guide](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/README.md#partial-checks).

> Use an element guard or known listener element before subtype-specific APIs.

The example targets `packages/example-browser/src/events.{ts,tsx,mts,cts}`.

To preview this policy in the configured paths, run the following from the repository root.

````sh
./node_modules/.bin/ast-grep scan --filter '^(ts-refinement-353-01|ts-refinement-353-01-tsx)$' --info=ts-refinement-353-01 --info=ts-refinement-353-01-tsx
````

## Verified direct operand boundary

A call can be the receiver of `.target`: `make().target as HTMLButtonElement` is a positive in both parser fixtures. The call result itself (`make() as HTMLButtonElement`), a wrapper (`wrap(event.target) as HTMLButtonElement`), and computed access (`event["target"] as HTMLButtonElement`) are quiet controls. The finding still does not establish that the receiver is an event or that the runtime target is a button.

## Examples

### Matches

````ts
const button = event.target as HTMLButtonElement
````

The primary snapshot highlights `event.target as HTMLButtonElement`.

### Alternative

````ts
if (event.target instanceof HTMLButtonElement) event.target.focus()
````

### Outside this check

````ts
const button = event.target as EventTarget
````

## Responding to a finding

Check the runtime subtype before accessing element-specific fields. Use the listener element when its identity is the contract.

This check supplies no `rewrite`, `transform` or `fix`.

Reusable profiles are tracked in [#41 · Project path enrollment profiles](https://github.com/skyjaflaum/dev/issues/41).

## Implementation and evidence

**Rule types** · Atomic · Composite

Local predicates · `supported-type` · `target-operand`

| Parser and rule | Native test | Snapshot | Matches | Nonmatches |
| --- | --- | --- | ---: | ---: |
| TypeScript · [`ts-refinement-353-01`](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/rules/typescript/scoped/ts-refinement-353-01.yml) | [Cases](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/tests/typescript/ts-refinement-353-01.yml) | [Ranges](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/tests/__snapshots__/ts-refinement-353-01-snapshot.yml) | 6 | 6 |
| TSX · [`ts-refinement-353-01-tsx`](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/rules/tsx/scoped/ts-refinement-353-01-tsx.yml) | [Cases](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/tests/tsx/ts-refinement-353-01-tsx.yml) | [Ranges](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/tests/__snapshots__/ts-refinement-353-01-tsx-snapshot.yml) | 5 | 6 |

Integration tests · [Partial](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/integration/partial.test.mjs)

Counts refer to snippets, which can contain several matches. The [verification record](../index.md#verification) separates local tests from the historical batch results.
