# Check manifest placement for build-only packages

[Rule catalog](../index.md) · [TS-252.01](../../typescript/strong.md#ts-252-01) · [Review data](../review-results.json)

`ts-refinement-252-01` · **Strong AST-Grep** · Project-specific checks · JSON

Find a literal `typescript` or `@types/<package>` key directly inside the root `dependencies` object of an enrolled application manifest.

## Review result

**Independent verdict** · Approved with limitations · [Review method](../index.md#independent-review)

- **04-A · Approved with limitations**. The exact raw package keys were reported on their complete JSON pairs at the root dependencies object of the enrolled manifest. An advisory is warranted because manifest placement alone cannot establish consumer or runtime necessity.
  `ts-refinement-252-01` (6 fresh probes).
- **04-B · Approved with limitations**. Neighbor-only key and value ancestry correctly bounds findings to literal build-tool keys in the root dependency object of the enrolled manifest. Whether a dependency really belongs in devDependencies is a project policy and build validation question.
  `ts-refinement-252-01` (3 fresh probes).

**Independent findings**

- Both newly tested @types key forms produced one complete key/value pair each. Alias values and nested dependencies produced none.

**Catalog verdict** · Approved · [Review method](../index.md#review-method)

The matcher anchors both enclosing objects to the JSON document. Nested overrides, peer dependencies and similarly named packages remain outside scope.

Related design guidance · [TS-252](../../typescript/partial.md#ts-252)

**Where judgment is needed**

Published declarations may expose a dependency to consumers. Escaped key spellings and package aliases require a manifest-aware check.

## Running the check

The YAML defaults to `off`. The [sample enrollment](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/examples/enrollments.json) uses `info`. Select the project files and severity in the [enrollment configuration](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/enrollments.json), then run `npm run ast-grep:lint:scoped`.

> Check whether the package is needed at runtime before moving it to devDependencies.

The example targets `workers/example--api/package.json`.

## Examples

### Matches

````json
{"dependencies":{"typescript":"^5.9.0"}}
````

The primary snapshot highlights `"typescript":"^5.9.0"`.

### Alternative

````json
{"devDependencies":{"typescript":"^5.9.0"}}
````

### Outside this check

````json
{"overrides":{"dependencies":{"typescript":"5"}}}
````

## Responding to a finding

Move a package to `devDependencies` only after confirming it is needed solely during development or build. Update the lockfile and check the consuming build.

This check supplies no `rewrite`, `transform` or `fix`.

Reusable profiles are tracked in [#41 · Project path enrollment profiles](https://github.com/skyjaflaum/dev/issues/41).

## Implementation and evidence

**Rule types** · Atomic · Relational

| Parser and rule | Native test | Snapshot | Matches | Nonmatches |
| --- | --- | --- | ---: | ---: |
| JSON · [`ts-refinement-252-01`](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/rules/json/ts-refinement-252-01.yml) | [Cases](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/tests/json/ts-refinement-252-01.yml) | [Ranges](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/tests/__snapshots__/ts-refinement-252-01-snapshot.yml) | 3 | 6 |

Integration tests · [Scans](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/integration/scans.test.mjs) · [Enrollments](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/integration/enrollments.test.mjs) · [Enrollment validation](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/integration/enrollment-validation.test.mjs)

Counts refer to snippets, which can contain several matches. The [verification record](../index.md#verification) separates local tests from the historical batch results.
