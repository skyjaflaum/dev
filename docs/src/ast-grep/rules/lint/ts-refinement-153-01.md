# Built-in property write through any

[Rule catalog](../index.md) · [TS-153.01](../../typescript/partial.md#ts-153-01) · [Review data](../review-results.json)

`ts-refinement-153-01` · **Partial AST-Grep** · Advisory lint · TypeScript / TSX

Review direct assignments to a static property on an any-asserted global receiver, including grouped targets and static numeric, quoted, or substitution-free template keys.

## Limitation review

**Latest verdict** · Approved with limitations · 27 December 2026

| Limitation | Disposition | Follow-up |
| --- | --- | --- |
| Only direct static assignments to named any-asserted globals are covered. Dynamic keys, qualified receivers, nested target members and nonallowlisted objects are excluded. | Document | List window, self and globalThis, plain = and the accepted literal key types. Pair a grouped static template assignment with interpolation, +=, alias, qualified receiver and nested property controls. |
| Global-like names may be shadowed. Aliases and indirect setters can hide writes. | Type-aware tooling | Use the checker to resolve the receiver symbol before the assertion under the actual worker/browser lib, compare a genuine global with a same-named local, and trace aliases and setter calls where a global write could be indirect. |

The structured review records fixtures, diagnostic ranges and the decisions from both review passes. [Review evidence](../review-results.json)

## Repair verification

**Repair review verdict** · Approved with limitations

Grouped whole targets and literal numeric and substitution-free template keys are reported for named globals. Dynamic subscripts, qualified receivers and nested target members remain excluded.

6 original reproducer checks passed. 8 fresh Sol probes. [TypeScript cases](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/tests/typescript/ts-refinement-153-01.yml) · [Tsx cases](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/tests/tsx/ts-refinement-153-01-tsx.yml)

## Original independent review

**Independent verdict** · Changes required · [Review method](../index.md#independent-review)

- **08-A · Changes required**. Both parsers miss a valid direct assignment when the entire left-hand side is grouped. The declared statically named property scope also covers numeric literals and no-substitution template literals, which the string-only subscript predicate misses.
  `ts-refinement-153-01` (9 fresh probes), `ts-refinement-153-01-tsx` (8 fresh probes).
- **08-B · Changes required**. The assignment node correctly anchors a left-hand member or string subscript over a direct any cast of a syntactically named host root. Grouping around the whole assignment target bypasses the left-field match. A substitution-free template key is also statically known and bypasses the string-only index branch.
  `ts-refinement-153-01` (9 fresh probes), `ts-refinement-153-01-tsx` (8 fresh probes).

**Adjudication · ADJ-05**. Both grammars miss a parenthesized direct assignment target and two forms of static subscript key under the original statically named property contract.

**Independent findings**

- A bare member, a nested-group cast receiver, and a quoted key reported the full assignment. Parenthesizing the complete member changed the direct left child to parenthesized_expression and removed the diagnostic.
- Number and substitution-free template_string indexes are static property names. The current kind:string subscript check excludes each. Dynamic keys, templates containing a substitution, and a different root stayed quiet.
- The root names are syntactic and can be shadowed. The matcher selects plain assignment expressions.

**Catalog verdict** · Approved with limitations · [Review method](../index.md#review-method)

An ordinary application object is outside the built-in name list.

Related design guidance · [TS-153](../../typescript/partial.md#ts-153)

**What changed**

F03. Parentheses around a global name, the asserted type or the cast preserve the match. A cast buried in a call argument cannot qualify its result.

**Where judgment is needed**

Names can be shadowed. Aliases and indirect setters can hide writes.

## Running the check

`npm run ast-grep:partial` enables this check at `warning` for that run. The YAML defaults to `off`.

> Review a write to a built-in global through any.

The [authored-source filters](../index.md#file-scope) apply under `workers/` and `packages/`.

### Static key boundary examples

Both parsers report the full plain assignment on a grouped target when the receiver spells `window`, `self`, or `globalThis` and is asserted as `any`. The static key can be a string, number, or substitution-free template.

````ts
((window as any)[`debug`]) = hook;
````

Interpolated keys, compound assignments, aliases, qualified receivers and nested targets stay quiet.

````ts
((window as any)[`debug${suffix}`]) = hook;
(window as any).x += 1;
const alias = window;
(alias as any).x = 1;
(other.window as any).x = 1;
(globalThis as any).x.y = 1;
````

[TypeScript fixture](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/tests/typescript/ts-refinement-153-01.yml) · [TSX fixture](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/tests/tsx/ts-refinement-153-01-tsx.yml).

Compiler evidence uses the synthetic `strict`, `noEmit` fixture project with TypeScript 5.9.3; see [Compiler fixtures](https://github.com/skyjaflaum/dev/blob/main/.github/config/type-refinement/tests/milestone-boundaries.test.mjs) for exact checker observations and diagnostics. The fixture resolves the unshadowed `globalThis` to the compiler global symbol (which has no source declaration), the shadowed spelling to a local parameter, `alias` to the DOM library’s `window` declaration and `setDebug(alias)` to the setter symbol. This does not establish behavior for an enrolled project configuration.

## Examples

### Matches

````ts
(globalThis as any).debugHook = hook
````

### Alternative

````ts
const services = { debugHook: hook }
````

### Outside this check

````ts
(settings as any).tag = 1
````

## Responding to a finding

Prefer a local adapter or an explicit dependency. Verify runtime installation separately when a global extension is required.

This check supplies no `rewrite`, `transform` or `fix`.

## Implementation and evidence

**Rule types** · Atomic · Relational · Composite · Utility

Shared predicates · [`any-assertion`](../utilities.md#any-assertion) · [`explicit-any`](../utilities.md#explicit-any) · [`untyped-receiver-access`](../utilities.md#untyped-receiver-access)

Local predicates · `asserted-global` · `global-name` · `write-target`

| Parser and rule | Native test | Snapshot | Matches | Nonmatches |
| --- | --- | --- | ---: | ---: |
| TypeScript · [`ts-refinement-153-01`](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/rules/typescript/lint/ts-refinement-153-01.yml) | [Cases](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/tests/typescript/ts-refinement-153-01.yml) | [Ranges](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/tests/__snapshots__/ts-refinement-153-01-snapshot.yml) | 11 | 14 |
| TSX · [`ts-refinement-153-01-tsx`](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/rules/tsx/lint/ts-refinement-153-01-tsx.yml) | [Cases](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/tests/tsx/ts-refinement-153-01-tsx.yml) | [Ranges](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/tests/__snapshots__/ts-refinement-153-01-tsx-snapshot.yml) | 10 | 14 |

Integration tests · [Partial](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/integration/partial.test.mjs)

Counts refer to snippets, which can contain several matches. The [verification record](../index.md#verification) separates local tests from the historical batch results.
