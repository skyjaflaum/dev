# Correlation of generic indexed arguments

[Rule catalog](../index.md) · [TS-401.01](../../typescript/partial.md#ts-401-01) · [Review data](../review-results.json)

`ts-refinement-401-01` · **Partial AST-Grep** · Opt-in searches · TypeScript / TSX

Find a generic function with a key constrained by `keyof` and a second argument indexed by that key into the same map. The contextual pattern requires exactly two parameters and an unwritten result type.

## Review result

**Independent verdict** · Approved with limitations · [Review method](../index.md#independent-review)

- **19-A · Changes required**. The contextual function_declaration pattern matches a two-parameter generic with a consistent key and map, including a qualified map. A routine explicit return annotation prevents any match even when every part of the claimed key/payload relationship is identical.
  `ts-refinement-401-01` (12 fresh probes), `ts-refinement-401-01-tsx` (12 fresh probes).
- **19-B · Approved with limitations**. The contextual function_declaration pattern requires reuse of the same map and key captures. Map and key mismatches, expressions and an extra value parameter are excluded. The exact body-bearing pattern omits explicit return annotations. The syntactic relationship is worth reviewing when callers have union keys, while the match alone cannot prove unsafe call sites.
  `ts-refinement-401-01` (11 fresh probes), `ts-refinement-401-01-tsx` (11 fresh probes).

**Adjudication · ADJ-12**. The exact contextual declaration pattern specified by the design matches in both parsers and enforces reuse of the key and map. The explicit return annotation and extra value or type parameters fall outside that original written pattern. The catalog describes a broader generic-function inventory and should state the coverage boundary.

**Independent findings**

- The pattern matches a bodyful ordinary declaration with one constrained type parameter and two typed value parameters. A return_type annotation or an extra formal adds a named node and prevents a match.
- Both parsers matched an exported async declaration, a qualified map reused consistently and a defaulted key parameter. They rejected a different map, a different index, optional payload and a bodyless signature.
- The diagnostic covers the function declaration, including async when present and excluding its surrounding export statement. Declaration syntax does not establish what callers infer.

**Catalog verdict** · Approved with limitations · [Review method](../index.md#review-method)

The pattern reuses both the type parameter and map name. Ordinary unrelated parameters do not qualify.

**Where judgment is needed**

A union-valued key can weaken correlation. A caller that has already narrowed it may be safe.

## Running the check

`npm run ast-grep:partial:search` enables this check at `info` for that run. The YAML defaults to `off`.

> Review whether a union-valued key can decouple this generic key and payload.

The [authored-source filters](../index.md#file-scope) apply under `workers/` and `packages/`.

## Examples

### Matches

````ts
function put<K extends keyof Jobs>(key: K, value: Jobs[K]) { save(key, value) }
````

### Alternative

````ts
function put(entry: JobEntry) { save(entry.key, entry.value) }
````

### Outside this check

````ts
function put(key: string, value: unknown) { save(key, value) }
````

## Responding to a finding

Test mismatched pairs as well as valid calls. Use a discriminated pair when argument correlation must survive unions.

This check supplies no `rewrite`, `transform` or `fix`.

## Implementation and evidence

**Rule types** · Atomic

| Parser and rule | Native test | Snapshot | Matches | Nonmatches |
| --- | --- | --- | ---: | ---: |
| TypeScript · [`ts-refinement-401-01`](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/rules/typescript/search/ts-refinement-401-01.yml) | [Cases](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/tests/typescript/ts-refinement-401-01.yml) | [Ranges](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/tests/__snapshots__/ts-refinement-401-01-snapshot.yml) | 1 | 1 |
| TSX · [`ts-refinement-401-01-tsx`](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/rules/tsx/search/ts-refinement-401-01-tsx.yml) | [Cases](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/tests/tsx/ts-refinement-401-01-tsx.yml) | [Ranges](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/tests/__snapshots__/ts-refinement-401-01-tsx-snapshot.yml) | 1 | 1 |

Integration tests · [Partial](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/integration/partial.test.mjs)

Counts refer to snippets, which can contain several matches. The [verification record](../index.md#verification) separates local tests from the historical batch results.
