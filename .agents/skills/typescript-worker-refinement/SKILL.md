---
name: typescript-worker-refinement
description: Verify TypeScript Worker and shared-package contracts when findings depend on resolved types, compiler inputs, package consumers, or runtime artifacts. Use for Poor AST-Grep assessments, type regression fixtures, host type isolation, and compiler performance reviews.
---

# TypeScript Worker refinement

Look up the assessment ID in the [routing inventory](../../../docs/src/ast-grep/typescript/poor-routing.json). Use its verification reference and read the limitation before drawing a conclusion. The [design review](../../../docs/src/ast-grep/typescript/poor.md) explains each rule and the cases it covers.

- Use [control-flow and evaluation recipes](references/control-flow.md) to compare property reads, callee effects, loop conversion, iterable reuse, and Promise rejection behavior.
- Use [Ingress and inference evidence](references/ingress-and-inference.md) to verify decoded input, alias flow, receiver declarations, inferred types, and caller contracts.
- Use [Comments and contract evidence](references/comments-and-contracts.md) to verify JSDoc correspondence, non-mutation claims, sentinel values, and error boundaries.
- Use [type-contract recipes](references/contracts.md) for inferred returns, generics, optional and indexed access, overrides, overload selection, type coverage, and editor behavior.
- Use [environment and consumer recipes](references/environment.md) for effective configuration, package entry points, declaration or binding changes, runtime checks, generated files, and source maps.
- Use [DOM and domain recipes](references/dom-modules-and-domains.md) for event retargeting, module migration semantics, payload correlation, finite-domain completeness, open-domain fallback, and runtime identifier availability.
- Use [compiler tooling and performance recipes](references/performance.md) for file membership, separating checking from bundling, cache invalidation, and changes driven by profiling.
- Use the [compiler and resolved-type comparisons](../../../docs/src/ast-grep/rules/references/compiler-and-types.md) for paired generic-call, overload, conditional-type, assertion-target, recursive-type, directive-need, and intersection-conversion evidence. Synthetic compiler findings do not replace owning-project and caller checks.

Run `npm run type-refinement:check` after a locked install. It verifies the routing decisions, helper IDs, recipe anchors and named test results against the [reviewed obligations](../../../scripts/type-refinement/obligations.mjs). Each required test must pass exactly once in its assigned file. Use paired diagnostic markers in synthetic fixtures. Native suppression directives invalidate the fixture. Run `npm run ast-grep:check` separately for generation, rule and integration checks.

For TS-133.02, run `npm run type-refinement:review -- --project <tsconfig>` against a Worker or shared-package leaf configuration. Select a JSON object with explicit project settings, inputs or inheritance. Empty objects and package manifests are rejected. Other project checks use the target’s locked compiler and existing build and test commands.

Use linked ast-grep rules to locate written forms. Follow each rule’s activation and file scope in the [ast-grep guide](../../../.github/config/ast-grep/README.md). A match identifies syntax. The linked compiler or project check supplies the evidence for the broader assessment.

For each reviewed assessment, record the ID, project and artifact or config, resolved compiler version when relevant, command or observation, and result. Label synthetic fixture evidence explicitly. Record missing project, host, or artifact evidence as unverified with the missing input. Summarize traces, debugger output, and source map contents without copying private paths or source into shared evidence.

- Use [enumeration-effect recipes](references/enumeration-effects.md) before converting `for...in` or indexed `Object.keys` loops to entries. Run the paired observations on fresh objects and record the trace; inherited keys, getters, proxies and writes can change behavior.
