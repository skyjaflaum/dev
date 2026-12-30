# Review loops that pair keys with values

[Rule catalog](../index.md) · [TS-225.01](../../typescript/partial.md#ts-225-01) · [Review data](../review-results.json)

`ts-refinement-225-01` · **Partial AST-Grep** · Advisory lint · TypeScript / TSX

Review a for-in loop that pairs its key with an actual indexed value read. Nested destination patterns and loop targets do not establish a read.

## Limitation review

**Latest verdict** · Approved with limitations · 27 December 2026

| Limitation | Disposition | Follow-up |
| --- | --- | --- |
| The loop requires reused key/object names and an actual value read. Key-only loops, destinations and wrapped invocation targets do not count. | Document | Demonstrate an ordinary value read or evaluated computed key next to destructuring destination only, wrapped invocation target, key-only and different receiver cases. Verify outer-loop range in both grammars and exact indexed expressions in the other read-access consumers. |
| Inherited enumerable keys and getter evaluation timing can differ when changing enumeration strategy. | SKILL | In the SKILL, inspect own and inherited enumerable keys and test a prototype key, one getter and an update before the later key is visited. Log key order, getter order and emitted values before and after an entries conversion. Restrict that conversion to stable own data properties. |

The structured review records fixtures, diagnostic ranges and the decisions from both review passes. [Review evidence](../review-results.json)

## Repair verification

**Repair review verdict** · Approved with limitations

Nested patterned and loop destinations and wrapped callees are excluded. Computed keys and initializer defaults are evaluated reads and retain the outer loop finding.

8 original reproducer checks passed. 8 fresh Sol probes. [TypeScript cases](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/tests/typescript/ts-refinement-225-01.yml) · [Tsx cases](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/tests/tsx/ts-refinement-225-01-tsx.yml) · [Integration regression](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/integration/read-access-repairs.test.mjs)

## Original independent review

**Independent verdict** · Changes required · [Review method](../index.md#independent-review)

- **08-A · Changes required**. The matcher correlates ordinary reads in a for...in body. It also treats an array destructuring assignment target and a nested for...of assignment target as corresponding value reads, producing false positives in both parsers.
  `ts-refinement-225-01` (8 fresh probes), `ts-refinement-225-01-tsx` (9 fresh probes).
- **08-B · Changes required**. The loop matcher correctly relates bare same-spelling names and bounds body traversal at callables. The shared read-access predicate excludes a direct assignment left child but does not traverse through assignment-pattern containers. A destructured write therefore looks like a read and produces unsupported Object.entries advice.
  `ts-refinement-225-01` (9 fresh probes), `ts-refinement-225-01-tsx` (9 fresh probes).

**Adjudication · ADJ-05**. Both grammars treat destructuring destinations and nested loop destinations as reads, producing Object.entries advice even when the selected property value is never read.

**Independent findings**

- An ordinary direct read and a nested for-of right operand reported the complete outer for-in loop. Direct assignment and grouped direct assignment remained quiet.
- The same receiver and key in array and object destructuring destinations triggered the loop rule. The shared read-access target relation does not follow array_pattern and pair_pattern value paths to assignment left.
- A nested for-of or for-in left target also triggered the outer rule. The shared utility has no for_in_statement left-field target branch.
- A computed destructuring key and a default expression genuinely read the selected value and also reported. Those controls rule out a broad left-ancestry exclusion. Member receivers and grouped right/key spellings stayed quiet under the current bare-identifier shape.

**Catalog verdict** · Approved with limitations · [Review method](../index.md#review-method)

The matcher requires both bare captured names. A key-only loop and direct assignment targets are excluded. Nested destructuring and iteration destinations can currently appear as reads.

Related design guidance · [TS-225](../../typescript/partial.md#ts-225)

**What changed**

F06. Grouped assignments, updates, deletes and callable targets no longer count as value reads.

**Where judgment is needed**

Inherited keys and the timing of getter evaluation differ between enumeration strategies.

## Running the check

`npm run ast-grep:partial` enables this check at `info` for that run. The YAML defaults to `off`.

> Review whether Object.entries fits this key and value loop.

The [authored-source filters](../index.md#file-scope) apply under `workers/` and `packages/`.

### Read-role boundary examples

The computed-key example `for (const k in o) { ({ [o[k]]: value } = source) }` highlights the full loop (zero-based columns 0–51): evaluating the computed key reads `o[k]`. The destination-only example `({ value: o[k] } = source)` and a read through `other[k]` are quiet controls. TypeScript and TSX fixtures cover the loop boundary; key-only, wrapped-target and sibling-consumer cases remain separate controls.

````ts
for (const k in o) { ({ [o[k]]: value } = source) }
````

````ts
for (const k in o) { report(other[k]); }
for (const k in o) { ({ value: o[k] } = source); }
````

[TypeScript cases](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/tests/typescript/ts-refinement-225-01.yml) · [TSX cases](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/tests/tsx/ts-refinement-225-01-tsx.yml).

The paired enumeration trace is executable in the synthetic repository Node fixture: [Enumeration fixtures](https://github.com/skyjaflaum/dev/blob/main/.github/config/type-refinement/tests/enumeration-effects.test.mjs).

## Examples

### Matches

````ts
for (const key in settings) { report(key, settings[key]) }
````

### Alternative

````ts
for (const [key, value] of Object.entries(settings)) { report(key, value) }
````

### Outside this check

````ts
for (const key in settings) { report(key) }
````

## Responding to a finding

Use `Object.entries` only when own enumerable properties and eager value reads give the intended behavior.

This check supplies no `rewrite`, `transform` or `fix`.

## Implementation and evidence

**Rule types** · Atomic · Relational · Composite · Utility

Shared predicates · [`callable-boundary`](../utilities.md#callable-boundary) · [`read-access`](../utilities.md#read-access)

| Parser and rule | Native test | Snapshot | Matches | Nonmatches |
| --- | --- | --- | ---: | ---: |
| TypeScript · [`ts-refinement-225-01`](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/rules/typescript/lint/ts-refinement-225-01.yml) | [Cases](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/tests/typescript/ts-refinement-225-01.yml) | [Ranges](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/tests/__snapshots__/ts-refinement-225-01-snapshot.yml) | 6 | 12 |
| TSX · [`ts-refinement-225-01-tsx`](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/rules/tsx/lint/ts-refinement-225-01-tsx.yml) | [Cases](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/tests/tsx/ts-refinement-225-01-tsx.yml) | [Ranges](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/tests/__snapshots__/ts-refinement-225-01-tsx-snapshot.yml) | 6 | 12 |

Integration tests · [Partial](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/integration/partial.test.mjs)

Counts refer to snippets, which can contain several matches. The [verification record](../index.md#verification) separates local tests from the historical batch results.
