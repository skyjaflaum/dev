# Review truthiness filters used for narrowing

[Rule catalog](../index.md) · [TS-387.02](../../typescript/partial.md#ts-387-02) · [Review data](../review-results.json)

`ts-refinement-387-02` · **Partial AST-Grep** · Advisory lint · TypeScript / TSX

Find a direct call to `filter(Boolean)`.

## Review result

**Independent verdict** · Approved with limitations · [Review method](../index.md#independent-review)

- **09-A · Approved with limitations**. The direct call pattern accurately locates the exact dot-member shape and sole bare Boolean callback. Whether this call drops the wrong values depends on symbol resolution, value types and caller intent.
  `ts-refinement-387-02` (9 fresh probes), `ts-refinement-387-02-tsx` (9 fresh probes).
- **09-B · Approved with limitations**. Both parsers identify the direct dot-member filter call with one bare Boolean argument and report the entire call. Comments and a trailing comma are supported. Matching neither resolves the receiver or callback nor infers whether the filter is intended to remove only nullish elements.
  `ts-refinement-387-02` (10 fresh probes), `ts-refinement-387-02-tsx` (10 fresh probes).

**Independent findings**

- One receiver metavariable with no constraints accepts compound receivers. The standalone matched call excludes an outer chained map and includes the full callback argument, comments and trailing comma where present.
- The unconditional guard companion targets a function declaration. Both rules reported independent ranges in a shared fixture.
- A receiver can include an earlier optional chain and still match the ordinary filter call. Activation remains a hint. This is a single structural pattern with no shared helper or repeated captures.
- The type guard advisory in the same file takes a disjoint function span. Suitable as opt-in lint or inventory search. Automatic callback substitution can change runtime semantics and types.

**Catalog verdict** · Approved with limitations · [Review method](../index.md#review-method)

An explicit predicate can express a narrower exclusion such as removing only nulls.

Related design guidance · [TS-387](../../typescript/partial.md#ts-387)

**Where judgment is needed**

The caller might intentionally remove every falsy value. A custom filter or shadowed Boolean can also differ.

## Running the check

`npm run ast-grep:partial` enables this check at `hint` for that run. The YAML defaults to `off`.

> If this filter is for nullish values only, use an explicit null or undefined check that narrows the elements.

The [authored-source filters](../index.md#file-scope) apply under `workers/` and `packages/`.

## Examples

### Matches

````ts
items.filter(Boolean)
````

### Alternative

````ts
items.filter(item => item != null)
````

### Outside this check

````ts
items.filter(item => item !== null)
````

## Responding to a finding

For an absence filter, compare against null and undefined and test zero, false and empty strings.

This check supplies no `rewrite`, `transform` or `fix`.

## Implementation and evidence

**Rule types** · Atomic

| Parser and rule | Native test | Snapshot | Matches | Nonmatches |
| --- | --- | --- | ---: | ---: |
| TypeScript · [`ts-refinement-387-02`](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/rules/typescript/lint/ts-refinement-387-02.yml) | [Cases](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/tests/typescript/ts-refinement-387-02.yml) | [Ranges](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/tests/__snapshots__/ts-refinement-387-02-snapshot.yml) | 1 | 1 |
| TSX · [`ts-refinement-387-02-tsx`](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/rules/tsx/lint/ts-refinement-387-02-tsx.yml) | [Cases](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/tests/tsx/ts-refinement-387-02-tsx.yml) | [Ranges](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/tests/__snapshots__/ts-refinement-387-02-tsx-snapshot.yml) | 1 | 1 |

Integration tests · [Partial](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/integration/partial.test.mjs)

Counts refer to snippets, which can contain several matches. The [verification record](../index.md#verification) separates local tests from the historical batch results.
