# Environment and project evidence recipes

Use the repository's pinned compiler and the real consumer project for project claims. Synthetic tests in `environment.test.mjs` establish only that the helper can check isolated host configurations and exact diagnostics. They do not establish a target Worker build, runtime behavior, package contents, or hosted behavior.

<a id="ts-012"></a>

## TS-012 · Effective environment configuration

Inspect the target package's `tsconfig*.json` chain, lockfile-installed dependencies, build command, and normal Worker/browser/Node entry points.

For each project run `./node_modules/.bin/tsc --showConfig -p <config>` and `./node_modules/.bin/tsc --noEmit -p <config>`, then run the package's normal build. Record resolved `lib`, `types`, `include`/`files`, module resolution, compiler version, and command exit status. Compare an intended host global with a foreign global that must be rejected.

For libraries, follow the [TS-277.01 packed-consumer procedure](#ts-277-01) for each supported export condition. Record the archive identity and consumer result separately from workspace compilation. In a disposable control, an undeclared producer-only dependency must fail to resolve in the isolated consumer.

When the real project or build is unavailable, name the missing config, dependency install, or command. The synthetic host fixture does not substitute for that evidence.

<a id="ts-153-03"></a>

## TS-153.03 · Augmentation scope and absent values

Inspect augmentation declarations, the program that includes them, and startup paths that may or may not install the extension.

Inspect the effective program file list with `./node_modules/.bin/tsc --listFilesOnly -p <config>`. Under strict checking, compile an intended consumer that uses the extension optionally. Compile the same access in an unrelated project where it must fail because the member is absent. In an isolated copy, deliberately include the augmentation in that second project and verify that the missing-member diagnostic disappears. Restore isolation and confirm the diagnostic returns. Record both file lists, the diagnostic and the declaration that changed visibility.

Exercise startup with and without installation and record the observed value and fallback. If the unrelated program or the deliberate leak is unavailable, leave augmentation isolation unverified.

When runtime paths cannot be exercised, report program and type evidence separately. Mark runtime installation and load order unknown.

<a id="ts-214-01"></a>

## TS-214.01 · Generated output freshness

Identify the generator command, tracked generated paths, and clean checkout state.

Run the documented generator, then `git status --short` and `git diff --exit-code HEAD -- <generated-paths>`. Treat newly untracked files under those paths as failures too. In this repository, `npm run ast-grep:check` checks generated rules. It does not cover unrelated generators.

When the generator or clean checkout is unavailable, identify the gap. Syntax checks alone do not establish generated output freshness.

<a id="ts-252-02"></a>

## TS-252.02 · Project compiler resolution

Inspect the project lockfile, local `typescript` package, package scripts, and CI install/check commands.

Run `npm ci --ignore-scripts --no-audit --no-fund`, `node -p "require.resolve('typescript')"`, `node -p "require('typescript/package.json').version"`, and `./node_modules/.bin/tsc --version`. Then run the package type-check script. In this repository these resolve to local TypeScript 5.9.3 and are covered by `environment.test.mjs`. Use the lockfile-selected compiler.

When `node_modules` is absent, report the lockfile pin and mark executable resolution unavailable until the locked install is available.

<a id="ts-257"></a>

## TS-257 · Runtime, declarations, and compiler versions

Inspect the lockfile, package manifest and export map, resolved declaration files, and compiler version.

Record the runtime package version, whether it bundles declarations or uses a companion `@types` package, the resolved declaration for each supported import condition (`./node_modules/.bin/tsc --traceResolution -p <consumer-config>`), and the project compiler version. Compare all three with the supported compatibility range.

When package installation or a consumer is unavailable, report manifest and lockfile facts only. Leave actual declaration selection unresolved.

<a id="ts-257-01"></a>

## TS-257.01 · Companion declaration upgrade

For every upgrade, compare both locked installs, including successful upgrades. Identify each runtime version, bundled declarations, companion `@types` version, compiler version and supported import conditions. Check whether a bundled declaration has replaced a companion or whether an obsolete companion is still visible.

In each isolated install run `./node_modules/.bin/tsc --noEmit --traceResolution -p <consumer-config>` against representative public imports and subpaths. Include a supported call and an invalid call whose rejection should be preserved. Record the selected declarations, exit status and diagnostic changes for every condition. If compilation fails, trace the first failing declaration and distinguish missing API types from unsupported compiler syntax. When evaluating companion removal, repeat the same consumers without it in the isolated candidate.

If either install or import condition is unavailable, identify the missing comparison and leave compatibility unconfirmed.

<a id="ts-277-01"></a>

## TS-277.01 · Consumer dependency boundary

Prepare the packed package, manifest, emitted declarations, and a minimal web consumer with only declared dependencies and intended browser libraries.

Create the package archive with the package's normal pack command. Inspect its manifest and declaration files. Install the archive into a clean temporary consumer. Compile with the intended browser config and `types: []`. Inspect any `NodeJS` or Node built-in reference and trace module resolution. Run a JavaScript import smoke check in the supported web runtime when available.

When the archive or runtime is unavailable, state that no packed-consumer or runtime claim was established. A source-only compile does not prove consumer isolation.

<a id="ts-282-02"></a>

## TS-282.02 · Augmented overload/runtime agreement

Use the original and augmented declarations, representative consumer calls, and exact installed implementation.

Compile consumers for every argument branch against original and augmented types. Call those same inputs against the installed implementation and record value shape, null/undefined behavior, and thrown errors. Compare results with each overload's return type.

When implementation execution is unavailable, report compilation separately. Leave declaration/runtime agreement unverified.

<a id="ts-335-05"></a>

## TS-335.05 · Decorator project settings

Inspect effective compiler config, decorator declarations, package transpiler/bundler config, and representative decorated source.

Capture `./node_modules/.bin/tsc --showConfig`, type-check, and run the project's normal build. Record standard versus legacy decorator options, metadata settings, transforms, and the resulting behavior of a representative decorator.

When the real build tool is unavailable, report compiler syntax and type evidence only. That evidence does not establish the transform or runtime contract.

<a id="ts-340"></a>

## TS-340 · Source maps in the served artifact

Identify the exact build command, output artifact, source maps, and configured serving path.

Choose a deliberate, repeatable throw at a known authored file, line and column in a synthetic test path. Build through the final bundling and minification stages. Resolve the delivered JavaScript's inline or external map and compare its mapped stack frame with that known position. A readable map pointing at a different authored line fails. In a disposable control change the mapping while keeping JavaScript fixed and verify that the comparison detects the drift.

Record the local artifact and final composed map hashes, expected and observed sanitized frame, and result. Separately repeat the known frame check through the authorized serving path and link the artifact and map identities to the serving version. Follow [TS-340.02](#ts-340-02) for disclosure controls. If the exact version, map or served frame cannot be verified, mark served mapping unverified even when local frames agree.

When no artifact or serving path is available, leave served behavior unverified. Source config and development maps do not establish served behavior.

<a id="ts-340-01"></a>

## TS-340.01 · Node source map debugging

Use the launched Node artifact, its composed maps, and a reproducible throw at a known source location.

Launch the built artifact using its documented source-map option. Trigger the throw. Record the mapped stack frame and verify a debugger breakpoint at the corresponding source line.

When launch or debugger access is unavailable, mark mapping and breakpoint behavior unknown even if map files exist.

<a id="ts-340-02"></a>

## TS-340.02 · Source disclosure review

Inspect the final artifact and maps, deployment access controls, and public asset access behavior.

Inspect inline and external maps, including `sources` and `sourcesContent`. Request the relevant assets through the authorized deployment test path. Record only access status and sanitized findings. Do not include source contents or raw source paths.

When the final artifact or authorized access path is unavailable, report that gap. Removing `sourcesContent` alone does not establish access control.

<a id="ts-358"></a>

## TS-358 · Model the actual environment

Inspect each target project config, resolved ambient declarations, source membership, dependency versions, and execution/build boundary.

Run `./node_modules/.bin/tsc --showConfig -p <config>`, `./node_modules/.bin/tsc --listFilesOnly -p <config>`, and the project's check/build for each target. Compare compiler-visible globals and declarations with runtime bindings and build transform. Verify a required binding and a foreign global that must be rejected. Keep Worker, browser, Node, and tooling inputs explicit.

For Workers, tie the effective program to the deployed version, compatibility date, flags and binding names and kinds. Omit binding values. Exercise a representative operation with synthetic input on the intended host through its authorized test path. Check both the expected behavior and handling of an unsupported or absent capability where applicable. Record the host, version and observed result separately from the local build.

When a target project, deployed configuration or authorized test path is missing, mark the corresponding build, alignment or runtime result unverified.

<a id="ts-358-01"></a>

## TS-358.01 · Ambient declaration load and runtime presence

Inspect ambient declaration files, effective project membership, runtime binding/initialization code, and startup ordering.

Confirm inclusion using `./node_modules/.bin/tsc --listFilesOnly -p <config>`. If the installer can be omitted, require the declaration to permit absence. Under `strictNullChecks`, verify that a guarded read compiles and an unconditional dereference fails. Exercise three independent startups with synthetic data.

1. With the installer already loaded, verify normal operation.
2. With delayed installation, verify the fallback before initialization and normal operation afterward.
3. With the installer permanently absent, exercise the same operation again after startup and verify that the fallback still works without an exception.

Record program membership, observed ordering, results and any unexpected exception per path. Mark each missing branch unverified.

When startup cannot be run, declaration inclusion is type evidence only. Report runtime availability and load order as unknown.

<a id="ts-358-02"></a>

## TS-358.02 · Dependency and binding alignment

Inspect lockfile-resolved host type packages, runtime/compatibility package versions, compiler flags, and deployment manifest.

Record exact resolved versions with `npm ls --all <package-names>`. Capture effective config and installed binding configuration. Compare those with the version, bindings, and compatibility flags used by the target deployment.

Follow [TS-214.01](#ts-214-01) in a disposable copy. Generate baseline declarations and binding types with the locked project generator. Change one compatibility input, such as the date, flag or binding set, and regenerate. Diff added, removed and changed outputs. Compile the same representative TypeScript and TSX consumers against both sets. Verify a retained capability still works and a changed or removed binding affects the corresponding consumer as expected. Record the input change, command, sanitized diff and diagnostics. Mark regeneration or consumer compatibility unverified when the generator or inputs are missing.

When deployment identity or config is unavailable, keep local dependency facts separate. Mark deployed alignment unknown.

<a id="ts-358-03"></a>

## TS-358.03 · Distinct compiler projects

Inspect Worker, browser, Node, and tooling configs plus each config's intended source roots and ambient inputs.

Use `npm run type-refinement:check` for the synthetic exact-diagnostic, inherited-config, project-membership, and contamination fixtures. For actual projects, capture `./node_modules/.bin/tsc --showConfig -p <config>`, `./node_modules/.bin/tsc --listFilesOnly -p <config>`, and `./node_modules/.bin/tsc --noEmit -p <config>` for each host. Verify that a deliberately included sibling host declaration changes the relevant diagnostic or is rejected by the project boundary.

When actual configs are unavailable, synthetic fixtures prove only that the check detects the modeled leak. List real project/config evidence as unavailable.

<a id="ts-394"></a>

## TS-394 · Declaration resolution for a consumer

Inspect the package archive, public entry point, export conditions, consumer config, and implementation artifact.

Compile a representative Worker consumer against the packed package with `./node_modules/.bin/tsc --traceResolution`. Record which declaration the import selects without exposing raw source paths. Separately inspect the implementation artifact and verify its public runtime export in the supported consumer runtime.

When the package or implementation artifact is unavailable, report declaration and runtime resolution as unverified. A nearby declaration file or successful fixture compile does not establish package behavior.
