# Boxed primitive constructors

[Rule catalog](../index.md) · [TS-294](../../typescript/partial.md#ts-294) · [Review data](../review-results.json)

`ts-refinement-294` · **Partial AST-Grep** · Advisory lint · TypeScript / TSX

Identify direct construction of `Boolean`, `Number` or `String` objects.

## Review result

**Independent verdict** · Approved with limitations · [Review method](../index.md#independent-review)

- **09-A · Approved with limitations**. The immediate constructor field correctly selects literal bare String, Number and Boolean constructor spellings and preserves conversion calls and unrelated factories. The parser cannot establish which constructor these names resolve to.
  `ts-refinement-294` (6 fresh probes), `ts-refinement-294-tsx` (6 fresh probes).
- **09-B · Approved with limitations**. The new_expression matcher checks the immediate constructor field for a bare String, Number or Boolean identifier and reports the whole construction, including a parenthesis-free new. The warning is lexically valid and requires review because binding identity is unavailable.
  `ts-refinement-294` (6 fresh probes), `ts-refinement-294-tsx` (6 fresh probes).

**Independent findings**

- The rule has no captures or shared utilities. A direct new_expression range includes the new keyword and any arguments. A no-parentheses construction still matched.
- The companion activated-default type check flags the type-reference Number as its own range. The opt-in runtime check owns new Number(42), so the two diagnostics do not duplicate each other.
- Runtime construction is distinct from the companion wrapper-type check. In a declaration with both constructs, the spans are disjoint. Primitive conversions and Symbol and BigInt factories remain untouched.
- The parser variants have the same direct field predicate and do not depend on utilities or correlated captures. Suitable for opt-in advisory lint and lexical searches. Keep automatic changes disabled.

**Catalog verdict** · Approved with limitations · [Review method](../index.md#review-method)

The constructor call and a wrapper type reference are separate checks. Calling a conversion function without `new` is outside this advisory.

**Where judgment is needed**

A local constructor can shadow a built-in. Replacing an object can change identity and truthiness.

## Running the check

`npm run ast-grep:partial` enables this check at `warning` for that run. The YAML defaults to `off`.

> Use a primitive value here unless the code explicitly needs a boxed object.

The [authored-source filters](../index.md#file-scope) apply under `workers/` and `packages/`.

## Examples

### Matches

````ts
const x = new Boolean(flag)
````

The primary snapshot highlights `new Boolean(flag)`.

### Alternative

````ts
const x = Boolean(flag)
````

### Outside this check

````ts
const x = Boolean(flag); const y = Number(raw); const z = new Date()
````

## Responding to a finding

Use primitive conversion when a primitive is required. Test falsy inputs such as zero and false.

This check supplies no `rewrite`, `transform` or `fix`.

## Implementation and evidence

**Rule types** · Atomic · Relational · Composite

| Parser and rule | Native test | Snapshot | Matches | Nonmatches |
| --- | --- | --- | ---: | ---: |
| TypeScript · [`ts-refinement-294`](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/rules/typescript/lint/ts-refinement-294.yml) | [Cases](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/tests/typescript/ts-refinement-294.yml) | [Ranges](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/tests/__snapshots__/ts-refinement-294-snapshot.yml) | 3 | 1 |
| TSX · [`ts-refinement-294-tsx`](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/rules/tsx/lint/ts-refinement-294-tsx.yml) | [Cases](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/tests/tsx/ts-refinement-294-tsx.yml) | [Ranges](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/tests/__snapshots__/ts-refinement-294-tsx-snapshot.yml) | 3 | 1 |

Integration tests · [Partial](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/integration/partial.test.mjs)

Counts refer to snippets, which can contain several matches. The [verification record](../index.md#verification) separates local tests from the historical batch results.
