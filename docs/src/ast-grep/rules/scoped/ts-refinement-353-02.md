# DOM selector result assertions

[Rule catalog](../index.md) · [TS-353.02](../../typescript/partial.md#ts-353-02) · [Review data](../review-results.json)

`ts-refinement-353-02` · **Partial AST-Grep** · Project-specific checks · TypeScript / TSX

Find assertions on direct `document.querySelector` results to selected HTML or SVG element types.

## Review result

**Independent verdict** · Approved with limitations · [Review method](../index.md#independent-review)

- **14-A · Approved with limitations**. A useful opt-in alert for hard casts on the narrow nonoptional, nongeneric one-argument document.querySelector spelling. Both parsers show the assertion as the primary range, with a TS-only angle form. Scope, severity and positive/negative examples held.
  `ts-refinement-353-02` (15 fresh probes), `ts-refinement-353-02-tsx` (15 fresh probes).
- **14-B · Approved with limitations**. The configured check reports the complete selected-type assertion on a direct, optionally grouped selector call. Immediate-child traversal confines the operand and type to this assertion. The local recursive selector utility only unwraps parenthesized expressions. Scope and severity worked in both parsers.
  `ts-refinement-353-02` (9 fresh probes), `ts-refinement-353-02-tsx` (8 fresh probes).

**Independent findings**

- The local selector-result utility uses a structural call pattern and recurses through immediate parenthesized expressions. The element-type test constrains the immediate target by kind and a compact, exact regex. TypeScript checks the immediate type_arguments of angle assertions, while TSX correctly omits the angle branch.
- The diagnostic is actionable for the narrow positive shape. The rule is off by default and scoped activation reports hint severity only.
- Rule 288-01 also reports the untyped binding at a wider range when enabled. The selector rule owns feedback about nullability and runtime subtype checks. Rule 353-01 is a separate event-target advisory and its pinned example path is events rather than forms.
- Grouped SVGPathElement and TS-only grouped angle assertion returned the precise assertion expression. HTMLFormElement, wrapped calls, optional calls and a grouped target type returned no diagnostics.
- The dedicated event-target policy fired on the event fixture only. The general binding-assertion rule reported wider declarator spans on the same selector assertions when separately enabled. The browser-scoped finding owns the runtime narrowing decision because a binding annotation alone does not supply a DOM guard.

**Catalog verdict** · Approved with limitations · [Review method](../index.md#review-method)

Parentheses around the query are supported. Generic query calls and other receivers are outside this pattern.

Related design guidance · [TS-353](../../typescript/partial.md#ts-353)

**Where judgment is needed**

An external template may guarantee the element, but the assertion itself cannot prove presence or subtype.

## Running the check

The YAML defaults to `off`. Run `npm run ast-grep:partial:scoped` after enrollment or preview the example at `hint`. See the [Partial policy guide](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/README.md#partial-checks).

> Keep selector nullability and narrow the element before subtype-specific use.

The example targets `packages/example-browser/src/forms.{ts,tsx,mts,cts}`.

To preview this policy in the configured paths, run the following from the repository root.

````sh
./node_modules/.bin/ast-grep scan --filter '^(ts-refinement-353-02|ts-refinement-353-02-tsx)$' --hint=ts-refinement-353-02 --hint=ts-refinement-353-02-tsx
````

## Examples

### Matches

````ts
const input = document.querySelector("#email") as HTMLInputElement
````

The primary snapshot highlights `document.querySelector("#email") as HTMLInputElement`.

### Alternative

````ts
const input = document.querySelector('#email'); if (input instanceof HTMLInputElement) input.focus()
````

### Outside this check

````ts
const input = other.querySelector("#email") as HTMLInputElement
````

## Responding to a finding

Keep the nullable result and use a runtime element check before reading subtype-specific properties.

This check supplies no `rewrite`, `transform` or `fix`.

Reusable profiles are tracked in [#41 · Project path enrollment profiles](https://github.com/skyjaflaum/dev/issues/41).

## Implementation and evidence

**Rule types** · Atomic · Relational · Composite · Utility

Local predicates · [`element-type`](../utilities.md#ts-refinement-353-02-element-type) · [`selector-result`](../utilities.md#ts-refinement-353-02-selector-result)

| Parser and rule | Native test | Snapshot | Matches | Nonmatches |
| --- | --- | --- | ---: | ---: |
| TypeScript · [`ts-refinement-353-02`](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/rules/typescript/scoped/ts-refinement-353-02.yml) | [Cases](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/tests/typescript/ts-refinement-353-02.yml) | [Ranges](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/tests/__snapshots__/ts-refinement-353-02-snapshot.yml) | 3 | 4 |
| TSX · [`ts-refinement-353-02-tsx`](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/rules/tsx/scoped/ts-refinement-353-02-tsx.yml) | [Cases](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/tests/tsx/ts-refinement-353-02-tsx.yml) | [Ranges](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/tests/__snapshots__/ts-refinement-353-02-tsx-snapshot.yml) | 2 | 4 |

Integration tests · [Partial](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/integration/partial.test.mjs)

Counts refer to snippets, which can contain several matches. The [verification record](../index.md#verification) separates local tests from the historical batch results.
