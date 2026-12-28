# Poor AST-Grep

[Review index](index.md) · [Utility catalog](utilities.md) · [Structured data](review.json)

**12 original headings · 29 subrules**

See the [implementation routing](poor-routing.json) for each assessment's verification and limitations. The [TypeScript Worker refinement skill](https://github.com/skyjaflaum/dev/blob/main/.agents/skills/typescript-worker-refinement/SKILL.md) links to project recipes. Run `npm run type-refinement:check` to verify the routing and synthetic fixtures. Run `npm run type-refinement:review -- --project <tsconfig>` for the opt-in TS-133.02 advisory.

The [reviewed obligations](https://github.com/skyjaflaum/dev/blob/main/scripts/type-refinement/obligations.mjs) specify routes, deliveries, helpers, recipe anchors and required tests independently of the routing inventory. When an approved obligation changes, update both records and the corresponding tests. Prefix required test names with a stable `[id]` in the assigned file. Each must pass exactly once. The fixture harness uses exact diagnostic markers and rejects native suppression directives. The separate `npm run ast-grep:check` verifies generated output and integration behavior. Synthetic results leave real consumer and deployed behavior unverified.

Use a compiler, type-aware linter, package inspection or test to answer the underlying question. A local pattern alone has weak diagnostic value. All matchers, severities and edits are design projections. Examples include fragments and review scenarios. A preferred example illustrates a direction and only constitutes a proposed edit where the capability is marked conditional or recommended.

| ID and assessment | Disposition | Role |
| --- | --- | --- |
| [TS-007](poor.md#ts-007) Test your types (especially the complex ones) | External check | Original |
| [TS-012](poor.md#ts-012) Configure tsconfig.json for React, Node, or library development | External check | Original |
| [TS-025](poor.md#ts-025) Use Different Variables for Different Types | External check | Original |
| [TS-118.01](poor.md#ts-118-01) Type regression and editor behavior | External check | Subrule |
| [TS-133.02](poor.md#ts-133-02) Inferred any returns | External check | Subrule |
| [TS-147.03](poor.md#ts-147-03) Return-only generic parameters | External check | Subrule |
| [TS-153.03](poor.md#ts-153-03) Augmentation scope and absent values | External check | Subrule |
| [TS-158.04](poor.md#ts-158-04) Unchecked indexed reads | External check | Subrule |
| [TS-158.05](poor.md#ts-158-05) Override compatibility | External check | Subrule |
| [TS-158.06](poor.md#ts-158-06) Optional property semantics | External check | Subrule |
| [TS-165](poor.md#ts-165) Track Your Type Coverage to Prevent Regressions in Type Safety | External check | Original |
| [TS-198](poor.md#ts-198) Write Tests for Your Types | External check | Original |
| [TS-198.01](poor.md#ts-198-01) Callback parameter and receiver inference | External check | Subrule |
| [TS-204.02](poor.md#ts-204-02) Public type display regression tests | External check | Subrule |
| [TS-214.01](poor.md#ts-214-01) Check generated files in CI | External check | Subrule |
| [TS-220.04](poor.md#ts-220-04) Check combinations with template literal types | External check | Subrule |
| [TS-236.01](poor.md#ts-236-01) Derive argument lists with conditional types | External check | Subrule |
| [TS-241.01](poor.md#ts-241-01) Exact optional never | External check | Subrule |
| [TS-252.02](poor.md#ts-252-02) Use the project compiler in commands | External check | Subrule |
| [TS-257](poor.md#ts-257) Understand the Three Versions Involved in Type Declarations | External check | Original |
| [TS-257.01](poor.md#ts-257-01) Review companion types with dependency upgrades | External check | Subrule |
| [TS-277.01](poor.md#ts-277-01) Consumer dependency check | External check | Subrule |
| [TS-282.02](poor.md#ts-282-02) Runtime and overload agreement | External check | Subrule |
| [TS-298](poor.md#ts-298) Distinguish Excess Property Checking from Type Checking | External check | Original |
| [TS-298.01](poor.md#ts-298-01) Weak option types | External check | Subrule |
| [TS-335.05](poor.md#ts-335-05) Legacy decorator mode | External check | Subrule |
| [TS-340](poor.md#ts-340) Use Source Maps to Debug TypeScript | External check | Original |
| [TS-340.01](poor.md#ts-340-01) Node debugging | External check | Subrule |
| [TS-340.02](poor.md#ts-340-02) Source map publication | External check | Subrule |
| [TS-358](poor.md#ts-358) Create an Accurate Model of Your Environment | External check | Original |
| [TS-358.01](poor.md#ts-358-01) Page-provided globals | External check | Subrule |
| [TS-358.02](poor.md#ts-358-02) Declaration and runtime versions | External check | Subrule |
| [TS-358.03](poor.md#ts-358-03) Distinct compiler projects | External check | Subrule |
| [TS-370](poor.md#ts-370) Pay Attention to Compiler Performance | External check | Original |
| [TS-370.01](poor.md#ts-370-01) Separate type checking from bundling | External check | Subrule |
| [TS-370.02](poor.md#ts-370-02) Audit the compiler file set | External check | Subrule |
| [TS-370.03](poor.md#ts-370-03) Reuse compiler work between runs | External check | Subrule |
| [TS-370.04](poor.md#ts-370-04) Review expensive unions | External check | Subrule |
| [TS-370.06](poor.md#ts-370-06) Annotate expensive inferred return types | External check | Subrule |
| [TS-388](poor.md#ts-388) Missing or Conflicting Type Arguments | External check | Original |
| [TS-394](poor.md#ts-394) Using Declaration Files | External check | Original |

<a id="ts-007"></a>

## TS-007 · Test your types (especially the complex ones)

**Poor AST-Grep → Poor AST-Grep** · High confidence · Sol A (Poor AST-Grep) · Sol B (Poor AST-Grep)

**Assessed separately**

- [TS-007.01](strong.md#ts-007-01) Suppression in negative type tests · Strong AST-Grep

**Decision** · Compile positive and focused negative fixtures to verify inference and rejection. A separate lint can find the written suppression directive in adopted negative-test paths, while the compiler determines whether and why the test fails.

**Better check** · Compile positive and negative examples for public and complex type contracts.

**How to apply it** · Use a dedicated noEmit compiler project for fixtures with representative inference cases and specific expected failures. Keep negative lines focused so unrelated diagnostics cannot silently satisfy them.

**Limits** · AST matching cannot see inferred types or confirm that an expected error occurs. An expected-error directive proves only that some diagnostic occurred on its target line.

- **Rule types** · Atomic, Relational, Composite, Utility N/A
- **Lint** · No · External check
- **Edits** · Manual review · `rewrite` no · `transform` no · `transform.rewrite` no · `fix` no

**Review** · A generic router type has a happy-path call but no fixture for a mismatched path parameter.

**Preferred** · Compile a valid route invocation and an expected-error case with a wrong parameter type.

**Edge case** · A misspelled helper in the negative case can produce a diagnostic even if the router type has regressed.

[Type tests](https://vitest.dev/guide/testing-types.html)

<a id="ts-012"></a>

## TS-012 · Configure tsconfig.json for React, Node, or library development

**Poor AST-Grep → Poor AST-Grep** · High confidence · Sol A (Poor AST-Grep) · Sol B (Poor AST-Grep)

**Decision** · Inspect the effective configuration and verify each package with its normal build and host types. A library also needs a consumer import check against its published declarations and package exports.

**Better check** · Check each TypeScript project against its actual host and distribution path.

**How to apply it** · Inspect effective options with tsc --showConfig -p for each project. Type-check with its actual React, Node or Worker environment types and run the intended build. For a published library, check declaration output and compile a consumer import through the package exports.

**Limits** · Explicit JSON options do not reveal the effective inherited configuration, the bundler's transformations or the runtime's capabilities.

- **Rule types** · Atomic, Relational, Composite, Utility N/A
- **Lint** · No · External check
- **Edits** · Manual review · `rewrite` no · `transform` no · `transform.rewrite` no · `fix` no

**Review** · A shared config adds Node globals to a Worker and makes a Node-only API appear available.

**Preferred** · Use per-target configs with the intended host types and run each target's type check and normal build.

**Edge case** · A bundler may implement JSX or module resolution differently from a standalone tsc emit.

[Workers types](https://developers.cloudflare.com/workers/languages/typescript/) · [TypeScript compiler options](https://www.typescriptlang.org/docs/handbook/compiler-options.html)

<a id="ts-025"></a>

## TS-025 · Use Different Variables for Different Types

**Poor AST-Grep → Poor AST-Grep** · High confidence · Sol A (Poor AST-Grep) · Sol B (Poor AST-Grep)

**Decision** · Use the checker to inspect assignments to the same binding and review whether the value has changed representation. A narrow type already rejects incompatible writes, and a union can intentionally model state transitions.

**Better check** · Use a separate name when a value changes its representation or responsibility. Keep one binding for updates within one conceptual domain.

**How to apply it** · Use the TypeScript checker to inspect the binding's declaration and assignment sites when a wide annotation hides a change of representation. Review what each occurrence stands for.

**Limits** · The compiler already rejects incompatible assignments to narrow types. A union can intentionally represent states, and flow refinement can change the type seen at a use.

- **Rule types** · Atomic, Relational, Composite, Utility N/A
- **Lint** · No · External check
- **Edits** · Manual review · `rewrite` no · `transform` no · `transform.rewrite` no · `fix` no

**Review**

````
let target: string | URL = request.url
target = new URL(target)
logPath(target.pathname)
````

**Preferred**

````
const rawTarget = request.url
const targetUrl = new URL(rawTarget)
logPath(targetUrl.pathname)
````

**Edge case** · A status variable legitimately moves from 'queued' to 'done'.

<details>
<summary>Supporting guidance and routing (2)</summary>

- L27 · External check · While a variable’s value can change, its type generally does not.
- L28 · External check · To avoid confusion, both for human readers and for the type checker, avoid reusing variables for differently typed values.

</details>

[Typed linting](https://typescript-eslint.io/getting-started/typed-linting/) · [Narrowing](https://www.typescriptlang.org/docs/handbook/2/narrowing.html)

<a id="ts-118-01"></a>

## TS-118.01 · Type regression and editor behavior

**Subrule of** [TS-118](needs-skill.md#ts-118) Prefer Imprecise Types to Inaccurate Types · High confidence

**Better check** · As type complexity grows, verify inference, useful diagnostics and completions at representative call sites.

**How to apply it** · Add positive and expected-error type cases to the compiler check. Inspect hover, completions and errors in the language service. Exercise runtime fixtures when precision depends on a parser.

**Limits** · A source matcher cannot judge diagnostic quality, inferred types or input validity.

- **Rule types** · Atomic, Relational, Composite, Utility N/A
- **Lint** · No · External check
- **Edits** · Manual review · `rewrite` no · `transform` no · `transform.rewrite` no · `fix` no

**Review** · Ship a conditional event type after checking only that its declaration compiles.

**Preferred** · Check a valid call, a rejected event, narrowed completion items and parser behavior for an invalid discriminator.

**Edge case** · Inference may differ in a consumer with a different supported TypeScript version or compiler configuration.

[Type tests](https://vitest.dev/guide/testing-types.html)

<a id="ts-133-02"></a>

## TS-133.02 · Inferred any returns

**Subrule of** [TS-133](partial.md#ts-133) Use the Narrowest Possible Scope for any Types · High confidence

**Better check** · Check the resolved return type where a declaration omits or aliases the annotation.

**How to apply it** · Select a leaf config in a Worker or shared package with explicit compiler options, inputs or inheritance. Empty objects and package manifests are rejected. The advisory checks bare resolved `any` and one native Promise fulfillment level after the configured program passes diagnostics. See [project selection and controls](https://github.com/skyjaflaum/dev/blob/main/.agents/skills/typescript-worker-refinement/references/contracts.md#resolved-any-returns).

**Limits** · Syntax misses calls to any-returning functions and propagation through aliases. noImplicitAny alone does not catch an inferred any from an explicitly any-typed dependency.

- **Rule types** · Atomic, Relational, Composite, Utility N/A
- **Lint** · No · External check
- **Edits** · Manual review · `rewrite` no · `transform` no · `transform.rewrite` no · `fix` no

**Review** · ` const decode = (text: string) => JSON.parse(text) `

**Preferred** · ` const decode = (text: string): unknown => JSON.parse(text) `

**Edge case** · An any-valued field inside an otherwise typed returned object needs a separate boundary review.

[Typed linting](https://typescript-eslint.io/getting-started/typed-linting/)

<a id="ts-147-03"></a>

## TS-147.03 · Return-only generic parameters

**Subrule of** [TS-147](partial.md#ts-147) Use unknown Instead of any for Values with an Unknown Type · High confidence

**Better check** · Review generics that let callers choose a result type without supplying evidence for it.

**How to apply it** · Use type-aware `no-unnecessary-type-parameters` and review whether an input, decoder or schema determines the result. The optional [zero-argument candidate search](../rules/search/ts-refinement-176-01.md) misses return-only generics with unrelated parameters. Review those signatures separately.

**Limits** · Text counting misses indirect constraints and nested types and can report legitimate contracts. Multiple written uses do not make an unchecked cast safe.

- **Rule types** · Atomic, Relational, Composite, Utility N/A
- **Lint** · No · External check
- **Edits** · Manual review · `rewrite` no · `transform` no · `transform.rewrite` no · `fix` no

**Review** · ` function decode<T>(raw: string): T { return JSON.parse(raw) } `

**Preferred** · ` function decode<T>(raw: string, parse: (value: unknown) => T): T { return parse(JSON.parse(raw)) } `

**Edge case** · A type parameter can be valid when a decoder registry indexed by a typed key determines the result.

[Typed linting](https://typescript-eslint.io/getting-started/typed-linting/) · [Narrowing](https://www.typescriptlang.org/docs/handbook/2/narrowing.html)

<a id="ts-153-03"></a>

## TS-153.03 · Augmentation scope and absent values

**Subrule of** [TS-153](partial.md#ts-153) Prefer Type-Safe Approaches to Monkey Patching · High confidence

**Better check** · Expose an augmentation only to intended consumers and represent extensions that may be missing at runtime.

**How to apply it** · Check the TypeScript program and module or global augmentation scope. With strictNullChecks, type-check a consumer that handles undefined, then exercise startup paths with and without the extension.

**Limits** · Declaration merging changes the compiler view. Runtime installation depends on host, configuration and load order.

- **Rule types** · Atomic, Relational, Composite, Utility N/A
- **Lint** · No · External check
- **Edits** · Manual review · `rewrite` no · `transform` no · `transform.rewrite` no · `fix` no

**Review** · ` declare global { var debugHook: DebugHook } when only some runtimes install the hook. `

**Preferred** · ` declare global { var debugHook: DebugHook | undefined } in a module, with globalThis.debugHook?.() at use. `

**Edge case** · A required extension can be accurate when the host guarantees initialization before any consumer runs.

[Declaration merging](https://www.typescriptlang.org/docs/handbook/declaration-merging.html)

<a id="ts-158-04"></a>

## TS-158.04 · Unchecked indexed reads

**Subrule of** [TS-158](partial.md#ts-158) Avoid Soundness Traps · High confidence

**Better check** · Handle misses for open-ended dictionary and array reads.

**How to apply it** · Compile with noUncheckedIndexedAccess where the project can adopt it, then check undefined paths for keys and indexes that come from external input.

**Limits** · The checker knows declared bounds and key types. Looking for bracket syntax alone would also select safe tuple indexes and writes.

- **Rule types** · Atomic, Relational, Composite, Utility N/A
- **Lint** · No · External check
- **Edits** · Manual review · `rewrite` no · `transform` no · `transform.rewrite` no · `fix` no

**Review**

````
const user = users[id]
return user.name
````

**Preferred**

````
const user = users[id]
return user?.name ?? 'unknown'
````

**Edge case** · A fixed tuple slot known to exist needs no missing-value branch.

[Typed linting](https://typescript-eslint.io/getting-started/typed-linting/) · [TypeScript compiler options](https://www.typescriptlang.org/docs/handbook/compiler-options.html) · [Optional property semantics](https://www.typescriptlang.org/tsconfig/exactOptionalPropertyTypes.html)

<a id="ts-158-05"></a>

## TS-158.05 · Override compatibility

**Subrule of** [TS-158](partial.md#ts-158) Avoid Soundness Traps · High confidence

**Better check** · Check that overrides honor the parent method contract and all calls permitted through the base type.

**How to apply it** · Compile with noImplicitOverride if adopted to catch mistaken override intent and renamed methods. Exercise valid base-typed inputs against child implementations, including wider input cases.

**Limits** · The flag checks override declarations. TypeScript permits some unsafe method parameter narrowing through method bivariance.

- **Rule types** · Atomic, Relational, Composite, Utility N/A
- **Lint** · No · External check
- **Edits** · Manual review · `rewrite` no · `transform` no · `transform.rewrite` no · `fix` no

**Review** · A child handle(string) replaces a parent handle(string \| number) and calls trim unconditionally.

**Preferred** · A child handle(string \| number) handles both base cases before using string methods.

**Edge case** · An override can preserve the entire signature and still violate a behavioral precondition.

[Typed linting](https://typescript-eslint.io/getting-started/typed-linting/) · [TypeScript compiler options](https://www.typescriptlang.org/docs/handbook/compiler-options.html) · [Optional property semantics](https://www.typescriptlang.org/tsconfig/exactOptionalPropertyTypes.html)

<a id="ts-158-06"></a>

## TS-158.06 · Optional property semantics

**Subrule of** [TS-158](partial.md#ts-158) Avoid Soundness Traps · High confidence

**Better check** · Specify whether an optional property can be absent or present with undefined, then use a guard appropriate to that contract.

**How to apply it** · Check with strictNullChecks and exactOptionalPropertyTypes where adopted. Exercise absent, present and explicitly undefined values when the input format supports all three.

**Limits** · The optional marker gives no evidence about runtime values admitted by a parser or external object.

- **Rule types** · Atomic, Relational, Composite, Utility N/A
- **Lint** · No · External check
- **Edits** · Manual review · `rewrite` no · `transform` no · `transform.rewrite` no · `fix` no

**Review** · With Flag = { enabled?: boolean }, send { enabled: undefined } to represent omission.

**Preferred** · For Flag, omit enabled to represent omission. Include undefined in its value type if explicitly allowed.

**Edge case** · A presence check can succeed for an explicitly undefined value when the contract permits it.

[Typed linting](https://typescript-eslint.io/getting-started/typed-linting/) · [TypeScript compiler options](https://www.typescriptlang.org/docs/handbook/compiler-options.html) · [Optional property semantics](https://www.typescriptlang.org/tsconfig/exactOptionalPropertyTypes.html)

<a id="ts-165"></a>

## TS-165 · Track Your Type Coverage to Prevent Regressions in Type Safety

**Poor AST-Grep → Poor AST-Grep** · High confidence · Sol A (Poor AST-Grep) · Sol B (Poor AST-Grep)

**Decision** · A compiler-backed coverage baseline can include any flowing from declarations and inference. Keep compiler settings and exclusions stable when comparing results, and verify runtime contracts separately.

**Better check** · Measure type coverage with the compiler program and gate regressions against a baseline when adopted.

**How to apply it** · Run type-coverage with the project's effective tsconfig. Inspect reported locations and ratchet the chosen threshold after deliberate improvements.

**Limits** · Explicit any counts miss values inherited from package declarations. Coverage can improve without runtime contracts improving and depends on exclusions and tool settings.

- **Rule types** · Atomic, Relational, Composite, Utility N/A
- **Lint** · No · External check
- **Edits** · Manual review · `rewrite` no · `transform` no · `transform.rewrite` no · `fix` no

**Review** · noImplicitAny passes while an external client still propagates an any response.

**Preferred** · Track coverage and narrow the client response to unknown until validated.

**Edge case** · A generated declaration can deliberately expose any and may warrant a documented baseline exception.

<details>
<summary>Supporting guidance and routing (2)</summary>

- L167 · External check · Even with noImplicitAny set, any types can make their way into your code either through explicit anys or third-party type declarations (@types).
- L168 · External check · Consider tracking how well-typed your program is using a tool like type-coverage. This will encourage you to revisit decisions about using any and increase type safety over time.

</details>

[Typed linting](https://typescript-eslint.io/getting-started/typed-linting/) · [TypeScript compiler options](https://www.typescriptlang.org/docs/handbook/compiler-options.html)

<a id="ts-198"></a>

## TS-198 · Write Tests for Your Types

**Poor AST-Grep → Poor AST-Grep** · High confidence · Sol A (Poor AST-Grep) · Sol B (Poor AST-Grep)

**Assessed separately**

- [TS-198.01](poor.md#ts-198-01) Callback parameter and receiver inference · Poor AST-Grep
- [TS-198.02](needs-skill.md#ts-198-02) Type testing tools · Needs SKILL

**Decision** · Compiler-backed fixtures distinguish exact inferred types from directional assignability. Exercise callback and receiver inference through real unannotated client calls and choose the package’s supported test harness.

**Better check** · Use the project's established type-test runner to check exact types, directional assignability and intended compiler errors.

**How to apply it** · Use Vitest or expect-type for owned APIs, or dtslint where the DefinitelyTyped package uses it. Pick an equality or assignability assertion according to the API claim.

**Limits** · A one-way compatibility check can pass after inference has lost precision, especially for function parameters. Ordinary runtime assertions do not compare types.

- **Rule types** · Atomic, Relational, Composite, Utility N/A
- **Lint** · No · External check
- **Edits** · Manual review · `rewrite` no · `transform` no · `transform.rewrite` no · `fix` no

**Review** · ` expectTypeOf<Callback>().toMatchTypeOf<(value: string) => void>() when Callback is supposed to accept string | number. `

**Preferred** · ` expectTypeOf<Callback>().toEqualTypeOf<(value: string | number) => void>() `

**Edge case** · Use assignability when the contract promises compatibility and permits wider input types.

<details>
<summary>Supporting guidance and routing (4)</summary>

- L200 · External check · When testing types, be aware of the difference between equality and assignability, particularly for function types.
- L201 · External check · [TS-198.01](poor.md#ts-198-01) · For functions that use callbacks, test the inferred types of the callback parameters. Don’t forget to test the type of this if it’s part of your API.
- L202 · SKILL only · [TS-198.02](needs-skill.md#ts-198-02) · Avoid writing your own type testing code. Use one of the standard tools instead.
- L203 · SKILL only · [TS-198.02](needs-skill.md#ts-198-02) · For code on DefinitelyTyped, use dtslint. For your own code, use vitest, expect-type, or the Type Challenges approach. If you want to test type display, use eslint-plugin-expect-type.

</details>

[Type tests](https://vitest.dev/guide/testing-types.html)

<a id="ts-198-01"></a>

## TS-198.01 · Callback parameter and receiver inference

**Subrule of** [TS-198](poor.md#ts-198) Write Tests for Your Types · High confidence

**Better check** · Test what users actually infer for contextual callback parameters and for this when the API provides a receiver.

**How to apply it** · Call the API in a compiler-checked type test with an unannotated ordinary function and use equality assertions inside it. Exercise different overloads that infer different types.

**Limits** · An explicit parameter annotation can hide lost inference. Arrow functions capture lexical this.

- **Rule types** · Atomic, Relational, Composite, Utility N/A
- **Lint** · No · External check
- **Edits** · Manual review · `rewrite` no · `transform` no · `transform.rewrite` no · `fix` no

**Review** · ` wire((event: ErrorEvent) => { expectTypeOf(event).toEqualTypeOf<ErrorEvent>() }) `

**Preferred** · ` wire(function (event) { expectTypeOf(event).toEqualTypeOf<ErrorEvent>(); expectTypeOf(this).toEqualTypeOf<WebSocket>() }) `

**Edge case** · If the API has no receiver contract, an arrow callback can still be the right fixture for parameter inference.

[Type tests](https://vitest.dev/guide/testing-types.html)

<a id="ts-204-02"></a>

## TS-204.02 · Public type display regression tests

**Subrule of** [TS-204](needs-skill.md#ts-204) Pay Attention to How Types Display · High confidence

**Better check** · Verify display separately for APIs whose readability depends on how the compiler renders a type.

**How to apply it** · Use an established display assertion such as eslint-plugin-expect-type where adopted. Pin the compiler configuration and check representative generic instantiations and meaningful special cases alongside semantic type tests.

**Limits** · Compiler changes can alter harmless display text even when two types are equal. Generic casing and display decisions are invisible to an AST matcher.

- **Rule types** · Atomic, Relational, Composite, Utility N/A
- **Lint** · No · External check
- **Edits** · Manual review · `rewrite` no · `transform` no · `transform.rewrite` no · `fix` no

**Review** · Only checking equality of an intersection after an edit that should expose its actual fields.

**Preferred** · Compare the QuickInfo display of an inferred result with a fixture showing the expected fields, while retaining equality checks.

**Edge case** · A TypeScript upgrade can legitimately change union member order or alias presentation.

[Type tests](https://vitest.dev/guide/testing-types.html)

<a id="ts-214-01"></a>

## TS-214.01 · Check generated files in CI

**Subrule of** [TS-214](needs-skill.md#ts-214) Consider Codegen as an Alternative to Complex Types · High confidence

**Better check** · Verify that committed generated files match fresh generator output.

**How to apply it** · Run the project generator in a clean checkout. Check HEAD for tracked diffs under the generated paths and check those paths for unexpected untracked files.

**Limits** · Shell or workflow syntax cannot show whether the invoked command ran successfully or the output is deterministic.

- **Rule types** · Atomic, Relational, Composite, Utility N/A
- **Lint** · No · External check
- **Edits** · Manual review · `rewrite` no · `transform` no · `transform.rewrite` no · `fix` no

**Review** · An endpoint schema changes and CI accepts the old generated endpoint declarations.

**Preferred** · CI regenerates the declarations and fails on the stale file or a new untracked output.

**Edge case** · A timestamp in generated output causes a diff even when the schema is unchanged.

[TypeScript compiler options](https://www.typescriptlang.org/docs/handbook/compiler-options.html)

<a id="ts-220-04"></a>

## TS-220.04 · Check combinations with template literal types

**Subrule of** [TS-220](partial.md#ts-220) Use Never Types to Perform Exhaustiveness Checking · High confidence

**Better check** · Use a template-literal key union when independent finite dimensions form a full Cartesian product.

**How to apply it** · Interpolate Region and Mode in a template-literal type separated by a colon. Type the lookup as Record&lt;Key, Handler&gt; or use satisfies, and type-check the project.

**Limits** · Types must resolve to finite literal unions. Where some pairs are invalid, encode the allowed pairs before checking coverage.

- **Rule types** · Atomic, Relational, Composite, Utility N/A
- **Lint** · No · External check
- **Edits** · Manual review · `rewrite` no · `transform` no · `transform.rewrite` no · `fix` no

**Review** · A lookup with Record&lt;string, Handler&gt; omits the us:write handler.

**Preferred** · A lookup checked against Record&lt;Key, Handler&gt; supplies all region and mode pairs.

**Edge case** · Some regions are read-only. Requiring their write handlers creates unreachable entries.

[Narrowing](https://www.typescriptlang.org/docs/handbook/2/narrowing.html) · [Exhaustive switches](https://typescript-eslint.io/rules/switch-exhaustiveness-check/)

<a id="ts-236-01"></a>

## TS-236.01 · Derive argument lists with conditional types

**Subrule of** [TS-236](partial.md#ts-236) Use Rest Parameters and Tuple Types to Model Variadic Functions · High confidence

**Better check** · Use a conditional rest tuple when a generic argument determines the length or element types of the remaining arguments.

**How to apply it** · Define an Args&lt;T&gt; mapping, use it as a rest type, and type-check representative valid and invalid calls. Include a caller with a union type argument when the API supports that use.

**Limits** · Conditional types can distribute over unions. Separate generic parameters can lose correlation when an argument is already union-typed.

- **Rule types** · Atomic, Relational, Composite, Utility N/A
- **Lint** · No · External check
- **Edits** · Manual review · `rewrite` no · `transform` no · `transform.rewrite` no · `fix` no

**Review** · ` write<T>(mode: T, ...args: unknown[]) accepts the wrong arity for mode. `

**Preferred** · Constrain T and use ...args: Args&lt;T&gt; so write('remove', id) and write('put', id, data) are checked.

**Edge case** · A union-typed mode may need a union of complete tuples to preserve its correlation with arguments.

[Type tests](https://vitest.dev/guide/testing-types.html) · [Functions and generics](https://www.typescriptlang.org/docs/handbook/2/functions.html) · [Conditional types](https://www.typescriptlang.org/docs/handbook/2/conditional-types.html#distributive-conditional-types)

<a id="ts-241-01"></a>

## TS-241.01 · Exact optional never

**Subrule of** [TS-241](needs-skill.md#ts-241) Use Optional Never Properties to Model Exclusive Or · High confidence

**Better check** · If a forbidden key must be absent, check exactOptionalPropertyTypes in the consuming configuration and validate key presence at runtime.

**How to apply it** · Compile an example which supplies the opposing key as undefined using the effective consumer configuration.

**Limits** · The same optional never declaration admits explicit undefined with non-exact optional properties.

- **Rule types** · Atomic, Relational, Composite, Utility N/A
- **Lint** · No · External check
- **Edits** · Manual review · `rewrite` no · `transform` no · `transform.rewrite` no · `fix` no

**Review** · Accept { url: '/config', bytes: undefined } where presence of bytes is forbidden.

**Preferred** · Compile that input as an expected error with exactOptionalPropertyTypes enabled and reject it at an external boundary.

**Edge case** · Published declaration files are interpreted under the consumer's compiler options.

[Type tests](https://vitest.dev/guide/testing-types.html) · [Optional property semantics](https://www.typescriptlang.org/tsconfig/exactOptionalPropertyTypes.html)

<a id="ts-252-02"></a>

## TS-252.02 · Use the project compiler in commands

**Subrule of** [TS-252](partial.md#ts-252) Put TypeScript and @types in devDependencies · High confidence

**Better check** · Use the project-installed compiler so local and CI commands resolve the version selected by the project.

**How to apply it** · Install from the lockfile in a clean environment and run the project type-check script without a global TypeScript install. Verify the resolved compiler version when diagnosing drift.

**Limits** · A bare tsc can resolve locally inside a package script and globally in an interactive shell. Command text alone cannot distinguish them.

- **Rule types** · Atomic, Relational, Composite, Utility N/A
- **Lint** · No · External check
- **Edits** · Manual review · `rewrite` no · `transform` no · `transform.rewrite` no · `fix` no

**Review** · CI assumes a global tsc and local runs use whichever version is on PATH.

**Preferred** · A package script runs tsc --noEmit after the project's locked dev dependencies are installed.

**Edge case** · A workspace can intentionally share a root-installed compiler across member scripts.

[Workers types](https://developers.cloudflare.com/workers/languages/typescript/) · [Publishing declarations](https://www.typescriptlang.org/docs/handbook/declaration-files/publishing.html)

<a id="ts-257"></a>

## TS-257 · Understand the Three Versions Involved in Type Declarations

**Poor AST-Grep → Poor AST-Grep** · Medium confidence · Sol A (Poor AST-Grep) · Sol B (Needs SKILL)

**Assessed separately**

- [TS-257.01](poor.md#ts-257-01) Review companion types with dependency upgrades · Poor AST-Grep
- [TS-257.02](needs-skill.md#ts-257-02) Choose where declarations ship · Needs SKILL

**Decision** · Resolve the runtime library, its declarations, and the compiler before diagnosing a mismatch. Check for bundled types after an upgrade, and choose declaration ownership based on the release process and supported consumer entry points.

**Better check** · Track the runtime library, declaration package and TypeScript compiler as a compatibility set.

**How to apply it** · Inspect resolved versions in the lockfile and the first failing declaration. A missing new method suggests older types, while a declaration syntax error can indicate an older compiler.

**Limits** · Version strings alone say little about compatible APIs. Resolver selection and package export conditions can also change the loaded declaration.

- **Rule types** · Atomic, Relational, Composite, Utility N/A
- **Lint** · No · External check
- **Edits** · Manual review · `rewrite` no · `transform` no · `transform.rewrite` no · `fix` no

**Review** · An application assumes a declaration parser error means the runtime dependency is broken.

**Preferred** · The project isolates the declaration syntax error and checks whether its pinned TypeScript supports that syntax.

**Edge case** · Duplicate declaration versions or a changed module-resolution mode can mimic version drift.

<details>
<summary>Supporting guidance and routing (4)</summary>

- L259 · External check · There are three versions involved in an @types dependency: the library version, the @types version, and the TypeScript version.
- L260 · External check · Recognize the symptoms of different types of version mismatch.
- L261 · External check · [TS-257.01](poor.md#ts-257-01) · If you update a library, make sure you update the corresponding @types.
- L262 · SKILL only · [TS-257.02](needs-skill.md#ts-257-02) · Understand the pros and cons of bundling types versus publishing them on DefinitelyTyped. Prefer bundling types if your library is written in TypeScript, and DefinitelyTyped if it is not.

</details>

[TypeScript compiler options](https://www.typescriptlang.org/docs/handbook/compiler-options.html) · [Publishing declarations](https://www.typescriptlang.org/docs/handbook/declaration-files/publishing.html)

<a id="ts-257-01"></a>

## TS-257.01 · Review companion types with dependency upgrades

**Subrule of** [TS-257](poor.md#ts-257) Understand the Three Versions Involved in Type Declarations · High confidence

**Better check** · When updating a library, review and update its companion @types package as compatibility requires.

**How to apply it** · Inspect whether the new library ships types, then review the resolved library and declaration versions together and compile the affected imports.

**Limits** · The version numbers need not be identical. Package aliases, workspaces and transitive versions require lockfile resolution.

- **Rule types** · Atomic, Relational, Composite, Utility N/A
- **Lint** · No · External check
- **Edits** · Manual review · `rewrite` no · `transform` no · `transform.rewrite` no · `fix` no

**Review** · The library is upgraded and code still compiles against a removed method from an old declaration package.

**Preferred** · The upgrade changes the resolved declaration package to a compatible release and type-checks the changed calls.

**Edge case** · If the new library ships declarations, remove obsolete companion types after verifying resolver behavior.

[TypeScript compiler options](https://www.typescriptlang.org/docs/handbook/compiler-options.html) · [Publishing declarations](https://www.typescriptlang.org/docs/handbook/declaration-files/publishing.html)

<a id="ts-277-01"></a>

## TS-277.01 · Consumer dependency check

**Subrule of** [TS-277](needs-skill.md#ts-277) Mirror Types to Sever Dependencies · High confidence

**Better check** · Verify the package consumed by JavaScript and web clients without accidental Node or ambient @types dependencies.

**How to apply it** · Inspect the packed manifest and emitted declarations. Compile a minimal consumer using the package's declared dependencies and intended web TypeScript libraries. Check the JavaScript import under the supported runtime configuration.

**Limits** · Inference, re-exports and ambient declarations can introduce dependencies absent from source syntax. Runtime imports and type imports affect consumers differently.

- **Rule types** · Atomic, Relational, Composite, Utility N/A
- **Lint** · No · External check
- **Edits** · Manual review · `rewrite` no · `transform` no · `transform.rewrite` no · `fix` no

**Review** · A published cache function's declaration uses NodeJS.Timeout through an inferred return.

**Preferred** · The declaration exposes cancel(): void and keeps the timer handle internal.

**Edge case** · An explicitly Node-only entry point can legitimately require Node declarations.

[Publishing declarations](https://www.typescriptlang.org/docs/handbook/declaration-files/publishing.html)

<a id="ts-282-02"></a>

## TS-282.02 · Runtime and overload agreement

**Subrule of** [TS-282](needs-skill.md#ts-282) Use Module Augmentation to Improve Types · High confidence

**Better check** · Verify augmented overloads against the deployed implementation, including argument-dependent branches and failures.

**How to apply it** · Compile representative consumers against the original and augmented types. Exercise those argument variants against the installed implementation and compare results with declared return types.

**Limits** · Declaration merging can be valid TypeScript while claiming return values or exceptions the runtime never produces.

- **Rule types** · Atomic, Relational, Composite, Utility N/A
- **Lint** · No · External check
- **Edits** · Manual review · `rewrite` no · `transform` no · `transform.rewrite` no · `fix` no

**Review** · An added read overload promises string when a missing record actually returns null.

**Preferred** · The overload returns string \| null and both cases are covered by a contract test.

**Edge case** · Identical parameter lists with competing return types may select an unexpected overload.

[Declaration merging](https://www.typescriptlang.org/docs/handbook/declaration-merging.html)

<a id="ts-298"></a>

## TS-298 · Distinguish Excess Property Checking from Type Checking

**Poor AST-Grep → Poor AST-Grep** · High confidence · Sol A (Poor AST-Grep) · Sol B (Poor AST-Grep)

**Assessed separately**

- [TS-298.01](poor.md#ts-298-01) Weak option types · Poor AST-Grep

**Decision** · Only the compiler can establish the target type and freshness needed for excess-property checking. Use a separate variable-based example for weak-type overlap, including an empty source and a source sharing one compatible property.

**Better check** · Use fresh object literals against known target types to catch unexpected fields. Understand that TypeScript's structural assignability can accept extra fields on intermediate values.

**How to apply it** · Compile examples under the project's config and compare a literal typed at definition or used with `satisfies` to assigning an already inferred variable. Check both negative and positive cases.

**Limits** · Compiler checks depend on contextual types, spreads, unions and index signatures. The presence of an object literal alone cannot establish what will be rejected.

- **Rule types** · Atomic, Relational, Composite, Utility N/A
- **Lint** · No · External check
- **Edits** · Manual review · `rewrite` no · `transform` no · `transform.rewrite` no · `fix` no

**Review**

````
const options = { retries: 2, retrise: 3 }
start(options)
````

**Preferred**

````
const options = { retries: 2 } satisfies RetryOptions
start(options)
````

**Edge case** · An index signature can permit unexpected fields, and excess fields introduced by a spread can evade the check.

<details>
<summary>Supporting guidance and routing (4)</summary>

- L300 · External check · When you assign an object literal to a variable with a known type or pass it as an argument to a function, it undergoes excess property checking.
- L301 · External check · Excess property checking is an effective way to find errors, but it is distinct from the usual structural assignability checks done by the TypeScript type checker. Conflating these processes will make it harder for you to build a mental model of assignability. TypeScript types are not “closed” (Item 4).
- L302 · External check · Be aware of the limits of excess property checking: introducing an intermediate variable will remove these checks.
- L303 · External check · [TS-298.01](poor.md#ts-298-01) · A “weak type” is an object type with only optional properties. For these types, assignability checks require at least one matching property.

</details>

[Typed linting](https://typescript-eslint.io/getting-started/typed-linting/)

<a id="ts-298-01"></a>

## TS-298.01 · Weak option types

**Subrule of** [TS-298](poor.md#ts-298) Distinguish Excess Property Checking from Type Checking · High confidence

**Better check** · Teach why a nonempty object with no matching properties can fail assignment to a weak options type even after passing through a variable.

**How to apply it** · Compile the assignment against a target with at least one property, all properties optional, and no index, call or construct signatures. Compare a nonempty object with no common keys, an empty object, and a variable with one compatible property.

**Limits** · Mapped types and inherited members can hide whether a target is weak. A shared name still needs a compatible value type.

- **Rule types** · Atomic, Relational, Composite, Utility N/A
- **Lint** · No · External check
- **Edits** · Manual review · `rewrite` no · `transform` no · `transform.rewrite` no · `fix` no

**Review**

````
const opts = { retrise: 3 }
const retry: RetryOptions = opts
````

**Preferred**

````
const opts = { retries: 3 }
const retry: RetryOptions = opts
````

**Edge case** · `{}` can be assignable, and one shared compatible property can allow extra fields on a nonfresh source.

[Typed linting](https://typescript-eslint.io/getting-started/typed-linting/)

<a id="ts-335-05"></a>

## TS-335.05 · Legacy decorator mode

**Subrule of** [TS-335](partial.md#ts-335) Prefer ECMAScript Features to TypeScript Features · High confidence

**Better check** · Review decorator support in the effective build configuration and check the implementation signature against the selected semantics.

**How to apply it** · Inspect the resolved experimentalDecorators setting, metadata dependencies and the Worker bundler configuration. Verify known decorated code through the actual build.

**Limits** · The same @decorator node can be used in both legacy and standard modes. Framework dependencies can require legacy behavior.

- **Rule types** · Atomic, Relational, Composite, Utility N/A
- **Lint** · No · External check
- **Edits** · Manual review · `rewrite` no · `transform` no · `transform.rewrite` no · `fix` no

**Review** · A framework uses legacy reflection metadata after the build silently switches decorator modes.

**Preferred** · Pin the mode the framework requires or migrate the decorator implementation and metadata usage together.

**Edge case** · A legacy-looking class decorator can also be implemented for standard decorator semantics.

[TypeScript compiler options](https://www.typescriptlang.org/docs/handbook/compiler-options.html)

<a id="ts-340"></a>

## TS-340 · Use Source Maps to Debug TypeScript

**Poor AST-Grep → Poor AST-Grep** · High confidence · Sol A (Poor AST-Grep) · Sol B (Poor AST-Grep)

**Assessed separately**

- [TS-340.01](poor.md#ts-340-01) Node debugging · Poor AST-Grep
- [TS-340.02](poor.md#ts-340-02) Source map publication · Poor AST-Grep

**Decision** · Check an expected TypeScript frame against the exact served Worker artifact to verify that source maps compose through the build. Node breakpoints and source exposure require separate checks against the launched script and the published assets.

**Better check** · Use source maps that resolve to the authored TypeScript for the exact JavaScript artifact under inspection.

**How to apply it** · Follow the map chain from the final Worker bundle through transpilation and bundling. In an authorized development environment, verify that a deliberate error maps to the expected TypeScript line in the served version.

**Limits** · A TypeScript syntax scan cannot see map composition or the deployed artifact. A correct development map can still differ from the one associated with a later bundle.

- **Rule types** · Atomic, Relational, Composite, Utility N/A
- **Lint** · No · External check
- **Edits** · Manual review · `rewrite` no · `transform` no · `transform.rewrite` no · `fix` no

**Review** · A retained map resolves only to intermediate generated JavaScript.

**Preferred** · A stack frame from the exact served build resolves to the TypeScript source and location that caused it.

**Edge case** · A mapping generated for an earlier deployment can point to a plausible but incorrect source line.

<details>
<summary>Supporting guidance and routing (4)</summary>

- L342 · External check · Don’t debug generated JavaScript. Use source maps to debug your TypeScript code at runtime.
- L343 · External check · Make sure that your source maps are mapped all the way through to the code that you run.
- L344 · External check · [TS-340.01](poor.md#ts-340-01) · Know how to debug Node.js code written in TypeScript.
- L345 · External check · [TS-340.02](poor.md#ts-340-02) · Depending on your settings, your source maps might contain an inline copy of your original code. Don’t publish them unless you know what you’re doing!

</details>

[Source maps](https://developers.cloudflare.com/workers/observability/source-maps/)

<a id="ts-340-01"></a>

## TS-340.01 · Node debugging

**Subrule of** [TS-340](poor.md#ts-340) Use Source Maps to Debug TypeScript · High confidence

**Better check** · Use the Node debugger for Node scripts and tests with the emitted map paired to the launched artifact.

**How to apply it** · Launch the actual Node script under an inspector-capable debugger and verify a breakpoint in the authored TypeScript. Enable source-map stack support where useful. Use the Worker runtime's debugging path for Worker code.

**Limits** · Node stack mapping and debugger breakpoints are separate checks, and host script behavior cannot establish Worker behavior.

- **Rule types** · Atomic, Relational, Composite, Utility N/A
- **Lint** · No · External check
- **Edits** · Manual review · `rewrite` no · `transform` no · `transform.rewrite` no · `fix` no

**Review** · A breakpoint in `src/seed.ts` stays unresolved while the debugger launches an outdated `dist/seed.js`.

**Preferred** · Launch the matching local build and stop on the expected line in `src/seed.ts`.

**Edge case** · A Worker-only binding cannot be debugged by launching the Worker bundle as an ordinary Node script.

[Source maps](https://developers.cloudflare.com/workers/observability/source-maps/)

<a id="ts-340-02"></a>

## TS-340.02 · Source map publication

**Subrule of** [TS-340](poor.md#ts-340) Use Source Maps to Debug TypeScript · High confidence

**Better check** · Review where maps and any embedded authored source are distributed.

**How to apply it** · Inspect final artifacts for separate and inline maps and examine `sources`, `sourcesContent` and source paths. Check who can fetch or view those artifacts in the selected deployment setup.

**Limits** · Source visibility depends on the final artifact and access configuration. Leaving out `sourcesContent` can still expose source names and paths.

- **Rule types** · Atomic, Relational, Composite, Utility N/A
- **Lint** · No · External check
- **Edits** · Manual review · `rewrite` no · `transform` no · `transform.rewrite` no · `fix` no

**Review** · An anonymously accessible Worker asset includes an inline map embedding proprietary TypeScript.

**Preferred** · Keep the exact map in approved private debugging storage and confirm the public asset set omits it.

**Edge case** · An access-controlled service can deliberately accept source maps according to the project's publication policy.

[Source maps](https://developers.cloudflare.com/workers/observability/source-maps/)

<a id="ts-358"></a>

## TS-358 · Create an Accurate Model of Your Environment

**Poor AST-Grep → Poor AST-Grep** · High confidence · Sol A (Poor AST-Grep) · Sol B (Poor AST-Grep)

**Assessed separately**

- [TS-358.01](poor.md#ts-358-01) Page-provided globals · Poor AST-Grep
- [TS-358.02](poor.md#ts-358-02) Declaration and runtime versions · Poor AST-Grep
- [TS-358.03](poor.md#ts-358-03) Distinct compiler projects · Poor AST-Grep

**Decision** · Effective compiler inputs, actual browser script loading and deployed Worker compatibility settings determine whether the type model is accurate. Check each environment separately because shared or inherited ambient declarations can hide mismatches.

**Better check** · Type-check each runtime against declarations derived from the environment it actually provides.

**How to apply it** · Compare effective `tsconfig` options and declarations with the Worker compatibility date, flags and bindings. Use generated environment types where supported and verify representative runtime behavior using the real build target.

**Limits** · An AST cannot reconcile transitive ambient declarations, generated bindings or deployed compatibility configuration.

- **Rule types** · Atomic, Relational, Composite, Utility N/A
- **Lint** · No · External check
- **Edits** · Manual review · `rewrite` no · `transform` no · `transform.rewrite` no · `fix` no

**Review** · `document.querySelector(...)` type-checks in a serving Worker because browser DOM declarations leak into its project.

**Preferred** · The Worker compiler project reflects its compatibility configuration and rejects the browser document access.

**Edge case** · Browser code bundled alongside a Worker legitimately requires DOM types in its own compilation context.

<details>
<summary>Supporting guidance and routing (4)</summary>

- L360 · External check · Your code runs in a particular environment. TypeScript will do a better job of checking your code if you create an accurate static model of that environment.
- L361 · External check · [TS-358.01](poor.md#ts-358-01) · Model global variables and libraries that are loaded onto a web page along with your code.
- L362 · External check · [TS-358.02](poor.md#ts-358-02) · Match versions between type declarations and the libraries and runtime environment that you use.
- L363 · External check · [TS-358.03](poor.md#ts-358-03) · Use multiple tsconfig.json files and project references to model distinct environments within a single project (for example client and server).

</details>

[Workers types](https://developers.cloudflare.com/workers/languages/typescript/) · [TypeScript compiler options](https://www.typescriptlang.org/docs/handbook/compiler-options.html)

<a id="ts-358-01"></a>

## TS-358.01 · Page-provided globals

**Subrule of** [TS-358](poor.md#ts-358) Create an Accurate Model of Your Environment · High confidence

**Better check** · Describe browser globals from the scripts that actually install them and reflect when they become available.

**How to apply it** · Inspect the owning script, loading order and optionality. Prefer shipped declarations or a narrow ambient declaration, then check a page fixture that exercises the intended load sequence.

**Limits** · An ambient declaration only changes compiler knowledge. An async script can still be absent when its consumer runs.

- **Rule types** · Atomic, Relational, Composite, Utility N/A
- **Lint** · No · External check
- **Edits** · Manual review · `rewrite` no · `transform` no · `transform.rewrite` no · `fix` no

**Review** · Declare `window.analytics` mandatory although the script loads only after consent.

**Preferred** · Type `window.analytics` as optional and call it after the page's actual initialization condition.

**Edge case** · A deferred module may receive an injected dependency and need no ambient global declaration.

[Workers types](https://developers.cloudflare.com/workers/languages/typescript/) · [TypeScript compiler options](https://www.typescriptlang.org/docs/handbook/compiler-options.html)

<a id="ts-358-02"></a>

## TS-358.02 · Declaration and runtime versions

**Subrule of** [TS-358](poor.md#ts-358) Create an Accurate Model of Your Environment · High confidence

**Better check** · Keep the declarations used by the compiler aligned with the deployed libraries and runtime.

**How to apply it** · Resolve the actual versions from the lockfile, effective compiler inputs and deploy configuration. Regenerate Worker environment declarations after relevant compatibility or binding changes.

**Limits** · Matching package names alone misses separately versioned ambient types and runtime feature flags.

- **Rule types** · Atomic, Relational, Composite, Utility N/A
- **Lint** · No · External check
- **Edits** · Manual review · `rewrite` no · `transform` no · `transform.rewrite` no · `fix` no

**Review** · A build type-checks an API introduced after the deployed Worker's compatibility configuration enables it.

**Preferred** · Regenerate types from the deployed compatibility configuration and verify the needed API through the supported runtime.

**Edge case** · Multiple versions of a library may be valid across independently compiled Worker and browser packages.

[Workers types](https://developers.cloudflare.com/workers/languages/typescript/) · [TypeScript compiler options](https://www.typescriptlang.org/docs/handbook/compiler-options.html)

<a id="ts-358-03"></a>

## TS-358.03 · Distinct compiler projects

**Subrule of** [TS-358](poor.md#ts-358) Create an Accurate Model of Your Environment · High confidence

**Better check** · Separate compiler environments for browser, Worker and Node tooling when their globals differ.

**How to apply it** · Inspect the effective compiler configuration and type-check each boundary with its explicit `lib`, `types` and input set. Use project references when these projects need compiler-managed dependencies.

**Limits** · A file named `tsconfig.worker.json` says little about its inherited settings or whether CI actually checks it.

- **Rule types** · Atomic, Relational, Composite, Utility N/A
- **Lint** · No · External check
- **Edits** · Manual review · `rewrite` no · `transform` no · `transform.rewrite` no · `fix` no

**Review** · One root configuration exposes Node globals to Worker code even though Node compatibility is disabled.

**Preferred** · Dedicated configurations model the Worker, browser and Node scripts with their corresponding ambient types.

**Edge case** · A universal package can deliberately compile against a common subset with target-specific adapter projects.

[Workers types](https://developers.cloudflare.com/workers/languages/typescript/) · [TypeScript compiler options](https://www.typescriptlang.org/docs/handbook/compiler-options.html)

<a id="ts-370"></a>

## TS-370 · Pay Attention to Compiler Performance

**Poor AST-Grep → Poor AST-Grep** · High confidence · Sol A (Poor AST-Grep) · Sol B (Poor AST-Grep)

**Assessed separately**

- [TS-370.01](poor.md#ts-370-01) Separate type checking from bundling · Poor AST-Grep
- [TS-370.02](poor.md#ts-370-02) Audit the compiler file set · Poor AST-Grep
- [TS-370.03](poor.md#ts-370-03) Reuse compiler work between runs · Poor AST-Grep
- [TS-370.04](poor.md#ts-370-04) Review expensive unions · Poor AST-Grep
- [TS-370.05](partial.md#ts-370-05) Find named intersections for review · Partial AST-Grep
- [TS-370.06](poor.md#ts-370-06) Annotate expensive inferred return types · Poor AST-Grep

**Decision** · Compiler diagnostics and TS Server logs distinguish slow builds from slow editor operations. Use a trace to narrow intersection searches and review the resolved types before changing declarations, since written type size and shape are weak predictors of cost.

**Better check** · Measure compiler work and editor responsiveness separately before changing types or project layout.

**How to apply it** · Compare cold and warm tsc runs with --extendedDiagnostics and use --generateTrace for expensive checker work. Consult the TS Server log for slow editor operations.

**Limits** · Syntax cannot identify the process or operation responsible for the delay.

- **Rule types** · Atomic, Relational, Composite, Utility N/A
- **Lint** · No · External check
- **Edits** · Manual review · `rewrite` no · `transform` no · `transform.rewrite` no · `fix` no

**Review** · Autocompletion stalls, so the team tunes the CI build graph.

**Preferred** · Measure completion requests in TS Server and record CI check times separately.

**Edge case** · The editor and CI can use different TypeScript versions, compiler options, and project scopes.

<details>
<summary>Supporting guidance and routing (5)</summary>

- L372 · External check · There are two forms of TypeScript performance issues: build performance (tsc) and editor latency (tsserver). Recognize the symptoms of each and direct your optimizations accordingly.
- L373 · External check · [TS-370.01](poor.md#ts-370-01) · Keep type checking separate from your build process.
- L374 · External check · [TS-370.02](poor.md#ts-370-02) · Remove dead code and dependencies, and be on guard for code bloat in type dependencies. Use a treemap to visualize what TypeScript is compiling.
- L375 · External check · [TS-370.03](poor.md#ts-370-03) · Use incremental builds and project references to reduce the work tsc does between builds.
- L376 · External check · [TS-370.04](poor.md#ts-370-04) · [TS-370.06](poor.md#ts-370-06) · Simplify your types: avoid large unions, use interface extension rather than intersection types, and consider annotating function return types.

</details>

[TypeScript compiler options](https://www.typescriptlang.org/docs/handbook/compiler-options.html)

<a id="ts-370-01"></a>

## TS-370.01 · Separate type checking from bundling

**Subrule of** [TS-370](poor.md#ts-370) Pay Attention to Compiler Performance · High confidence

**Better check** · Make the TypeScript check independently runnable and ensure the intended CI gate runs it.

**How to apply it** · Inspect the Workers bundle command, TypeScript config, and CI job invocations. Confirm a known type error fails the checker while the bundle path remains independently runnable.

**Limits** · A script's presence says little about what CI executes or what its tsconfig includes.

- **Rule types** · Atomic, Relational, Composite, Utility N/A
- **Lint** · No · External check
- **Edits** · Manual review · `rewrite` no · `transform` no · `transform.rewrite` no · `fix` no

**Review** · CI runs a transpile-only Worker bundle and passes an invalid assignment.

**Preferred** · CI runs the Worker bundle and a separate tsc --noEmit -p tsconfig.json check.

**Edge case** · A solution with project references may need its own build-mode checker invocation.

[TypeScript compiler options](https://www.typescriptlang.org/docs/handbook/compiler-options.html)

<a id="ts-370-02"></a>

## TS-370.02 · Audit the compiler file set

**Subrule of** [TS-370](poor.md#ts-370) Pay Attention to Compiler Performance · High confidence

**Better check** · Find avoidable dependency and declaration footprint before removing code or packages.

**How to apply it** · Use tsc --explainFiles and a treemap of loaded file sizes to locate large inputs. Inspect dependency reachability and side effects, then remeasure checker costs after cleanup.

**Limits** · File size is a footprint measure. Type instantiation cost requires compiler evidence, and dynamic entry points can hide actual uses.

- **Rule types** · Atomic, Relational, Composite, Utility N/A
- **Lint** · No · External check
- **Edits** · Manual review · `rewrite` no · `transform` no · `transform.rewrite` no · `fix` no

**Review** · A broad types inclusion loads declarations for every suite into the Worker project.

**Preferred** · Give fixtures and their ambient types a dedicated config and verify the Worker compiler file set.

**Edge case** · Generated binding declarations may enter the program implicitly and still be required.

[TypeScript compiler options](https://www.typescriptlang.org/docs/handbook/compiler-options.html)

<a id="ts-370-03"></a>

## TS-370.03 · Reuse compiler work between runs

**Subrule of** [TS-370](poor.md#ts-370) Pay Attention to Compiler Performance · High confidence

**Better check** · Apply incremental compilation or project references when repeat builds spend measurable time rechecking stable files.

**How to apply it** · Measure clean and repeated checks. Evaluate incremental build info for a single project and tsc -b for composite references where boundaries justify them.

**Limits** · Compiler options alone cannot prove cache persistence, correct invalidation, or a speedup.

- **Rule types** · Atomic, Relational, Composite, Utility N/A
- **Lint** · No · External check
- **Edits** · Manual review · `rewrite` no · `transform` no · `transform.rewrite` no · `fix` no

**Review** · A repeated monorepo check recomputes every package on each source change.

**Preferred** · Measure tsc -b after editing one participating package and verify downstream type errors still surface.

**Edge case** · A clean CI runner without persisted compiler artifacts may see little warm-build benefit.

[TypeScript compiler options](https://www.typescriptlang.org/docs/handbook/compiler-options.html)

<a id="ts-370-04"></a>

## TS-370.04 · Review expensive unions

**Subrule of** [TS-370](poor.md#ts-370) Pay Attention to Compiler Performance · High confidence

**Better check** · Simplify unions when profiling identifies them as costly and the alternatives share the same structure.

**How to apply it** · Use a compiler trace to identify expensive type instantiations. Compare a factored type with the original and use compiler checks at representative consumers.

**Limits** · Written member counts miss unions generated via mapped or conditional types and are a weak proxy for cost.

- **Rule types** · Atomic, Relational, Composite, Utility N/A
- **Lint** · No · External check
- **Edits** · Manual review · `rewrite` no · `transform` no · `transform.rewrite` no · `fix` no

**Review** · An event type repeats { id: string } across dozens of alternatives whose only difference is kind.

**Preferred** · Use { id: string, kind: EventKind } when the fields have the same types for all event kinds.

**Edge case** · Keep a discriminated union where kind determines which payload fields are valid.

[TypeScript compiler options](https://www.typescriptlang.org/docs/handbook/compiler-options.html)

<a id="ts-370-06"></a>

## TS-370.06 · Annotate expensive inferred return types

**Subrule of** [TS-370](poor.md#ts-370) Pay Attention to Compiler Performance · High confidence

**Better check** · Consider an explicit return type when the compiler repeatedly infers or emits an expensive type at a shared boundary.

**How to apply it** · Use compiler traces or declaration output to locate the function, add a reviewed return contract, and compare both timings and callers' types.

**Limits** · An absent annotation is ordinary. The choice and cost of an annotation depend on inference and the API contract.

- **Rule types** · Atomic, Relational, Composite, Utility N/A
- **Lint** · No · External check
- **Edits** · Manual review · `rewrite` no · `transform` no · `transform.rewrite` no · `fix` no

**Review** · An exported makeRouter function exposes a very large inferred composition type through many packages.

**Preferred** · Give makeRouter an explicit Router return contract if consumers need only that interface, then compare compiler work.

**Edge case** · A generic factory may need its inferred type to preserve relationships among its arguments and result.

[TypeScript compiler options](https://www.typescriptlang.org/docs/handbook/compiler-options.html)

<a id="ts-388"></a>

## TS-388 · Missing or Conflicting Type Arguments

**Poor AST-Grep → Poor AST-Grep** · High confidence · Sol A (Poor AST-Grep) · Sol B (Poor AST-Grep)

**Decision** · TypeScript diagnostics and the resolved generic signature expose missing arguments and incompatible inference. Argument counts alone miss overloads, defaults and contextual inference.

**Better check** · Resolve missing or conflicting generic arguments using TypeScript inference and the called signature.

**How to apply it** · Run the project checker, inspect overloads and selected signatures, and compare inference with explicit arguments. Verify that a proposed type argument preserves the input/output relationship.

**Limits** · AST argument counting cannot account for overload selection, defaults, contextual inference, or symbol resolution.

- **Rule types** · Atomic, Relational, Composite, Utility N/A
- **Lint** · No · External check
- **Edits** · Manual review · `rewrite` no · `transform` no · `transform.rewrite` no · `fix` no

**Review** · call `map<number>([1], String)` against `map<Input, Output>` with both parameters required

**Preferred** · call `map([1], String)` and verify the result is `string[]`

**Edge case** · Same-type inputs such as `pair(1, 'x')` may indicate a genuinely mixed API or a mistaken argument. A union can conceal the latter.

[Typed linting](https://typescript-eslint.io/getting-started/typed-linting/) · [Functions and generics](https://www.typescriptlang.org/docs/handbook/2/functions.html)

<a id="ts-394"></a>

## TS-394 · Using Declaration Files

**Poor AST-Grep → Poor AST-Grep** · High confidence · Sol A (Poor AST-Grep) · Sol B (Poor AST-Grep)

**Assessed separately**

- [TS-394.01](strong.md#ts-394-01) Catch-all ambient package shims · Strong AST-Grep

**Decision** · Consumer compilation and resolution tracing show which declaration the Worker actually uses. A bare wildcard shim merits a scoped search because it can hide missing module types, while asset-specific shims serve a different purpose.

**Better check** · Use declaration files to describe a JavaScript implementation or a platform interface that needs TypeScript types. Verify the consumer resolves the intended file.

**How to apply it** · Compile a representative Worker consumer that imports the public entry point with its project settings. Use tsc --traceResolution to find the selected declaration and check the runtime export separately.

**Limits** · A nearby .d.ts file does not establish module resolution or runtime availability. Export conditions, module settings, and packaging can each change the visible contract.

- **Rule types** · Atomic, Relational, Composite, Utility N/A
- **Lint** · No · External check
- **Edits** · Manual review · `rewrite` no · `transform` no · `transform.rewrite` no · `fix` no

**Review** · A Worker imports parseRecord from a package that ships parseRecord.d.ts outside the published types entry.

**Preferred** · Point the package entry at its shipped declarations and verify the Worker import against the packaged artifact.

**Edge case** · An included ambient declaration can type a module successfully even if the deployed bundle cannot load that module.

[TypeScript compiler options](https://www.typescriptlang.org/docs/handbook/compiler-options.html) · [Publishing declarations](https://www.typescriptlang.org/docs/handbook/declaration-files/publishing.html)
