# Explicit any catch binding

[Rule catalog](../index.md) · [TS-147.01](../../typescript/strong.md#ts-147-01) · [Review data](../review-results.json)

`ts-refinement-147-01` · **Strong AST-Grep** · Advisory lint · TypeScript / TSX

Report the explicit `any` annotation of a named catch binding.

## Review result

**Independent verdict** · Approved · [Review method](../index.md#independent-review)

- **02-A · Approved**. The exact predefined_type token must be an immediate child of the catch clause's type annotation, and that clause must have an identifier in its parameter field. A comment beside the annotation and a TSX catch body leave the same three-byte range. An any within a generic annotation or within the body belongs to the generic explicit-any rule.
  `ts-refinement-147-01` (4 fresh probes), `ts-refinement-147-01-tsx` (5 fresh probes).
- **02-B · Approved**. The shared catch predicate pins exact any through immediate type_annotation and catch_clause.type relations and requires an identifier in catch_clause.parameter. The warning marks only the token even with annotation comments. General explicit-any retains ownership in body expressions and non-bare annotations.
  `ts-refinement-147-01` (5 fresh probes), `ts-refinement-147-01-tsx` (5 fresh probes).

**Independent findings**

- The TypeScript and TSX utilities have matching neighbor bounds and field selections. They reuse explicit-any and are shared with the overlapping generic rule.
- The diagnostic points at the one editable annotation token. It is suitable for lint.
- The published scope can specify a bare annotation directly on an identifier.

**Catalog verdict** · Approved · [Review method](../index.md#review-method)

The selected token must be in the binding annotation. An `any` elsewhere in the catch body is independent.

Related design guidance · [TS-147](../../typescript/partial.md#ts-147)

**What changed**

The dedicated catch predicate is excluded from the general explicit-any rule so the binding receives a single warning.

**Where judgment is needed**

JavaScript can throw arbitrary values. Changing the annotation can expose unchecked property reads.

## Running the check

`npm run ast-grep:lint` runs this advisory at `warning`. Findings do not block a pull request.

> Use unknown for the catch value and narrow it before inspecting its properties.

The [authored-source filters](../index.md#file-scope) apply under `workers/` and `packages/`.

## Examples

### Matches

````ts
try { run() } catch (err: any) { throw err }
````

The primary snapshot highlights `any`.

### Alternative

````ts
try { run() } catch (err: unknown) { throw err }
````

### Outside this check

````ts
try {} catch (e) { const x: any = e }
````

## Responding to a finding

Prefer `unknown` and narrow before reading properties. A rethrow of the same value needs no property access.

**Automatic edit decision** · No CLI rewrite, YAML `fix`, or transform. Whether catch-variable uses accept `unknown` depends on the checker and surrounding control flow; keep this as manual review. See [#40 · Automatic source changes](https://github.com/skyjaflaum/dev/issues/40).

## Implementation and evidence

**Rule types** · Atomic · Relational · Composite · Utility

Shared predicates · [`direct-any-catch`](../utilities.md#direct-any-catch) · [`explicit-any`](../utilities.md#explicit-any)

| Parser and rule | Native test | Snapshot | Matches | Nonmatches |
| --- | --- | --- | ---: | ---: |
| TypeScript · [`ts-refinement-147-01`](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/rules/typescript/lint/ts-refinement-147-01.yml) | [Cases](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/tests/typescript/ts-refinement-147-01.yml) | [Ranges](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/tests/__snapshots__/ts-refinement-147-01-snapshot.yml) | 2 | 5 |
| TSX · [`ts-refinement-147-01-tsx`](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/rules/tsx/lint/ts-refinement-147-01-tsx.yml) | [Cases](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/tests/tsx/ts-refinement-147-01-tsx.yml) | [Ranges](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/tests/__snapshots__/ts-refinement-147-01-tsx-snapshot.yml) | 2 | 5 |

Integration tests · [Scans](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/integration/scans.test.mjs)

Counts refer to snippets, which can contain several matches. The [verification record](../index.md#verification) separates local tests from the historical batch results.
