# Type contract checks

<a id="contract-fixtures"></a>

## Public inference and expected errors

For TS-007, TS-118.01, TS-198, and TS-198.01, use the project's type-test runner or a dedicated `noEmit` project with the consumer's compiler options. Start with an unannotated call that represents real use. Assert exact inferred types and direction-specific assignability separately. Verify the file and span along with each rejected call's diagnostic code.

For TS-198, assign the literal `'x'` to `string`, reject the reverse assignment and require `Expect<Equal<'x', string>>` to fail with TS2344. Check identity and distinctness for `any`, `unknown` and `never`. In an isolated copy, replace equality with a one-way extends check and confirm the expected rejection disappears and fails the test. Record both outcomes in TypeScript and TSX.

Let the API supply callback parameter types. Exercise the declared receiver in an ordinary function and compare lexical `this` in an arrow. For TS-118.01, check hover, completions, and the diagnostic shown for a rejected call in the target editor. Exercise invalid boundary data in the project's runtime tests.

Run the synthetic examples with `node --test .github/config/type-refinement/tests/contracts.test.mjs`. In this harness, `/* @expect-error TS2322:start */` and `/* @expect-error TS2322:end */` bracket the exact span. The harness compares all diagnostics. Add a valid example alongside each rejection. If the target compiler, consumer, or editor is unavailable, record which part remains unverified.

Use `npm run type-refinement:check` for the complete pilot. Its fixture harness rejects `@ts-nocheck`, `@ts-ignore` and `@ts-expect-error` directives in loaded fixture files, including imports. A valid marked error must still fail the test when a second, unmarked error is introduced. This policy applies only to synthetic fixtures.

<a id="review-bindings-and-generics"></a>

## Binding and generic design review

For TS-025, inspect the binding's declared type and its flow type at assignments and uses. Separate names when responsibilities or representations change. A state machine can keep one binding for a documented union of related states.

For TS-147.03, run the project's typed `no-unnecessary-type-parameters` check if configured. Follow inference and constraints through each resolved signature. Exercise a caller that attempts to select an incompatible result. A typed input, decoder, or registry can provide evidence for a result. Review the result contract when that evidence is absent.

Optionally run `npm run ast-grep:partial:search` and inspect `ts-refinement-176-01` and `ts-refinement-176-01-tsx`. These searches find zero-argument candidates such as `declare function choose<T>(): T`. Check that `identity<T>(value: T): T` is grounded by its input. Review `lookup<T>(key: string): T` separately because the unrelated parameter puts it outside this search. Record the selected signature, caller and source of type evidence. Without the consumer or resolved signature, leave the contract unverified.

<a id="resolved-any-returns"></a>

## Resolved any returns

For TS-133.02, run `npm run type-refinement:review -- --project <tsconfig>` from the monorepo. Select a leaf project under `workers/*` or `packages/*` using the pilot compiler version. The advisory reports implementation signatures with a resolved bare `any` or direct native `Promise` fulfillment of `any`. Follow the return type to its source before choosing a checked type or `unknown`.

The selected JSON object must contain at least one of `compilerOptions`, `extends`, `files`, `include`, `exclude` or `references`. Custom and nested filenames are supported. Empty objects, package manifests, project references and `noCheck` are unsupported. Check the eligible count against the effective program. Compiler or configuration errors exit with status 2 and suppress advisory output. Zero eligible sources leave the application unverified.

Compare an untyped indexed access with a known numeric property. With `noImplicitAny` disabled, a missing property can resolve to `any` or `Promise<any>`. With it enabled, TS7053 can stop the entire review. Record the effective options, status and locations. Written `any` return annotations belong to syntax checks. The advisory skips overload implementations, nested containers, custom thenables and shadowed Promise types.

<a id="compiler-options"></a>

## Compiler options and consumer behavior

- For TS-158.04, use the locked compiler with `--showConfig -p <config>`. Keep strict null checking on and compile identical dictionary, array and known tuple reads with `noUncheckedIndexedAccess` on and off in isolation. With the flag on, an unguarded open read adds `undefined` and assigning to `number` should produce TS2322. With it off, both assignments succeed. After an explicit undefined guard both reads must narrow to `number`. The tuple element must retain its literal type in both runs. Record types, spans and both settings. Mark the comparison incomplete if either run is unavailable.
- For TS-158.05, compile with `noImplicitOverride` to catch missing markers. Call the override via the base type with every accepted input category. A narrowed method can still type-check. Verify the runtime behavior or a stricter function-property assignability test.
- For TS-158.06 and TS-241.01, compile the same consumers using `strictNullChecks` and both settings of `exactOptionalPropertyTypes`. Cover absent keys, present values, and explicit `undefined`. Verify whether a supported consumer can write a forbidden optional `never` key as `undefined`. Use a runtime own-property check if the contract requires absence.

<a id="coverage-and-display"></a>

## Coverage and editor display

For TS-165, use a compiler-backed coverage tool already adopted by the project. Compare a baseline and candidate with the same locked compiler, effective inputs, and exclusions. Include a fixture where `any` flows through an external declaration. Record the covered and total counts alongside exclusions before setting a regression gate. Leave coverage unverified if the tool or baseline is unavailable.

For TS-204.02, use the project's display test harness or TypeScript language-service QuickInfo at a unique identifier. Pin the compiler and effective configuration. Exercise representative generic instantiations and record display separately from exact semantic assertions. Review intentional display changes during compiler upgrades.

<a id="type-combinations-and-callers"></a>

## Type combinations and caller checks

- For TS-220.04, compile a complete finite template-literal product and one missing key using `Record` or `satisfies`. Where some pairs are invalid, compile expected members of the constrained set and reject a disallowed pair.
- For TS-236.01, compile valid argument variants, invalid arity or element types, and a union-valued mode. If an uncorrelated call compiles, test a correlated union of tuples with the same consumers before changing the signature.
- For TS-298 and TS-298.01, compile a fresh literal, a `satisfies` expression, and an intermediate value against the same target. For weak options, exercise an empty object, a nonempty disjoint object, and shared keys with compatible and incompatible values. Record which diagnostics depend on freshness and which also occur through an intermediate value.
- For TS-388, compile inferred calls, calls using defaulted type arguments, calls with explicit arguments, and conflicting inputs. Compare the resolved signature and inferred result at each target call site. Verify the intended overload and output before adding type arguments.
