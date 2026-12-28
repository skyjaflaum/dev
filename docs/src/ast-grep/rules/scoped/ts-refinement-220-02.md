# Throw-only switch default

[Rule catalog](../index.md) · [TS-220.02](../../typescript/partial.md#ts-220-02) · [Review data](../review-results.json)

`ts-refinement-220-02` · **Partial AST-Grep** · Project-specific checks · TypeScript / TSX

Locate a default arm consisting of one direct throw in a switch on `job.kind`.

## Review result

**Independent verdict** · Approved with limitations · [Review method](../index.md#independent-review)

- **12-A · Approved with limitations**. Both parsers correctly select only a switch_default with one direct throw and a parent switch on job.kind. This is useful as a scoped search for switch fallback design. It cannot say whether the throw-only arm already enforces never or whether a runtime fallback is required.
  `ts-refinement-220-02` (5 fresh probes), `ts-refinement-220-02-tsx` (6 fresh probes).
- **12-B · Approved with limitations**. Both parsers label the sole direct throw arm within the exact job.kind switch and exclude grouped bodies and defaults with extra statements. Whether a throw contains a true exhaustiveness assertion requires type information.
  `ts-refinement-220-02` (5 fresh probes), `ts-refinement-220-02-tsx` (5 fresh probes).

**Independent findings**

- Direct throw plus absence of a second named noncomment child implements the sole-statement condition. The neighbor parent chain prevents attributing a nested other.kind fallback to the outer dispatch.
- Trailing comments are siblings of switch_default in the CST for the tested spelling. The range ends at the throw semicolon as expected after inspecting the CST.
- 220-01 and 220-02 intentionally produce distinct spans for a missing marker with a generic sole throw. 220-01 drops out when the throw calls assertNever(job).
- A comment before the lone throw and a later case do not pollute the direct-statement count or the reported default range. A second empty statement is enough to make the arm ineligible.
- A direct throw of assertNever(job) still matches this shape while 220-01 correctly stays silent. A plain lone throw can legitimately receive both findings at distinct ranges.
- The diagnostic calls the arm open-ended. Phrase the docs around the visible throw-only shape so users check the helper and the real union.

**Catalog verdict** · Approved with limitations · [Review method](../index.md#review-method)

A nested block or an additional statement changes this narrow match.

Related design guidance · [TS-220](../../typescript/partial.md#ts-220)

**Where judgment is needed**

A runtime boundary can receive unknown values that require an explicit fallback.

## Running the check

The YAML defaults to `off`. Run `npm run ast-grep:partial:scoped` after enrollment or preview the example at `info`. See the [Partial policy guide](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/README.md#partial-checks).

> Review this open-ended switch default.

The example targets `workers/example--api/src/jobs.{ts,tsx,mts,cts}`.

To preview this policy in the configured paths, run the following from the repository root.

````sh
./node_modules/.bin/ast-grep scan --filter '^(ts-refinement-220-02|ts-refinement-220-02-tsx)$' --info=ts-refinement-220-02 --info=ts-refinement-220-02-tsx
````

## Examples

### Matches

````ts
switch (job.kind) { case "run": return; default: throw new Error("unknown job") }
````

The primary snapshot highlights `default: throw new Error("unknown job")`.

### Alternative

````ts
switch (job.kind) { default: return assertNever(job) }
````

### Outside this check

````ts
switch (job.kind) { default: { throw new Error() } }
````

## Responding to a finding

Check for a closed union before relying on a `never` assertion. Preserve validation for open inputs.

This check supplies no `rewrite`, `transform` or `fix`.

Reusable profiles are tracked in [#41 · Project path enrollment profiles](https://github.com/skyjaflaum/dev/issues/41).

## Implementation and evidence

**Rule types** · Atomic · Relational · Composite

| Parser and rule | Native test | Snapshot | Matches | Nonmatches |
| --- | --- | --- | ---: | ---: |
| TypeScript · [`ts-refinement-220-02`](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/rules/typescript/scoped/ts-refinement-220-02.yml) | [Cases](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/tests/typescript/ts-refinement-220-02.yml) | [Ranges](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/tests/__snapshots__/ts-refinement-220-02-snapshot.yml) | 2 | 4 |
| TSX · [`ts-refinement-220-02-tsx`](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/rules/tsx/scoped/ts-refinement-220-02-tsx.yml) | [Cases](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/tests/tsx/ts-refinement-220-02-tsx.yml) | [Ranges](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/tests/__snapshots__/ts-refinement-220-02-tsx-snapshot.yml) | 2 | 4 |

Integration tests · [Partial](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/integration/partial.test.mjs)

Counts refer to snippets, which can contain several matches. The [verification record](../index.md#verification) separates local tests from the historical batch results.
