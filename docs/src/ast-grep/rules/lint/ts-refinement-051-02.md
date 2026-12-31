# Explicit Promise return on a plain function

[Rule catalog](../index.md) · [TS-051.02](../../typescript/strong.md#ts-051-02) · [Review data](../review-results.json)

`ts-refinement-051-02` · **Strong AST-Grep** · Advisory lint · TypeScript / TSX

Find a non-async function declaration with an explicit, unqualified `Promise<T>` result. Include anonymous functions exported directly as the default.

## Review result

**Independent verdict** · Approved with limitations · [Review method](../index.md#independent-review)

- **01-A · Approved with limitations**. The direct return_type check and function kind/leading token guards report ordinary synchronous declarations and default-export anonymous functions across both grammars. A locally shadowed Promise also reports, so the advice requires name resolution and review of observable behavior.
  `ts-refinement-051-02` (9 fresh probes), `ts-refinement-051-02-tsx` (10 fresh probes).
- **01-B · Approved with limitations**. The matcher requires a declaration beginning with function or a function expression that is the immediate value of an export statement. An immediate generic_type under return_type recognizes exactly the unqualified Promise with one written argument. Anonymous default exports, nested generic result arguments and TSX bodies passed. Shadowing and runtime contract changes materially limit use as an advisory lint.
  `ts-refinement-051-02` (9 fresh probes), `ts-refinement-051-02-tsx` (10 fresh probes).

**Independent findings**

- A scoped declaration returning a shadowed Promise is structurally in scope, even when the result is an array.
- The whole callable range begins at function and excludes export. A generic result written with explicit any retains a separate warning on the any token, while no duplicate is emitted at the whole callable range.
- A contextual generic_type pattern and neighbor relations suffice. Neither parser needs a parser-specific helper.

**Catalog verdict** · Approved with limitations · [Review method](../index.md#review-method)

An anonymous default export has a different syntax node from a named declaration. Ordinary expressions assigned to variables stay outside this convention.

Related design guidance · [TS-051](../../typescript/partial.md#ts-051)

**What changed**

The default-export branch now admits the anonymous expression only in the export value field.

**Where judgment is needed**

An async wrapper can change promise identity and turn a synchronous throw into a rejection. An alias can also obscure the result type.

## Running the check

`npm run ast-grep:lint` runs this advisory at `warning`. Findings do not block a pull request.

> Review promise identity and error timing before declaring this function async.

The [authored-source filters](../index.md#file-scope) apply under `workers/` and `packages/`.

## Examples

### Matches

````ts
export default function(): Promise<string> { return Promise.resolve('ok') }
````

The primary snapshot highlights `function(): Promise<string> { return Promise.resolve('ok') }`.

### Alternative

````ts
export default async function(): Promise<string> { return Promise.resolve('ok') }
````

### Outside this check

````ts
const f = function(): Promise<string> { return Promise.resolve('ok') }
````

## Responding to a finding

Review callers that compare promise identity or catch synchronous errors. Add `async` only where those behaviors can change safely.

This check supplies no `rewrite`, `transform` or `fix`.

## Implementation and evidence

**Rule types** · Atomic · Relational · Composite

| Parser and rule | Native test | Snapshot | Matches | Nonmatches |
| --- | --- | --- | ---: | ---: |
| TypeScript · [`ts-refinement-051-02`](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/rules/typescript/lint/ts-refinement-051-02.yml) | [Cases](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/tests/typescript/ts-refinement-051-02.yml) | [Ranges](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/tests/__snapshots__/ts-refinement-051-02-snapshot.yml) | 4 | 9 |
| TSX · [`ts-refinement-051-02-tsx`](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/rules/tsx/lint/ts-refinement-051-02-tsx.yml) | [Cases](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/tests/tsx/ts-refinement-051-02-tsx.yml) | [Ranges](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/tests/__snapshots__/ts-refinement-051-02-tsx-snapshot.yml) | 4 | 9 |

Integration tests · [Scans](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/integration/scans.test.mjs)

Counts refer to snippets, which can contain several matches. The [verification record](../index.md#verification) separates local tests from the historical batch results.
