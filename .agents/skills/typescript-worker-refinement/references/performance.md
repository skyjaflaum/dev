# Compiler and editor performance review

Use this recipe for TS-370 and its scoped checks TS-370.01, TS-370.02, TS-370.03, TS-370.04, and TS-370.06. Measure compiler work and TS Server latency separately. Run every command from the package being measured with its pinned local toolchain.

## Inputs to pin

- The exact Worker `tsconfig` and the package scripts/CI job that are meant to run its checker and bundle.
- Lockfile-resolved TypeScript and bundler versions, plus Node version and relevant environment variables.
- A clean checkout or recorded source revision, representative project inputs, and a reproducible change for the warm run.
- For comparison, current output or behavior evidence and the same consumer checks before and after a proposed type change.
- For editor questions, the editor and TypeScript versions, selected project/config, TS Server log, and a repeatable slow operation.

<a id="ts-37001-prove-transpilation-and-checking-are-separate"></a>

## TS-370.01 · Separate transpilation and checking

1. Identify the actual bundle command and the actual CI invocations. Record the project config each command resolves.
2. Run the pinned bundle command and the dedicated checker separately, for example `npm run build:worker` and `./node_modules/.bin/tsc --noEmit -p tsconfig.worker.json` (substitute the repository's real commands).
3. In an isolated fixture project, run the transpile-only path on a marked invalid assignment and show it emits no type error. Then run `compileFixtureProject({ project, fixtureRoot })` and verify the exact TS2322 marker. Record this as synthetic evidence.
4. Verify the real CI job invokes the project checker and that changing the fixture/project to contain a known error makes that checker fail. Capture command, exit status, compiler version, config path, and diagnostic. Restore the input and confirm the bundle command remains independently runnable.

Record the bundle and check commands, checker failure on a known error, bundle result, and CI configuration. Mark project verification incomplete when scripts, CI configuration, or an isolated way to inject the error are unavailable.

<a id="ts-37002-establish-compiler-membership"></a>

## TS-370.02 · Establish compiler membership

Run the pinned compiler with `./node_modules/.bin/tsc --listFilesOnly -p tsconfig.worker.json` or `--explainFiles`. Save the exact config, command, version, and output. Look for required generated binding declarations and verify exclusion with known test, fixture, and cross-root candidates. Use an isolated candidate or record the exclusion as unverified when there is no matching file. Use `compileFixtureProject` to verify the fixture's diagnostic set. Measure type instantiation and reachability separately from file membership and size.

For the same effective project before and after the change, measure each distinct listed file in bytes using filesystem metadata such as `fs.statSync(file).size`. Record per-file sizes and totals for authored sources, generated declarations, dependency types and compiler libraries. Classify each file once. Use `--explainFiles` to identify why large, unexpected or newly included files entered the program. Compare byte and membership deltas against the intended change. Confirm the required generated declaration remains included and the known excluded input contributes zero bytes.

Record missing or unreadable inputs and leave the comparison incomplete when a baseline, generated declarations, exclusion candidates or the CI config are unavailable. Use separate `--extendedDiagnostics` and trace runs to attribute checker cost. Byte counts alone cannot establish a performance improvement.

<a id="ts-37003-verify-incremental-cache-correctness"></a>

## TS-370.03 · Verify incremental cache correctness

For a single project, use a disposable checkout with `tsBuildInfoFile` set outside tracked outputs. Start without build info, run `./node_modules/.bin/tsc --incremental --extendedDiagnostics -p tsconfig.json`, and repeat unchanged. Introduce a known source error and repair it. Save diagnostics and build info identity at each step.

For a composite graph, use a disposable checkout with a library and a downstream consumer. Reference both from a temporary build config. Put each project's `outDir`, `declarationDir`, and `tsBuildInfoFile` in separate temporary locations and have the consumer reference the library. Run `./node_modules/.bin/tsc -b <temp-build-config> --clean`, then `./node_modules/.bin/tsc -b <temp-build-config> --verbose --extendedDiagnostics` as the cold baseline. Repeat unchanged for the warm run. Save build order, diagnostics, build info identities, and output hashes.

Change a library declaration's exported type so the downstream use fails. Run the same warm build and verify the exact downstream diagnostic. Use a fresh build of the changed graph to confirm the diagnostic, then restore the declaration and verify warm and fresh builds are clean. Remove the temporary build output tree when done.

Record cold and warm check times as observations. Verify cache behavior using downstream diagnostics after each mutation. Use a disposable checkout if the real graph requires config changes to isolate outputs.

Record cold, warm, mutation, and clean-baseline results with diagnostic sets and isolated build info and output identities. Mark invalidation unverified when the repeatable edit, temporary output locations, or downstream consumer is unavailable.

<a id="ts-37004-and-ts-37006-trace-before-changing-types"></a>

## TS-370.04 and TS-370.06 · Trace before changing types

Start with the slow compiler operation and a baseline `--extendedDiagnostics` run. Capture a trace using `--generateTrace <isolated-dir>` and inspect it with the TypeScript trace tooling available for the pinned version. Identify hot checker work and connect it to resolved declarations/call sites. For a union, verify whether branches share the same structure and whether a discriminant controls distinct valid payloads. Preserve discriminants that are part of the contract. For an inferred return, inspect declaration output and consumers, then propose an explicit return contract only when it preserves required generic relationships and caller behavior. Re-run the same consumer checks and trace after the change. Compare diagnostics, API shape, and timing across the same cases.

Record trace provenance, the checker operation and type or call boundary, before-and-after declaration or resolved type evidence, and representative consumer diagnostics. Record missing evidence when the slow case, trace, consumers, or contract details are unavailable.

## Editor measurements and limits

For editor latency, capture a TS Server log from the affected editor/version and identify the selected project. Repeat the same completion, navigation, or diagnostics request and record operation durations and project context. Keep this data separate from `tsc` and bundler timings. Use synthetic timings for comparison in local reviews.

Use TS-370.05 named-intersection matches to choose review candidates. Establish cost with compiler traces and resolved types.
