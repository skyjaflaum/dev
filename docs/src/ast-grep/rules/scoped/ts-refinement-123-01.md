# Vague standalone declaration names

[Rule catalog](../index.md) · [TS-123.01](../../typescript/partial.md#ts-123-01) · [Review data](../review-results.json)

`ts-refinement-123-01` · **Partial AST-Grep** · Project-specific checks · TypeScript / TSX

Locate type aliases and interfaces named exactly `Info` or `Entity` in the selected domain file.

## Review result

**Independent verdict** · Approved with limitations · [Review method](../index.md#independent-review)

- **11-A · Approved with limitations**. The rule selects the intended alias and interface declarations by their exact written names. The policy remains project-specific because a name such as Entity can be the correct domain term.
  `ts-refinement-123-01` (5 fresh probes), `ts-refinement-123-01-tsx` (5 fresh probes).
- **11-B · Approved with limitations**. Both variants find exactly the configured declaration name text on aliases and interfaces, including generic declarations and names inside namespaces. They exclude prefixed or suffixed names and runtime classes. Whether Info or Entity is a poor name depends on the glossary.
  `ts-refinement-123-01` (5 fresh probes), `ts-refinement-123-01-tsx` (5 fresh probes).

**Independent findings**

- The declaration kind and immediate name field exclude class declarations and type references with the same spelling. Generic exports and namespace-local aliases were detected with a declaration-wide span.
- The general namespace diagnostic can contain the naming diagnostic as a smaller region. They address separate concerns and select different syntax nodes.
- Both alternatives use the immediate name field of the respective declaration. The declaration, including its generic header and body, is the diagnostic range.
- Strong 310-01 reports the same object-alias range in the namespace probe and owns a separate alias-versus-interface question. The rules can both apply for different reasons.

**Catalog verdict** · Approved with limitations · [Review method](../index.md#review-method)

A descriptive compound name such as `InvoiceInfo` is outside the configured names.

Related design guidance · [TS-123](../../typescript/partial.md#ts-123)

**Where judgment is needed**

A short name may already have a precise local meaning.

## Running the check

The YAML defaults to `off`. Run `npm run ast-grep:partial:scoped` after enrollment or preview the example at `hint`. See the [Partial policy guide](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/README.md#partial-checks).

> Review this domain type name.

The example targets `workers/example--api/src/domain.{ts,tsx,mts,cts}`.

To preview this policy in the configured paths, run the following from the repository root.

````sh
./node_modules/.bin/ast-grep scan --filter '^(ts-refinement-123-01|ts-refinement-123-01-tsx)$' --hint=ts-refinement-123-01 --hint=ts-refinement-123-01-tsx
````

## Examples

### Matches

````ts
type Info = { invoiceId: string }
````

### Alternative

````ts
type InvoiceSummary = { invoiceId: string }
````

### Outside this check

````ts
interface AccountEntity { id: string }
````

## Responding to a finding

Choose the domain term used by consumers and use a symbol-aware rename across references.

This check supplies no `rewrite`, `transform` or `fix`.

Reusable profiles are tracked in [#41 · Project path enrollment profiles](https://github.com/skyjaflaum/dev/issues/41).

## Implementation and evidence

**Rule types** · Atomic · Relational · Composite

| Parser and rule | Native test | Snapshot | Matches | Nonmatches |
| --- | --- | --- | ---: | ---: |
| TypeScript · [`ts-refinement-123-01`](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/rules/typescript/scoped/ts-refinement-123-01.yml) | [Cases](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/tests/typescript/ts-refinement-123-01.yml) | [Ranges](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/tests/__snapshots__/ts-refinement-123-01-snapshot.yml) | 3 | 2 |
| TSX · [`ts-refinement-123-01-tsx`](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/rules/tsx/scoped/ts-refinement-123-01-tsx.yml) | [Cases](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/tests/tsx/ts-refinement-123-01-tsx.yml) | [Ranges](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/tests/__snapshots__/ts-refinement-123-01-tsx-snapshot.yml) | 3 | 2 |

Integration tests · [Partial](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/integration/partial.test.mjs)

Counts refer to snippets, which can contain several matches. The [verification record](../index.md#verification) separates local tests from the historical batch results.
