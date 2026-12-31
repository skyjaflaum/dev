# Review adjacent primitive overloads

[Rule catalog](../index.md) · [TS-393.01](../../typescript/partial.md#ts-393-01) · [Review data](../review-results.json)

`ts-refinement-393-01` · **Partial AST-Grep** · Advisory lint · TypeScript / TSX

Review adjacent overloads with one written parameter each, one `string` and one `number`, and a shared written return type. An explicit `this` receiver falls outside the shape.

## Limitation review

**Latest verdict** · Approved with limitations · 27 December 2026

| Limitation | Disposition | Follow-up |
| --- | --- | --- |
| Only immediately adjacent compatible nongeneric standalone string/number signatures with one required runtime argument and equal written return. Comments, exports, optional or receiver-only signatures are excluded. | Document | Clarify the current lead to specify one written required identifier parameter per signature, direct string or number, and exclude an explicit receiver. Keep comments separate from TS-183’s broader adjacency. |
| Equal written returns do not establish equivalent overload resolution, ordering, generic inference or effect of further overloads. | Type-aware tooling | Compile the full original and revised overload set against individual and union-valued calls, final-overload tuple consumers and overload ordering or correlation controls. |

The structured review records fixtures, diagnostic ranges and the decisions from both review passes. [Review evidence](../review-results.json)

## Repair verification

**Repair review verdict** · Approved with limitations

Both parsers reported the second compatible one-argument signature. An erased this receiver, optional argument and unequal return annotations stayed quiet. Overload resolution still requires TypeScript verification.

4 original reproducer checks passed. 8 fresh Sol probes. [TypeScript cases](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/tests/typescript/ts-refinement-393-01.yml) · [Tsx cases](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/tests/tsx/ts-refinement-393-01-tsx.yml) · [Integration regression](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/integration/compiler-regressions.test.mjs)

## Original independent review

**Independent verdict** · Changes required · [Review method](../index.md#independent-review)

- **10-A · Changes required**. Both parsers report a pair whose only apparent parameter is the erased TypeScript this pseudo-parameter. These overloads have zero runtime arguments, so the recommendation to combine an argument as a union is outside the advertised unary contract.
  `ts-refinement-393-01` (11 fresh probes), `ts-refinement-393-01-tsx` (11 fresh probes).
- **10-B · Approved with limitations**. The ordered pattern captures constrain name and return annotation equality, with the two primitive directions covered. Both parsers emitted the later standalone signature. Actual Tree-sitter adjacency matters. An intervening comment suppressed the hint while the broader inventory can scan across comments. Review the full overload set before any consolidation.
  `ts-refinement-393-01` (8 fresh probes), `ts-refinement-393-01-tsx` (8 fresh probes).

**Adjudication · ADJ-06**. Both parsers report the second overload in a pair whose sole written parameter is TypeScript’s erased this. The compiler emits an implementation with zero formal arguments, so the pair falls outside the one-argument contract.

**Independent findings**

- The grammar’s required_parameter node has a this pattern. The generic parameter metavariable accepts it on both sides. The actual diagnostic includes the later signature’s semicolon when written.
- The immediate-sibling search excludes a comment-separated pair in both parsers. A pair with a written this plus a value parameter is outside the current single-written-parameter shape.
- Written return equality and matching primitive inputs do not establish whether consolidation preserves other overloads or caller inference.

**Catalog verdict** · Approved with limitations · [Review method](../index.md#review-method)

The advisory highlights the second signature. The broader TS-183.01 inventory can highlight the first in a separate run.

Related design guidance · [TS-393](../../typescript/partial.md#ts-393)

**What changed**

The integration test now verifies the separate signature ranges for the advisory and the broader inventory.

**Where judgment is needed**

Equal return syntax does not prove equivalent overload resolution across all consumers.

## Running the check

`npm run ast-grep:partial` enables this check at `hint` for that run. The YAML defaults to `off`.

> Check whether this adjacent overload pair can share a union parameter.

The [authored-source filters](../index.md#file-scope) apply under `workers/` and `packages/`.

## Examples

### Matches

````ts
function yes1(v: string): number; function yes1(d: number): number
````

The primary snapshot highlights `function yes1(d: number): number`.

### Compiler comparison

The overload and union-signature versions use the same calls and tuple consumer:

```ts
function select(v: string): number;
function select(v: number): number;
function select(v: string | number): number { return typeof v === "number" ? v : v.length; }
select('a');
select(1);
select(Math.random() < 0.5 ? 'a' : 1); // TS2769
const tuple: Parameters<typeof select> = ['a']; // TS2322
```

```ts
function select(v: string | number): number { return typeof v === "number" ? v : v.length; }
select('a');
select(1);
select(Math.random() < 0.5 ? 'a' : 1); // clean
const tuple: Parameters<typeof select> = ['a']; // clean
```

The exact compiler fixture is linked below. These examples show that equal written returns and successful primitive calls do not establish equivalent union-call behavior.

## Compiler evidence

The paired compiler fixture records TS2769 and TS2322 against overloads and clean results against the union signature: [adjacent primitive overloads](../references/compiler-and-types.md#adjacent-primitive-overloads-ts-39301).

## Responding to a finding

Try a union parameter and test calls with either primitive and a union-valued argument.

This check supplies no `rewrite`, `transform` or `fix`.

## Implementation and evidence

**Rule types** · Atomic · Relational · Composite

| Parser and rule | Native test | Snapshot | Matches | Nonmatches |
| --- | --- | --- | ---: | ---: |
| TypeScript · [`ts-refinement-393-01`](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/rules/typescript/lint/ts-refinement-393-01.yml) | [Cases](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/tests/typescript/ts-refinement-393-01.yml) | [Ranges](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/tests/__snapshots__/ts-refinement-393-01-snapshot.yml) | 3 | 2 |
| TSX · [`ts-refinement-393-01-tsx`](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/rules/tsx/lint/ts-refinement-393-01-tsx.yml) | [Cases](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/tests/tsx/ts-refinement-393-01-tsx.yml) | [Ranges](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/tests/__snapshots__/ts-refinement-393-01-tsx-snapshot.yml) | 3 | 2 |

Integration tests · [Partial](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/integration/partial.test.mjs)

Counts refer to snippets, which can contain several matches. The [verification record](../index.md#verification) separates local tests from the historical batch results.
