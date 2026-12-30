# Bare Error values in result paths

[Rule catalog](../index.md) · [TS-396.02](../../typescript/partial.md#ts-396-02) · [Review data](../review-results.json)

`ts-refinement-396-02` · **Partial AST-Grep** · Project-specific checks · TypeScript / TSX

Look for direct returns of `Error(...)` or `new Error(...)` in a designated result module.

## Review result

**Independent verdict** · Approved with limitations · [Review method](../index.md#independent-review)

- **15-A · Approved with limitations**. The two configured patterns select whole return statements for direct calls and constructions in the selected result module. The ordinary call, exact range, scoped opt-in and separate throw diagnostic passed in both grammars. A shadowed Error also matched, so use the result-contract prompt as a review inventory.
  `ts-refinement-396-02` (7 fresh probes), `ts-refinement-396-02-tsx` (7 fresh probes).
- **15-B · Approved with limitations**. The scoped, off-by-default matcher selects whole direct return statements whose value is exactly a bare Error call or new Error call with an argument list. Both parser variants passed snapshots and examples and agreed on novel call, shadowing and exclusion cases. The enrolled module and the source spelling provide context for review only.
  `ts-refinement-396-02` (8 fresh probes), `ts-refinement-396-02-tsx` (8 fresh probes).

**Independent findings**

- The two return patterns are self-contained, with no utility dependency or traversal. The primary span is the whole return, including a present semicolon.
- The TS and TSX behavior agreed. TypeScript also selected enrolled .mts and .cts paths.
- The neighboring throw check matched an independent throw statement while this check reported a bare return in the same function.
- The two atomic patterns are both return-statement patterns and require no shared utility. An argument list metavariable accepts multiple arguments. The semicolon is included when present.
- A same-file Result function with a direct throw and a conditional bare Error return produced disjoint spans under 396-01 and 396-02.

**Catalog verdict** · Approved with limitations · [Review method](../index.md#review-method)

The matcher uses the file boundary and return expression. It does not require a resolved result annotation.

Related design guidance · [TS-396](../../typescript/partial.md#ts-396)

**Where judgment is needed**

Aliases, subclasses and a shadowed constructor can change the meaning.

## Running the check

The YAML defaults to `off`. Run `npm run ast-grep:partial:scoped` after enrollment or preview the example at `info`. See the [Partial policy guide](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/README.md#partial-checks).

> Review direct Error values returned in a tagged-result contract.

The example targets `workers/example--api/src/results.{ts,tsx,mts,cts}`.

To preview this policy in the configured paths, run the following from the repository root.

````sh
./node_modules/.bin/ast-grep scan --filter '^(ts-refinement-396-02|ts-refinement-396-02-tsx)$' --info=ts-refinement-396-02 --info=ts-refinement-396-02-tsx
````

## Examples

### Matches

````ts
return new Error('missing')
````

### Alternative

````ts
return { ok: false, code: 'missing' }
````

### Outside this check

````ts
return { ok: false, code: 'missing' } as const
````

## Responding to a finding

Construct the documented failure variant and ensure callers distinguish success from failure.

This check supplies no `rewrite`, `transform` or `fix`.

Reusable profiles are tracked in [#41 · Project path enrollment profiles](https://github.com/skyjaflaum/dev/issues/41).

## Implementation and evidence

**Rule types** · Atomic · Composite

| Parser and rule | Native test | Snapshot | Matches | Nonmatches |
| --- | --- | --- | ---: | ---: |
| TypeScript · [`ts-refinement-396-02`](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/rules/typescript/scoped/ts-refinement-396-02.yml) | [Cases](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/tests/typescript/ts-refinement-396-02.yml) | [Ranges](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/tests/__snapshots__/ts-refinement-396-02-snapshot.yml) | 1 | 1 |
| TSX · [`ts-refinement-396-02-tsx`](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/rules/tsx/scoped/ts-refinement-396-02-tsx.yml) | [Cases](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/tests/tsx/ts-refinement-396-02-tsx.yml) | [Ranges](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/tests/__snapshots__/ts-refinement-396-02-tsx-snapshot.yml) | 1 | 1 |

Integration tests · [Partial](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/integration/partial.test.mjs)

Counts refer to snippets, which can contain several matches. The [verification record](../index.md#verification) separates local tests from the historical batch results.
