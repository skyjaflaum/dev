# Refined property read after a call

[Rule catalog](../index.md) · [TS-034.02](../../typescript/partial.md#ts-034-02) · [Review data](../review-results.json)

`ts-refinement-034-02` · **Partial AST-Grep** · Opt-in searches · TypeScript / TSX

Review a checked property read after a call carrying its owner. Recognize direct argument slots, returns, and local initializers in the supported branch.

## Limitation review

**Latest verdict** · Approved with limitations · 27 December 2026

| Limitation | Disposition | Follow-up |
| --- | --- | --- |
| The owner-carrying call must precede the read in supported direct argument, return, or initializer shapes. Unrelated owners and nested callables are excluded. | Document | Document the ordered sibling call statement and direct later slot shapes. Keep a direct return of obj.p.length positive alongside grouped owner, var initializer, reversed order, unrelated receiver and a read inside a nested callable as controls. |
| The rule cannot establish whether a callee mutates the owner and invalidates the checked property. | SKILL | In the SKILL, resolve the actual callee and all reachable mutations of this owner or an alias, including setters and callbacks. Exercise a pure callee and one that sets the property to null, then compare the original and suggested guarded reads and side effects on each branch. |

The structured review records fixtures, diagnostic ranges and the decisions from both review passes. [Review evidence](../review-results.json)

## Repair verification

**Repair review verdict** · Approved with limitations

Ordered calls with direct receiver and property arguments, direct returns, and direct local initializers produce an if-level finding. Reversed order and nested callable uses remain excluded.

10 original reproducer checks passed. 14 fresh Sol probes. [TypeScript cases](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/tests/typescript/ts-refinement-034-02.yml) · [Tsx cases](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/tests/tsx/ts-refinement-034-02-tsx.yml)


## Follow-up evidence · ordered direct shapes

The direct ordered `touch(obj); return obj.p.length` shape reports in both parsers. Reversed order, a different receiver, a nested callable, `touch((obj))`, and `touch(obj); var x = obj.p.length` are recorded as nonmatches. These observations describe current parser behavior; the rule remains structural and cannot prove callee purity. See [control-flow evidence](https://github.com/skyjaflaum/dev/blob/main/.agents/skills/typescript-worker-refinement/references/control-flow.md#ts-03402--callee-effects).

## Original independent review

**Independent verdict** · Changes required · [Review method](../index.md#independent-review)

- **15-A · Changes required**. The check correctly orders direct call statements in the truthy consequence. The implementation requires one-argument calls and only recognizes use through a second call. It missed direct returns and calls with one extra argument in both grammars, although the design says a direct call receiving the owner and a later direct use.
  `ts-refinement-034-02` (12 fresh probes), `ts-refinement-034-02-tsx` (12 fresh probes).
- **15-B · Changes required**. Both variants find ordered call statements in a direct braced property-truthiness branch, with consistent receiver and property captures. The matcher requires two single-argument call statements and accepts a read at a depth of at most one extra member. The guidance’s direct later use and the published call-with-receiver wording also describe direct returns and ordinary multi-argument calls, all missed in both grammars.
  `ts-refinement-034-02` (14 fresh probes), `ts-refinement-034-02-tsx` (14 fresh probes).

**Adjudication · ADJ-09**. Both parsers miss direct returns and local declarations that reuse the checked property after the call. They require unary calls, missing a receiver or a later property passed with an additional argument despite the documented direct-call and later-use contract.

**Independent findings**

- The control reports the braced if for two ordered unary call statements. The read may be the checked property or one additional dotted member. Reversed order, a different owner and a nested use produce no finding.
- An ordinary call with no mutation indication still matches. Resolution, side effects and the need to preserve read or snapshot semantics remain human review questions.

**Catalog verdict** · Approved with limitations · [Review method](../index.md#review-method)

The call must come before the repeated read. Passing an unrelated object does not qualify.

Related design guidance · [TS-034](../../typescript/partial.md#ts-034)

**Where judgment is needed**

The callee may invalidate the refinement through mutation. The matcher cannot establish its effects.

## Running the check

`npm run ast-grep:partial:search` enables this check at `info` for that run. The YAML defaults to `off`.

> Review a property read repeated after a call in a truthy branch.

The [authored-source filters](../index.md#file-scope) apply under `workers/` and `packages/`.

## Examples

### Matches

````ts
function f() { if (s.job) { before(); touch(s); between(); use(s.job); } }
````

The primary snapshot highlights `if (s.job) { before(); touch(s); between(); use(s.job); }`.

### Alternative

````ts
function f() { const value = s.job; if (value) { touch(s); use(value) } }
````

### Outside this check

````ts
function f() { if (s.job) { touch(other); use(s.job.id); } }
````

## Responding to a finding

Keep a local value if snapshot semantics are intended. Otherwise recheck the property after the call.

This check supplies no `rewrite`, `transform` or `fix`.

## Implementation and evidence

**Rule types** · Atomic · Relational · Composite

Local predicates · `later-use` · `refined-access`

| Parser and rule | Native test | Snapshot | Matches | Nonmatches |
| --- | --- | --- | ---: | ---: |
| TypeScript · [`ts-refinement-034-02`](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/rules/typescript/search/ts-refinement-034-02.yml) | [Cases](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/tests/typescript/ts-refinement-034-02.yml) | [Ranges](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/tests/__snapshots__/ts-refinement-034-02-snapshot.yml) | 10 | 5 |
| TSX · [`ts-refinement-034-02-tsx`](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/rules/tsx/search/ts-refinement-034-02-tsx.yml) | [Cases](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/tests/tsx/ts-refinement-034-02-tsx.yml) | [Ranges](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/tests/__snapshots__/ts-refinement-034-02-tsx-snapshot.yml) | 10 | 5 |

Integration tests · [Partial](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/integration/partial.test.mjs)

Counts refer to snippets, which can contain several matches. The [verification record](../index.md#verification) separates local tests from the historical batch results.
