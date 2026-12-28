# Assertions used as simple initializers

[Rule catalog](../index.md) · [TS-288.01](../../typescript/partial.md#ts-288-01) · [Review data](../review-results.json)

`ts-refinement-288-01` · **Partial AST-Grep** · Advisory lint · TypeScript / TSX

Find a single assertion used directly to initialize an unannotated identifier.

## Review result

**Independent verdict** · Approved with limitations · [Review method](../index.md#independent-review)

- **09-A · Approved with limitations**. Direct initializer and identifier field checks, combined with the absence of a binding type, identify the intended review surface in both parsers. A single assertion at the value boundary says nothing about assignability, contextual typing or trusted input.
  `ts-refinement-288-01` (10 fresh probes), `ts-refinement-288-01-tsx` (7 fresh probes).
- **09-B · Approved with limitations**. The diagnostic selects the identifier declarator by its direct name, value and type fields and reports the declarator range. Immediate assertion-chain exclusion works through grouped operands. TypeScript accepts angle assertions and Tsx omits that arm. The hint is conditional because matching cannot establish assignability or preserve contextual typing.
  `ts-refinement-288-01` (12 fresh probes), `ts-refinement-288-01-tsx` (9 fresh probes).

**Independent findings**

- Immediate name, value and type fields target the declarator and produce its range without the declaration keyword or semicolon. Recursive nested-assertion utility crosses only chains of immediate parenthesized nodes. TSX omits all angle-bracket branches.
- The shared unadorned-object-assertion branch is subsumed by the local non-const as/type assertion alternatives. Consider simplifying the local rule after measuring overlap, without changing the shared utility used by the two scoped rules.
- A registry binding can produce the general annotation hint, the scoped satisfies hint and a scoped rationale note. The registry-specific remediation is preferable when keeping finite authored keys matters. The direct Worker handler export belongs to the scoped handler check and has its own distinct range.
- In registry.ts and registry.tsx, explicit activation of the scoped registry policy yields a targeted diagnostic on the assertion as well as the general hint on the declarator. The registry policy owns authored-key preservation. Default Worker handlers and chained assertions stayed with their specialized checks.
- The shared unadorned-object-assertion predicate is subsumed by this rule’s generic assertion alternatives. Its other consumers need it. The local predicates do not depend on captured names or types.
- Suitable for opt-in advisory lint or explicit searches. Keep automatic changes disabled.

**Catalog verdict** · Approved with limitations · [Review method](../index.md#review-method)

Object literal and scalar initializers both qualify. Const assertions, nested casts, destructuring and annotated bindings are excluded.

Related design guidance · [TS-288](../../typescript/partial.md#ts-288)

**Where judgment is needed**

Contextual typing and excess-property checks can expose errors or change inference.

## Running the check

`npm run ast-grep:partial` enables this check at `hint` for that run. The YAML defaults to `off`.

> Check whether an annotation can express this binding contract.

The [authored-source filters](../index.md#file-scope) apply under `workers/` and `packages/`.

## Examples

### Matches

````ts
const response = { status: 200 } as Reply
````

The primary snapshot highlights `response = { status: 200 } as Reply`.

### Alternative

````ts
const response: Reply = { status: 200 }
````

### Outside this check

````ts
const value = (raw as unknown) as Shape
````

## Responding to a finding

Try an explicit binding annotation and compile the initializer. Preserve comments and any intentional literal narrowing.

No automatic edit is available. The design considered `fix` under additional safeguards. See [#40 · Automatic source changes](https://github.com/skyjaflaum/dev/issues/40).

## Implementation and evidence

**Rule types** · Atomic · Relational · Composite · Utility

Shared predicates · [`unadorned-object-assertion`](../utilities.md#unadorned-object-assertion)

Local predicates · [`nested-assertion`](../utilities.md#ts-refinement-288-01-nested-assertion) · [`single-assertion`](../utilities.md#ts-refinement-288-01-single-assertion)

| Parser and rule | Native test | Snapshot | Matches | Nonmatches |
| --- | --- | --- | ---: | ---: |
| TypeScript · [`ts-refinement-288-01`](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/rules/typescript/lint/ts-refinement-288-01.yml) | [Cases](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/tests/typescript/ts-refinement-288-01.yml) | [Ranges](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/tests/__snapshots__/ts-refinement-288-01-snapshot.yml) | 3 | 5 |
| TSX · [`ts-refinement-288-01-tsx`](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/rules/tsx/lint/ts-refinement-288-01-tsx.yml) | [Cases](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/tests/tsx/ts-refinement-288-01-tsx.yml) | [Ranges](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/tests/__snapshots__/ts-refinement-288-01-tsx-snapshot.yml) | 2 | 5 |

Integration tests · [Partial](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/integration/partial.test.mjs)

Counts refer to snippets, which can contain several matches. The [verification record](../index.md#verification) separates local tests from the historical batch results.
