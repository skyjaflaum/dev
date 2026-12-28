# TypeScript Worker checks

The [rule review catalog](../../../docs/src/ast-grep/rules/index.md) groups reviewed diagnostics by mode and links to examples, matcher utilities and regression tests.

Run these commands from the repository root with the [project toolchain](../../../README.md). Install with `npm ci --ignore-scripts --no-audit --no-fund`. Keep npm's platform-specific optional dependencies enabled.

| Command | Effect |
| --- | --- |
| `npm run ast-grep:lint` | Report the 16 general Strong advisories and enrolled Strong policies. |
| `npm run ast-grep:lint:scoped` | Run just the enrolled Strong policies. |
| `npm run ast-grep:enrollments:check` | Validate the checked-in enrollment configuration and examples. |
| `npm run ast-grep:enrollments:check -- --preview` | Preview resolved files, rule IDs, severities and options. |
| `npm run ast-grep:search` | Run only the seven inventories at informational severity. |
| `npm run ast-grep:partial` | Run the 19 general Partial advisories and enrolled Partial policies. |
| `npm run ast-grep:partial:scoped` | Run just the enrolled Partial policies. |
| `npm run ast-grep:partial:search` | Run the 25 general Partial inventories at informational severity. |
| `npm run ast-grep:sync` | Refresh checked-in TSX rules, utilities and paired tests. |
| `npm run ast-grep:test` | Compare native tests, including disabled rules, with committed snapshots. |
| `npm run ast-grep:test:integration` | Scan temporary projects with the real configuration. |
| `npm run ast-grep:check` | Check enrollments, the local CLI, inventory, generated files, snapshots and both test suites. |

The migration workflow runs the last command on PRs to `main` and `migration/*`. Rule failures block the validation job. It does not scan application code for policy violations. None of the rules offers a code edit.

## Coverage

The [manifest](manifest.json) records 28 Strong checks and 69 Partial checks. The 190 physical rules use native TypeScript for `.ts`, `.mts` and `.cts`, native TSX for `.tsx`, and JSON for TS-252.01. The three declaration-only checks are TS-277.02, TS-394.01 and TS-399.01.

Application rules cover authored code under `workers/` and `packages/`. They exclude declarations, tests, fixtures, generated code, dependencies, worktrees and build output. Before a Worker is migrated a scan may find no eligible files. The synthetic projects in [integration](integration/) exercise the scopes independently.

| Default checks | Intended boundary |
| --- | --- |
| 015, 077, 294, 310, 330 | Literal-initialized local `let`, outer nullable aliases, wrapper spellings, plain object aliases and numeric index signatures. |
| 051, 107, 236 | Plain declarations with a written Promise return, adjacent plain required parameters and unlabeled rest tuple elements. |
| 133, 147, 402, 158 | Bare return or catch `any` gets its specific warning. Direct union `any` or `unknown` gets the union hint. Other explicit `any` tokens get the general warning. |
| 335.01, 335.02, 391 | Authored enums, constructor parameter properties and nonambient namespaces. |
| 403 | Direct equality or inequality between a `typeof` result and the literal string `"null"`, including grouped operands. |

TS-133.01 starts at warning. Promote it to error only after reviewing existing findings and adopting that policy. Keep specialized `any` predicates and the exclusions in TS-158.01 synchronized. Disabling just a specialized rule will otherwise leave its tokens uncovered.

A leading pipe in `type T = | any` leaves a single type. The general warning still applies, and a single `| any` return gets the return warning. In `| any | string` the first alternative gets the union hint. In an unlabeled rest tuple, `[any]` gets one warning. In `[Promise<any>]` the label hint covers the full element and the warning covers just `any`.

The adjacent-parameter check ignores comments between the colon and the type. Local inference stops at a class static block and resumes inside a nested function. The accessibility inventory includes static methods named `constructor` and skips instance constructors.

The rules inspect written syntax. A local type named `String` may shadow the built-in, a numeric signature may describe an external interface, and replacing a Promise-returning function with an async function can change object identity. Check the intended contract with TypeScript and relevant callers. To document a deliberate exception, place a targeted directive immediately before the finding and explain the reason separately.

```ts
// The host exposes numeric keys but has no length or iterator.
// ast-grep-ignore: ts-refinement-330
interface HostSlots { [key: number]: Entry }
```

Use the emitted ID, including `-tsx` in TSX.

### Checks verified by the npm runner

Use the npm scan commands for the final results of TS-170.01, TS-266.01, TS-288.03, TS-335.02, TS-335.04, and TS-403.01. Native YAML selects candidates and applies the normal path, enrollment, and suppression rules. The [runner verifier](../../../scripts/ast-grep-verify.mjs) uses the pinned TypeScript parser to check leading-comment ownership, escaped instance constructor names, and the exact precedence and range of `typeof` comparisons.

Direct CLI scans and native snapshots show the candidates. The [verifier integration tests](integration/verifier.test.mjs) exercise the reported ranges and findings through the npm commands in both human-readable and compact JSON output.

For TS-403.01, place a targeted ignore on the line before the comparison. In a multiline expression with a postfix assertion, the native candidate can begin earlier and a directive there can also suppress it.

## Opt-in review

The seven inventories find expanded `Omit` expressions (011.02), distributive conditional candidates (188.01), leading reference directives (335.03), class accessibility modifiers (335.04), `extends any` constraints (390.01), wildcard ambient modules (394.01) and explicit global augmentations (395.02). Each requires interpretation. For example, a naked conditional may intentionally distribute.

To run one disabled check, select the exact ID and raise its severity for that invocation. To run both parsers, include both IDs in the anchored filter and repeat the severity option for the second ID.

```sh
./node_modules/.bin/ast-grep scan --filter '^ts-refinement-390-01(-tsx)?$' \
  --info=ts-refinement-390-01 --info=ts-refinement-390-01-tsx
```

### Enrolling a project in Strong policies

The [active configuration](enrollments.json) starts with an empty `enrollments` array. Copy the desired entries from the [examples for five Strong and 25 Partial policies](examples/enrollments.json), change the paths and supported identifiers, and keep `version` at 1. For example, an application with a registry named `routes` can use this file.

```json
{
  "version": 1,
  "enrollments": [
    {
      "rule": "ts-refinement-231-01",
      "files": ["workers/router/src/registry.{ts,tsx}"],
      "severity": "warning",
      "options": { "registry": "routes", "keyType": "Route" }
    }
  ]
}
```

Run `npm run ast-grep:enrollments:check`, then `npm run ast-grep:lint:scoped`. Commit the configuration to share enrollment. Remove an entry to disable it. No generation step is needed. The npm runner creates the rules in memory and leaves the canonical YAML disabled. Direct CLI scans still use the original YAML. Both lint commands accept `-- --json=compact` and emit one JSON array.

- Use the canonical ID without a language suffix. The runner selects the declared parser variants. Choose `warning`, `info` or `hint`.
- Start each file pattern with a literal `workers/<project>/` or `packages/<project>/`. Use forward slashes and braces for extension lists. These are ast-grep file globs. A single `*` can also match path separators, so use literal filenames for individual entrypoints. Combine all patterns for the same policy and project in one entry. Use separate entries for projects with different settings.
- TS-231.01 accepts `registry` and `keyType`, defaulting to `outcomes` and `Outcome`. Use a named type for `keyType`. Enrollment rejects built-in open keys such as `string`, `number`, `symbol`, and `any`. Confirm that a named alias resolves to a finite key set in the project. TS-386.02 accepts `environmentType`, defaulting to `Env`. Use simple identifiers made from ASCII letters, digits and underscores, starting with a letter or underscore. The other policies have no options.
- The [schema](enrollments.schema.json) checks field names and allowed values. The runner also checks path boundaries, supported extensions, symlinked scan roots and duplicate assignments. If a scan returns no results, check that the project exists and the selected files have been built.

| Policy | Example enrollment | What to verify |
| --- | --- | --- |
| 007.01 | `workers/example--api/type-tests/negative/**/*` | The test expects a compiler diagnostic. Cross-version fixtures may intentionally tolerate one. |
| 231.01 | `workers/example--api/src/registry.{ts,tsx,mts,cts}` | The `outcomes` object requires a written `Record<Outcome, V>` contract. Type-check the finite key set. |
| 252.01 | `workers/example--api/package.json` | This application uses TypeScript and the identified types only at build time. |
| 277.02 | `packages/example-browser/dist/**/*.d.{ts,mts,cts}` | Only published browser declarations and support declarations belong here. Bare built-ins and transitive dependencies need separate review. |
| 386.02 | `workers/example--api/src/index.{ts,tsx,mts,cts}` | This entry uses inline object handlers and the generated `ExportedHandler<Env>` spelling. |

The Worker check covers an inline literal with at most one surrounding pair of parentheses and a direct `satisfies` clause. Review assertions, chained expressions, helper calls and separately typed handlers independently. The registry check tests the spelling of the key type. Only the compiler can establish which keys it represents.

TS-252.01 requires a project-root `package.json`. TS-277.02 requires a literal output directory and declaration patterns such as `packages/client/dist/**/*.d.{ts,mts,cts}`. The runner bypasses VCS ignores only for that policy inside the enrolled output directory. Other scans retain their normal ignore behavior.

## Reusable project profiles

The version 1 file also accepts an optional `profiles` mapping. Each profile names an existing Worker or shared-package root, root-relative include and exclude patterns, optional tsconfig metadata and canonical rule selections. A project without an enrollment or profile keeps scoped checks disabled. A rule-level `include` narrows the profile include, and profile exclusions always win. Rule severity and options use the same schema as individual entries.

```json
{
  "version": 1,
  "enrollments": [],
  "profiles": {
    "worker-registry": {
      "root": "workers/example--api",
      "include": ["src/**/*.ts", "src/**/*.tsx"],
      "exclude": ["src/generated/**"],
      "tsconfig": "tsconfig.json",
      "rules": [
        { "id": "ts-refinement-231-01", "severity": "info",
          "include": ["src/**/registry.{ts,tsx}"],
          "options": { "registry": "outcomes", "keyType": "Outcome" } }
      ]
    }
  }
}
```

Preview the resolved assignments before scanning with `npm run ast-grep:enrollments:check -- --preview`. It lists each selected file, canonical rule ID, advisory severity, options, whether the owner is a profile or individual entry, the profile name when applicable, and optional tsconfig. Then use `npm run ast-grep:lint:scoped` or `npm run ast-grep:partial:scoped`; general Strong and Partial commands include their enrolled policies too. Source-level suppressions affect reported diagnostics and leave preview file eligibility intact. Legacy individual entries take precedence for the same file and rule. Identical profile assignments deduplicate. Different severity, options or tsconfig on an overlapping file and rule fail before the policy scan. Remove a profile or rule entry to disable it. [Negative type fixtures](../../../docs/src/ast-grep/rules/scoped/ts-refinement-007-01.md) and [build-only manifest dependencies](../../../docs/src/ast-grep/rules/scoped/ts-refinement-252-01.md) can also be enrolled in profiles.

Patterns use native ast-grep glob syntax such as `src/**/*.ts`, `src/**/registry.{ts,tsx}` and `type-tests/negative/**/*`. They are root-relative; absolute paths, `.` and `..` segments are rejected. Rule-specific validation also limits extensions and declaration output paths. Roots must be literal existing `workers/<name>` or `packages/<name>` directories without symlinked roots. A configured tsconfig must be an existing nonsymlink file beneath the root. Per-rule file patterns keep the same path and extension limits as individual entries. TS-277.02 is the only policy that bypasses VCS ignores, and it is limited to declaration files below a literal output directory selected by its rule include. Browser profile patterns use `*` within a directory and `**` for recursion. File eligibility and scans still respect `.ignore`, including for these declaration profiles. Other profile traversals retain native VCS and dot ignore behavior.

Profiles can combine TS-007.01 negative type fixtures, TS-231.01 registry contracts, TS-252.01 build-only package manifests, TS-277.02 published browser declarations, TS-386.02 Worker entry contracts and Partial policies. Use specific rule includes: `type-tests/negative/**/*` for TS-007.01, `package.json` for TS-252.01, and `dist/**/*.d.{ts,mts,cts}` for TS-277.02. See the [rule catalog](../../../docs/src/ast-grep/rules/index.md#project-specific-checks), including [TS-231.01](../../../docs/src/ast-grep/rules/scoped/ts-refinement-231-01.md), [TS-277.02](../../../docs/src/ast-grep/rules/scoped/ts-refinement-277-02.md) and [TS-386.02](../../../docs/src/ast-grep/rules/scoped/ts-refinement-386-02.md).

## Partial checks

Each Partial finding points to code worth reviewing. For example, a direct request JSON assertion prompts a review of payload validation. Check the schema and exercise malformed JSON and invalid fields through the Worker separately. Other findings may require compiler diagnostics, call-site inspection, or tests for runtime behavior. The manifest's `coverage` entries record the structural checks and remaining work for all 136 Partial assessments. See the [per-assessment review](../../../docs/src/ast-grep/typescript/partial.md).

All three Partial commands accept `-- --json=compact`. The 25 scoped policies share the [enrollment file](enrollments.json) with Strong. Choose a canonical rule ID, project paths and advisory severity from the [examples](examples/enrollments.json). For instance, add this entry to the `enrollments` array to review JSON assertions at one Worker boundary.

```json
{
  "rule": "ts-refinement-008-01",
  "files": ["workers/router/src/index.{ts,tsx,mts,cts}"],
  "severity": "warning"
}
```

Run `npm run ast-grep:enrollments:check` and `npm run ast-grep:partial:scoped`. Commit the configuration to share it. Removing an entry disables that policy. The runner also includes enrolled Partial policies in `npm run ast-grep:partial`. Strong lint and both search commands remain separate. The example projects are synthetic and the default list is empty.

Partial enrollment changes file selection and severity only. Names such as `job.kind`, `registry` and `Visitor` retain the spellings documented for the rule. Source policies retain the authored-source exclusions even with broad globs. TS-399.01 requires handwritten declaration patterns ending in `.d.ts`, `.d.mts` or `.d.cts` and honors VCS ignores. No Partial policy accepts an `options` object.

For a one-time preview on the canonical example paths, use the native CLI with a severity override.

```sh
./node_modules/.bin/ast-grep scan --filter '^ts-refinement-008-01(-tsx)?$' \
  --warning=ts-refinement-008-01 --warning=ts-refinement-008-01-tsx workers/example--api
```

TS-008.01, TS-346.01 and TS-385.01 share the request assertion check. TS-091.01 and TS-402.02 share the literal-switch check. TS-010.01 covers the direct exported `Promise<any>` spelling. Strong TS-133.01 covers explicit bare `any` returns. Each contiguous assertion chain through `any` or `unknown` reports its outer cast once. TS-142.01 owns direct exported initializers, and TS-158.02 covers other chains. Parentheses preserve a chain. A call starts a separate expression.

Some advisories and inventories answer different questions at the same site. For example, an overload can appear in the general overload inventory and the unary primitive-overload advisory. Use the file and range to correlate findings across commands. The Strong explicit-`any` diagnostic still applies to written tokens when reviewing overlapping Partial assertions or API contracts.

The pilot intentionally covers a finite set of written forms.

| Area | Coverage to confirm during a review |
| --- | --- |
| Worker JSON | Fetch matching uses the first runtime parameter of a method on the directly default-exported object or of a directly exported `fetch` function. The adapter check recognizes a parameter named `request` in `decode`, `decodeRequest` and `parseRequest`. Direct `JSON.parse` assertions are checked across the enrolled module. Verify binding identity and data provenance before changing the code. |
| Object and parameter relationships | The matchers compare written names within selected declarations and statement sequences. Getters, rebinding in nested blocks, aliases, and writes performed by callees require review. |
| Overloads and type reuse | Adjacent primitive overloads use the same written return type. Same-name declarations, repeated type bodies and literal companion objects can describe independent contracts. Verify the intended relationship with the compiler and callers. |
| Switch markers | The syntax check recognizes a direct marker in the default, a braced default, or immediately after the designated switch. A matching marker can still be inadequate, and a switch can be exhaustive without one. |
| Browser and declaration scopes | Browser advisories target explicit subtype names in the configured event and form modules. TS-399.01 inspects top-level imports in an enrolled handwritten global-script declaration. Verify the actual platform and packaging contracts separately. |

## Authoring and testing

1. Add a canonical rule and same-ID test. Inspect actual syntax with `./node_modules/.bin/ast-grep run --lang ts --debug-query=cst --pattern 'type Slots = { [n: number]: Item }' --stdin </dev/null`. Repeat with `--lang tsx` for paired checks.
2. Prefer direct fields and immediate relationships for keys, annotations and siblings. Use `stopBy: end` for full ancestry or subtree searches. Use ordered `all` when comparing a previously captured metavariable. Keep one-consumer predicates in local `utils` and shared predicates in [global utilities](utils/typescript/).
3. Register the check in the manifest. Include a real violation, a valid alternative and near misses in the native suite. Add project-level cases for paths, overlap and multiple matches. Never hand-edit generated TSX files.
4. Run `npm run ast-grep:sync`, then `./node_modules/.bin/ast-grep test --include-off --skip-snapshot-tests`. Inspect sample results and use `./node_modules/.bin/ast-grep test --include-off -U -f '^ts-refinement-330(-tsx)?$'` with the affected IDs to refresh snapshots. Remove snapshot entries for deleted invalid snippets, since ast-grep preserves old entries when updating. Review primary and secondary ranges in the diff before running `npm run ast-grep:check`.

Keep TypeScript angle assertions in their own `any` branches that require an explicit `kind: type_assertion` through a direct match or a required relationship. The generator removes those branches from the TSX rule and utility definitions. To tailor a TSX test, add a top-level `tsx` mapping in the canonical TypeScript suite with `omitValid` or `omitInvalid` for exact canonical snippets and `addValid` or `addInvalid` for JSX-specific cases. Test every parser variant before updating snapshots.

See the upstream [project configuration](https://ast-grep.github.io/reference/sgconfig.html), [utility rules](https://ast-grep.github.io/guide/rule-config/utility-rule.html) and [test command](https://ast-grep.github.io/reference/cli/test.html).

## Explicit single-file source edit

Run `npm run ast-grep:fix -- --project <tsconfig> --rule ts-refinement-335-04 --file <authored.ts|tsx>` to see the proposed line change and digest. Repeat the command with `--apply <digest>` to apply that exact edit. The TypeScript project must resolve to the locked compiler, check successfully, and produce identical JavaScript and declaration output. A change to the project inputs invalidates the preview.

The edit removes redundant `public` from one ordinary instance method. Keep the compiler and tool versions pinned, and finish other edits to the selected source before applying. The regular scan commands only report diagnostics. CI runs `npm run ast-grep:fix:test` in an isolated synthetic repository. [Automatic source edit decisions](../../../docs/src/ast-grep/rules/index.md#automatic-source-edits)
