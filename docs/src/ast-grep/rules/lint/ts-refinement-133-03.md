# Whole-object cast for a property read

[Rule catalog](../index.md) · [TS-133.03](../../typescript/partial.md#ts-133-03) · [Review data](../review-results.json)

`ts-refinement-133-03` · **Partial AST-Grep** · Advisory lint · TypeScript / TSX

Report an actual member or indexed read on a whole value asserted to any. Assignment destinations and wrapped invocation targets have separate roles.

## Limitation review

**Latest verdict** · Approved with limitations · 27 December 2026

| Limitation | Disposition | Follow-up |
| --- | --- | --- |
| Direct whole-value any assertions report member/index reads but not write/update/delete destinations or transparent wrapped invocation targets. | Document | Explain the difference between writing (value as any).member and evaluating it as the receiver of .other or as a computed key. Keep the exact read span for each parser and paired direct write, wrapped call and value argument controls. |
| A cast hidden behind an earlier alias can escape this structural rule. | Document | Give the side-by-side examples (value as any).name and const alias = value as any followed by alias.name. Keep the latter as a documented miss. Use resolved receiver types only when reviewing broader any flow. |

The structured review records fixtures, diagnostic ranges and the decisions from both review passes. [Review evidence](../review-results.json)

## Observed alias boundary

| Source | Observation |
| --- | --- |
| `const direct = (value as any).name` | The direct whole-object assertion is the access receiver and the rule reports `(value as any).name`. |
| `const alias = value as any; const hidden = alias.name` | The earlier assertion is outside the member read; the rule stays quiet. |

This is direct syntax matching, not alias or data-flow analysis. See the [alias tracing recipe](https://github.com/skyjaflaum/dev/blob/main/.agents/skills/typescript-worker-refinement/references/ingress-and-inference.md#trace-decoded-values-through-aliases).

## Repair verification

**Repair review verdict** · Approved with limitations

Whole-object assertions report evaluated access in computed keys, nested receivers and call arguments. Destructuring destinations and transparent wrapped invocation targets are excluded.

8 original reproducer checks passed. 10 fresh Sol probes. [TypeScript cases](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/tests/typescript/ts-refinement-133-03.yml) · [Tsx cases](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/tests/tsx/ts-refinement-133-03-tsx.yml) · [Integration regression](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/integration/read-access-repairs.test.mjs)

## Original independent review

**Independent verdict** · Changes required · [Review method](../index.md#independent-review)

- **07-A · Changes required**. Recursive grouping, immediate receiver checks and the bare-any primitive filter correctly select value reads in both parsers, including an actual JSX expression. Shared read-access handling reports both loop and destructuring targets and a non-null-wrapped method call despite the explicit write and call exclusions.
  `ts-refinement-133-03` (11 fresh probes), `ts-refinement-133-03-tsx` (11 fresh probes).
- **07-B · Changes required**. The assertion and receiver predicates correctly isolate an immediate bare any cast with intentional parser differences. Shared read-access nevertheless reports destructuring writes, for-of targets and non-null method call operands in both grammars.
  `ts-refinement-133-03` (15 fresh probes), `ts-refinement-133-03-tsx` (14 fresh probes).

**Adjudication · ADJ-04**. The receiver matcher finds immediate bare-any assertions and the documented parentheses coverage is observable. The shared role filter nevertheless reports ordinary assignment targets and non-null-wrapped method calls, violating the explicit design exclusions.

**Independent findings**

- Both parsers found the ordinary and grouped asserted receiver reads at the full access span. The bracket-angle assertion was found in TypeScript, and an as assertion was found within actual TSX markup.
- Direct groups around read and write operands were distinguished. Array and object destructuring targets, loop assignment targets and a non-null-wrapped callee were reported at warning in both parsers despite valid syntax.
- The adjacent receiver and computed-key reads in an outer write still qualify. This distinction must survive a shared utility change across all consumers.

**Catalog verdict** · Approved with limitations · [Review method](../index.md#review-method)

The check separates reads from direct assignment targets, updates, deletes and callable targets.

Related design guidance · [TS-133](../../typescript/partial.md#ts-133)

**What changed**

F03 and F06. Only a cast on the receiver itself qualifies. Grouping preserves both the cast and the role of the access. Calls, construction and writes stay outside this advisory.

**Where judgment is needed**

Asserting a receiver can hide missing properties. An earlier alias can obscure the cast.

## Running the check

`npm run ast-grep:partial` enables this check at `warning` for that run. The YAML defaults to `off`.

> Review whether only this property needs a narrower assertion.

The [authored-source filters](../index.md#file-scope) apply under `workers/` and `packages/`.

## Examples

### Matches

````ts
const n = (settings as any).tag
````

The primary snapshot highlights `(settings as any).tag`.

### Alternative

````ts
const n = settings.tag
````

### Outside this check

````ts
const n = settings.tag as any
````

## Responding to a finding

Describe just the required property or validate the object before reading it.

This check supplies no `rewrite`, `transform` or `fix`.

## Implementation and evidence

**Rule types** · Atomic · Relational · Composite · Utility

Shared predicates · [`any-assertion`](../utilities.md#any-assertion) · [`explicit-any`](../utilities.md#explicit-any) · [`read-access`](../utilities.md#read-access) · [`untyped-receiver-access`](../utilities.md#untyped-receiver-access)

| Parser and rule | Native test | Snapshot | Matches | Nonmatches |
| --- | --- | --- | ---: | ---: |
| TypeScript · [`ts-refinement-133-03`](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/rules/typescript/lint/ts-refinement-133-03.yml) | [Cases](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/tests/typescript/ts-refinement-133-03.yml) | [Ranges](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/tests/__snapshots__/ts-refinement-133-03-snapshot.yml) | 8 | 16 |
| TSX · [`ts-refinement-133-03-tsx`](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/rules/tsx/lint/ts-refinement-133-03-tsx.yml) | [Cases](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/tests/tsx/ts-refinement-133-03-tsx.yml) | [Ranges](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/tests/__snapshots__/ts-refinement-133-03-tsx-snapshot.yml) | 6 | 16 |

Integration tests · [Partial](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/integration/partial.test.mjs)

Counts refer to snippets, which can contain several matches. The [verification record](../index.md#verification) separates local tests from the historical batch results.
