# Label inline rest tuple elements

[Rule catalog](../index.md) · [TS-236.02](../../typescript/strong.md#ts-236-02) · [Review data](../review-results.json)

`ts-refinement-236-02` · **Strong AST-Grep** · Advisory lint · TypeScript / TSX

Report unnamed elements of an inline tuple directly annotating a formal rest parameter, including optional and spread elements. The general explicit-type warning owns a bare `any` element.

## Review result

**Independent verdict** · Approved with limitations · [Review method](../index.md#independent-review)

- **02-A · Approved with limitations**. The variant rules bound traversal to a direct element of a tuple immediately inside the type annotation of a required formal parameter with a rest pattern. Optional and rest element wrappers receive their whole node range. A labeled nested tuple and a union of inline rest tuples remain out of scope. The deliberate bare-any ownership exception makes the published unconditional description incomplete.
  `ts-refinement-236-02` (5 fresh probes), `ts-refinement-236-02-tsx` (6 fresh probes).
- **02-B · Approved with limitations**. Immediate tuple, annotation and required rest-parameter relations localize matches to direct elements. The parser variants report complete optional and spread elements and accept structural import-type nodes. Named and nested elements are excluded. The explicit-any utility gives bare any to the general warning.
  `ts-refinement-236-02` (7 fresh probes), `ts-refinement-236-02-tsx` (7 fresh probes).

**Independent findings**

- Documentation only. The statement that this finds unnamed direct elements omits the explicit-any exception implemented and covered by tests.
- The element-kind whitelist excludes comments and named required or optional parameter nodes. It covers optional and spread wrappers separately and keeps hints on a wrapper such as readonly any[], whose nested any warning has its own range.
- The default hint fits a project that has adopted labels. The same matcher can support inventory before adoption.
- Documentation discrepancy: published detection omits the intended ownership exception for bare any.
- A bare Number tuple element receives both a label hint and a wrapper warning at the same range. The two actions are distinct.

**Catalog verdict** · Approved · [Review method](../index.md#review-method)

Labeled elements and tuple aliases are outside this check. A nested tuple is one outer element, so it does not produce separate hints for its children.

Related design guidance · [TS-236](../../typescript/partial.md#ts-236)

**What changed**

The hint now yields a bare `any` element to TS-158.01. A wrapper such as `Promise<any>` still receives a label hint and its inner token receives a separate warning.

**Where judgment is needed**

Parameter names must come from the API contract. The matcher cannot supply meaningful labels.

## Running the check

`npm run ast-grep:lint` runs this advisory at `hint`. Findings do not block a pull request.

> Label this tuple element with the argument name callers should see.

The [authored-source filters](../index.md#file-scope) apply under `workers/` and `packages/`.

## Examples

### Matches

````ts
function f(...args: [string, number]) {}
````

The primary snapshot highlights `string`.

### Alternative

````ts
function f(...args: [name: string, count: number]) {}
````

### Outside this check

````ts
function f(p: [string, number]) {}
````

## Responding to a finding

Label each position with the role callers need to understand. Keep optional and rest markers on the intended elements.

This check supplies no `rewrite`, `transform` or `fix`.

## Implementation and evidence

**Rule types** · Atomic · Relational · Composite · Utility

Shared predicates · [`explicit-any`](../utilities.md#explicit-any)

| Parser and rule | Native test | Snapshot | Matches | Nonmatches |
| --- | --- | --- | ---: | ---: |
| TypeScript · [`ts-refinement-236-02`](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/rules/typescript/lint/ts-refinement-236-02.yml) | [Cases](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/tests/typescript/ts-refinement-236-02.yml) | [Ranges](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/tests/__snapshots__/ts-refinement-236-02-snapshot.yml) | 7 | 8 |
| TSX · [`ts-refinement-236-02-tsx`](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/rules/tsx/lint/ts-refinement-236-02-tsx.yml) | [Cases](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/tests/tsx/ts-refinement-236-02-tsx.yml) | [Ranges](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/tests/__snapshots__/ts-refinement-236-02-tsx-snapshot.yml) | 7 | 8 |

Integration tests · [Scans](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/integration/scans.test.mjs) · [Diagnostic ownership](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/integration/diagnostic-ownership.test.mjs)

Counts refer to snippets, which can contain several matches. The [verification record](../index.md#verification) separates local tests from the historical batch results.
