# Needs SKILL

[Review index](index.md) · [Utility catalog](utilities.md) · [Structured data](review.json)

**25 original headings · 26 subrules**

These decisions depend on the domain or API. Use the examples in authoring and review guidance. Follow subrule links for narrower checks. All matchers, severities and edits are design projections. Examples include fragments and review scenarios. A preferred example illustrates a direction and only constitutes a proposed edit where the capability is marked conditional or recommended.

| ID and assessment | Disposition | Role |
| --- | --- | --- |
| [TS-003](needs-skill.md#ts-003) Don’t repeat yourself (DRY) | SKILL only | Original |
| [TS-004](needs-skill.md#ts-004) Make types flexible without losing safety | SKILL only | Original |
| [TS-006](needs-skill.md#ts-006) Write Low Maintenance Types | SKILL only | Original |
| [TS-013](needs-skill.md#ts-013) Use unions, narrowing, and generics (GOAL: make types flexible without losing safety) | SKILL only | Original |
| [TS-015.02](needs-skill.md#ts-015-02) Object literal boundary checks | SKILL only | Subrule |
| [TS-015.03](needs-skill.md#ts-015-03) Return type contracts | SKILL only | Subrule |
| [TS-038](needs-skill.md#ts-038) Understand &amp; Control How Context Is Used in Type Inference | SKILL only | Original |
| [TS-056](needs-skill.md#ts-056) Use Classes and Currying to Create New Inference Sites | SKILL only | Original |
| [TS-062](needs-skill.md#ts-062) Prefer Types That Always Represent Valid States | SKILL only | Original |
| [TS-066.02](needs-skill.md#ts-066-02) Canonical input and output forms | SKILL only | Subrule |
| [TS-072.03](needs-skill.md#ts-072-03) Units in names | SKILL only | Subrule |
| [TS-080](needs-skill.md#ts-080) Push Null Values to the Perimeter of Your Types | SKILL only | Original |
| [TS-096.02](needs-skill.md#ts-096-02) Named result cases | SKILL only | Subrule |
| [TS-101.01](needs-skill.md#ts-101-01) Normalize optional boundary input | SKILL only | Subrule |
| [TS-111](needs-skill.md#ts-111) Prefer Unifying Types to Modeling Differences | SKILL only | Original |
| [TS-118](needs-skill.md#ts-118) Prefer Imprecise Types to Inaccurate Types | SKILL only | Original |
| [TS-128](needs-skill.md#ts-128) Avoid Types Based on Anecdotal Data | SKILL only | Original |
| [TS-142.02](needs-skill.md#ts-142-02) Assertion rationale and behavioral tests | SKILL only | Subrule |
| [TS-147.04](needs-skill.md#ts-147-04) Meaning of unknown, object and the empty object type | SKILL only | Subrule |
| [TS-170](needs-skill.md#ts-170) Think of Generics as Functions Between Types | SKILL only | Original |
| [TS-170.02](needs-skill.md#ts-170-02) Type parameter constraints | SKILL only | Subrule |
| [TS-183.02](needs-skill.md#ts-183-02) Single public overload with implementation | SKILL only | Subrule |
| [TS-193](needs-skill.md#ts-193) Use Template Literal Types to Model DSLs and Relationships Between Strings | SKILL only | Original |
| [TS-198.02](needs-skill.md#ts-198-02) Type testing tools | SKILL only | Subrule |
| [TS-204](needs-skill.md#ts-204) Pay Attention to How Types Display | SKILL only | Original |
| [TS-204.01](needs-skill.md#ts-204-01) Important display special cases | SKILL only | Subrule |
| [TS-214](needs-skill.md#ts-214) Consider Codegen as an Alternative to Complex Types | SKILL only | Original |
| [TS-225.03](needs-skill.md#ts-225-03) Limit key assertions to closed objects | SKILL only | Subrule |
| [TS-225.04](needs-skill.md#ts-225-04) Consider Map for dynamic collections | SKILL only | Subrule |
| [TS-231.02](needs-skill.md#ts-231-02) Missing-value behavior | SKILL only | Subrule |
| [TS-241](needs-skill.md#ts-241) Use Optional Never Properties to Model Exclusive Or | SKILL only | Original |
| [TS-246](needs-skill.md#ts-246) Consider Brands for Nominal Typing | SKILL only | Original |
| [TS-246.01](needs-skill.md#ts-246-01) Choose a representation for the brand | SKILL only | Subrule |
| [TS-257.02](needs-skill.md#ts-257-02) Choose where declarations ship | SKILL only | Subrule |
| [TS-266.03](needs-skill.md#ts-266-03) Deprecated API labels | SKILL only | Subrule |
| [TS-277](needs-skill.md#ts-277) Mirror Types to Sever Dependencies | SKILL only | Original |
| [TS-282](needs-skill.md#ts-282) Use Module Augmentation to Improve Types | SKILL only | Original |
| [TS-282.01](needs-skill.md#ts-282-01) Overloads that discourage legacy calls | SKILL only | Subrule |
| [TS-288.02](needs-skill.md#ts-288-02) Arrow return annotation | SKILL only | Subrule |
| [TS-304.02](needs-skill.md#ts-304-02) Reusable library callback types | SKILL only | Subrule |
| [TS-304.03](needs-skill.md#ts-304-03) Types derived from an existing signature | SKILL only | Subrule |
| [TS-311](needs-skill.md#ts-311) Be aware of declaration merging for interface and type inlining for type. | SKILL only | Original |
| [TS-346.02](needs-skill.md#ts-346-02) Existing schema as authority | SKILL only | Subrule |
| [TS-346.03](needs-skill.md#ts-346-03) External TypeScript types | SKILL only | Subrule |
| [TS-364](needs-skill.md#ts-364) Understand the Relationship Between Type Checking and Unit Testing | SKILL only | Original |
| [TS-364.01](needs-skill.md#ts-364-01) Test the contract at the right layer | SKILL only | Subrule |
| [TS-364.02](needs-skill.md#ts-364-02) Invalid input at a runtime boundary | SKILL only | Subrule |
| [TS-384](needs-skill.md#ts-384) Refining Types Step by Step | SKILL only | Original |
| [TS-389](needs-skill.md#ts-389) Type Parameter Defaults | SKILL only | Original |
| [TS-400](needs-skill.md#ts-400) Design types to make your code safer and more understandable | SKILL only | Original |
| [TS-401](needs-skill.md#ts-401) Model complex APIs using generic types and type-level programming | SKILL only | Original |

<a id="ts-003"></a>

## TS-003 · Don’t repeat yourself (DRY)

**Needs SKILL → Needs SKILL** · High confidence · Sol A (Needs SKILL) · Sol B (Needs SKILL)

**Decision** · The queue publisher and consumer should share one event vocabulary when they own the same versioned contract. Matching text cannot establish whether two values should change together.

**What the SKILL should teach** · Share a definition when every caller represents the same fact and should change together.

**How to apply it** · Ask who owns the value and what happens when one copy changes. Put shared protocol values in their owning module and import those at each use.

**Limits** · Equal syntax can represent independently versioned contracts. Cross-file matches also lack the context to establish shared ownership.

- **Rule types** · Atomic, Relational, Composite, Utility N/A
- **Lint** · No · SKILL only
- **Edits** · Manual review · `rewrite` no · `transform` no · `transform.rewrite` no · `fix` no

**Review** · The queue publisher and consumer separately declare the same event-kind list for one versioned contract.

**Preferred** · The publisher and consumer use the event-kind list exported by their shared contract module.

**Edge case** · Two services both use a 30-second timeout today. Their deadlines serve different purposes and can change independently.

[ast-grep rule cheat sheet](https://ast-grep.github.io/cheatsheet/rule)

<a id="ts-004"></a>

## TS-004 · Make types flexible without losing safety

**Needs SKILL → Needs SKILL** · High confidence · Sol A (Needs SKILL) · Sol B (Needs SKILL)

**Decision** · Test that a typed key selects the corresponding result type and that an invalid key is rejected. Flexibility depends on the relationships callers need, which generic syntax alone cannot establish.

**What the SKILL should teach** · Use a generic when a caller-provided type must stay connected to another parameter or the result. Keep domain restrictions visible.

**How to apply it** · Compare valid and invalid calls in a compiler fixture. Inspect whether a union, a generic constraint or separate overloads preserves the relationship callers rely on.

**Limits** · A generic can hide widening or allow invalid combinations. Syntax alone cannot assess assignability or whether flexibility helps callers.

- **Rule types** · Atomic, Relational, Composite, Utility N/A
- **Lint** · No · SKILL only
- **Edits** · Manual review · `rewrite` no · `transform` no · `transform.rewrite` no · `fix` no

**Review** · ` function field(obj: Record<string, unknown>, key: string) { return obj[key] } `

**Preferred** · ` function field<T, K extends keyof T>(obj: T, key: K): T[K] { return obj[key] } `

**Edge case** · A field name from a request still needs runtime validation before it can be used as a key.

[Functions and generics](https://www.typescriptlang.org/docs/handbook/2/functions.html)

<a id="ts-006"></a>

## TS-006 · Write Low Maintenance Types

**Needs SKILL → Needs SKILL** · High confidence · Sol A (Needs SKILL) · Sol B (Needs SKILL)

**Decision** · Trace one expected contract change and check what must change with it. Deep type transformations may be justified when they derive from the authoritative source.

**What the SKILL should teach** · Choose a type whose intended changes remain easy for the owning team to make and review.

**How to apply it** · Trace a realistic change to the domain. Prefer a readable named shape for a small stable contract and derive pieces when their source actually owns the same information.

**Limits** · Maintenance cost depends on ownership, versioning, and how readers use the type. Mapped-type depth alone cannot predict it.

- **Rule types** · Atomic, Relational, Composite, Utility N/A
- **Lint** · No · SKILL only
- **Edits** · Manual review · `rewrite` no · `transform` no · `transform.rewrite` no · `fix` no

**Review** · A public scope union is computed from three layers of route-name transformations even though access scopes are versioned independently.

**Preferred** · ` type Scope = 'read' | 'write' in the access contract, with route mappings checked against Scope. `

**Edge case** · If supported scopes are defined by a runtime registry with the same owner and lifecycle, keyof typeof scopes can remove a second maintained list.

[ast-grep rule cheat sheet](https://ast-grep.github.io/cheatsheet/rule)

<a id="ts-013"></a>

## TS-013 · Use unions, narrowing, and generics (GOAL: make types flexible without losing safety)

**Needs SKILL → Needs SKILL** · High confidence · Sol A (Needs SKILL) · Sol B (Needs SKILL)

**Decision** · Use a discriminant to encode valid Worker input variants and concrete calls to check which relationships a generic preserves. The meaningful variants and relationships depend on caller needs.

**What the SKILL should teach** · Use a union for meaningful alternatives, narrow at the point of use, and use a generic when the same type relationship must hold across several inputs or outputs.

**How to apply it** · Model parsed Worker inputs with a discriminant and check exhaustive handling. Review generic signatures against concrete calls to see which relationship the parameter preserves.

**Limits** · The presence of union or generic syntax says little about the domain model. Runtime inputs still need validation.

- **Rule types** · Atomic, Relational, Composite, Utility N/A
- **Lint** · No · SKILL only
- **Edits** · Manual review · `rewrite` no · `transform` no · `transform.rewrite` no · `fix` no

**Review** · Use one Job type with optional key and optional retryAt for both queued and retry jobs.

**Preferred** · Use { kind: 'queued', key: string } \| { kind: 'retry', retryAt: number } and switch on kind.

**Edge case** · Use a generic identity-preserving helper when the caller needs the original subtype after validation.

[Narrowing](https://www.typescriptlang.org/docs/handbook/2/narrowing.html)

<a id="ts-015-02"></a>

## TS-015.02 · Object literal boundary checks

**Subrule of** [TS-015](partial.md#ts-015) Avoid Cluttering Your Code with Inferable Types · High confidence

**What the SKILL should teach** · Check a fresh object literal against its expected shape when callers need that contract and errors should point at the declaration.

**How to apply it** · Place an annotation or satisfies clause alongside the fresh literal. A misspelled timoutMs can then be reported where the configuration is defined. Check that the resulting contextual type serves callers.

**Limits** · Excess property checking is sensitive to freshness and context. Index signatures and keys added through spread can permit extra properties.

- **Rule types** · Atomic, Relational, Composite, Utility N/A
- **Lint** · No · SKILL only
- **Edits** · Manual review · `rewrite` no · `transform` no · `transform.rewrite` no · `fix` no

**Review** · Save { queue: 'work', timoutMs: 100 } in a local and pass it to a client expecting queue plus an optional timeoutMs.

**Preferred** · ` const config = { queue: 'work', timeoutMs: 100 } satisfies QueueConfig `

**Edge case** · A spread from a separately typed object can carry extra keys into the literal.

[Typed linting](https://typescript-eslint.io/getting-started/typed-linting/)

<a id="ts-015-03"></a>

## TS-015.03 · Return type contracts

**Subrule of** [TS-015](partial.md#ts-015) Avoid Cluttering Your Code with Inferable Types · High confidence

**What the SKILL should teach** · Annotate public or intentionally named return contracts and consider an annotation when several return paths should share one type.

**How to apply it** · Review exported declarations and control-flow branches. Compare emitted public types where declaration output is part of the API.

**Limits** · Counting return statements misses implicit fallthrough and expression bodies and can include nested returns. Runtime boundaries can be public without an export on the function itself.

- **Rule types** · Atomic, Relational, Composite, Utility N/A
- **Lint** · No · SKILL only
- **Edits** · Manual review · `rewrite` no · `transform` no · `transform.rewrite` no · `fix` no

**Review** · ` export function readState() { return { ok: true } } accidentally exposes the implementation shape as the API. `

**Preferred** · ` export function readState(): State { return { ok: true } } declares the intended return contract. `

**Edge case** · An internal single-expression callback can get its return type from the API consuming it.

[Typed linting](https://typescript-eslint.io/getting-started/typed-linting/)

<a id="ts-038"></a>

## TS-038 · Understand &amp; Control How Context Is Used in Type Inference

**Poor AST-Grep → Needs SKILL** · High confidence · Sol A (Needs SKILL) · Sol B (Needs SKILL)

**Decision** · Use the real compiler configuration to compare types before and after extracting an expression from its context. Choosing how to preserve the intended callback, tuple, or evolving binding makes this a skill-guidance item.

**What the SKILL should teach** · Keep a literal or callback in the context that supplies its intended type, or make the type explicit when moving it to a separate binding. Check evolving locals separately.

**How to apply it** · Compare editor or checker types at the expression and after extraction. Try direct call context, an explicit annotation or a suitable helper while preserving tuple and callback contracts. Inspect evolving initializers at each read when reviewing the repeated notes.

**Limits** · Contextual typing depends on the receiving signature. An uncontextualized tuple can become an array, and an untyped evolving array may gain its element type from later writes.

- **Rule types** · Atomic, Relational, Composite, Utility N/A
- **Lint** · No · SKILL only
- **Edits** · Manual review · `rewrite` no · `transform` no · `transform.rewrite` no · `fix` no

**Review**

````
const job = ['retry', 3]
enqueue(job) where enqueue expects [string, number]
````

**Preferred** · ` enqueue(['retry', 3]) or const job: [string, number] = ['retry', 3] `

**Edge case** · An as const tuple is readonly and may be rejected by a mutable tuple parameter.

<details>
<summary>Supporting guidance and routing (3)</summary>

- L40 · External check · While TypeScript types typically only refine, the types of values initialized to null, undefined, or [] are allowed to evolve.
- L41 · SKILL only · Recognize and understand this construct where it occurs, and use it to reduce the need for type annotations in your own code.
- L42 · SKILL only · For better error checking, consider providing an explicit type annotation instead of using evolving types.

</details>

[TypeScript compiler options](https://www.typescriptlang.org/docs/handbook/compiler-options.html) · [Narrowing](https://www.typescriptlang.org/docs/handbook/2/narrowing.html)

<a id="ts-056"></a>

## TS-056 · Use Classes and Currying to Create New Inference Sites

**Needs SKILL → Needs SKILL** · High confidence · Sol A (Needs SKILL) · Sol B (Needs SKILL)

**Decision** · A staged call lets the caller fix one type and infer another, while omitted defaulted type arguments use their defaults. A curried factory can hold a useful local type alias and a single call remains simpler when inference already works.

**What the SKILL should teach** · Split generic inference into stages when callers must state one type but can infer another. Prefer a curried function if its closure gives a derived type alias a useful local home.

**How to apply it** · Write a representative call with its intended type arguments. Compare an outer generic factory or class with an inner generic function or method, then check the actual inferred type with TypeScript.

**Limits** · Defaulted parameters may be omitted, but their defaults are used when explicit type arguments are supplied. Staging changes the call shape.

- **Rule types** · Atomic, Relational, Composite, Utility N/A
- **Lint** · No · SKILL only
- **Edits** · Manual review · `rewrite` no · `transform` no · `transform.rewrite` no · `fix` no

**Review** · ` route<Env, string>(readName) repeats the result type already evident from readName. `

**Preferred** · ` routeFor<Env>()(readName) fixes Env and infers string from readName. `

**Edge case** · If every type parameter can be inferred from the arguments, a single call is simpler.

<details>
<summary>Supporting guidance and routing (3)</summary>

- L58 · SKILL only · For functions with multiple type parameters, inference is all or nothing: either all type parameters are inferred or all must be specified explicitly.
- L59 · SKILL only · To get partial inference, use either classes or currying to create a new inference site.
- L60 · SKILL only · Prefer the currying approach if you’d like to create a local type alias.

</details>

[Type tests](https://vitest.dev/guide/testing-types.html) · [Functions and generics](https://www.typescriptlang.org/docs/handbook/2/functions.html)

<a id="ts-062"></a>

## TS-062 · Prefer Types That Always Represent Valid States

**Needs SKILL → Needs SKILL** · High confidence · Sol A (Needs SKILL) · Sol B (Needs SKILL)

**Decision** · List the valid domain states and use TypeScript fixtures to reject impossible combinations. Validate the decoder separately because incoming values can violate those states.

**What the SKILL should teach** · Encode the states that callers can actually encounter and validate untrusted data before constructing them.

**How to apply it** · List meaningful states and invariant fields. Model each with a branch and use compiler fixtures to reject representative impossible combinations. Test the decoder on malformed requests.

**Limits** · The type checker can enforce a declared shape. Domain rules and external values still require validation.

- **Rule types** · Atomic, Relational, Composite, Utility N/A
- **Lint** · No · SKILL only
- **Edits** · Manual review · `rewrite` no · `transform` no · `transform.rewrite` no · `fix` no

**Review** · ` type Job = { status: 'pending' | 'done', outputKey?: string } `

**Preferred** · ` type Job = { status: 'pending' } | { status: 'done', outputKey: string } `

**Edge case** · A recovery state with a provisional output belongs in the model if the domain allows it.

<details>
<summary>Supporting guidance and routing (2)</summary>

- L64 · External check · Types that represent both valid and invalid states are likely to lead to confusing and error-prone code.
- L65 · SKILL only · Prefer types that only represent valid states. Even if they are longer or harder to express, they will save you time and pain in the end!

</details>

[Narrowing](https://www.typescriptlang.org/docs/handbook/2/narrowing.html)

<a id="ts-066-02"></a>

## TS-066.02 · Canonical input and output forms

**Subrule of** [TS-066](partial.md#ts-066) Be Liberal in What You Accept and Strict in What You Produce · High confidence

**What the SKILL should teach** · Keep a canonical output type and a more permissive input shape when the same data crosses an API in both directions.

**How to apply it** · Name the normalized form and derive the accepted form where derivation is clear. Normalize at the boundary and confirm the declared return is assignable to the canonical type.

**Limits** · Partial&lt;T&gt; works when all omissions are legal. Define the input separately when required fields or representations differ.

- **Rule types** · Atomic, Relational, Composite, Utility N/A
- **Lint** · No · SKILL only
- **Edits** · Manual review · `rewrite` no · `transform` no · `transform.rewrite` no · `fix` no

**Review** · A parser shares { host?: string, port?: number \| string } between input and output even though both parsed values are always present.

**Preferred** · A parser accepts { host?: string, port?: number \| string } and returns { host: string, port: number }.

**Edge case** · An update that preserves omitted properties has patch semantics and may require a distinct operation.

[Functions and generics](https://www.typescriptlang.org/docs/handbook/2/functions.html)

<a id="ts-072-03"></a>

## TS-072.03 · Units in names

**Subrule of** [TS-072](partial.md#ts-072) Don’t Repeat Type Information in Documentation · High confidence

**What the SKILL should teach** · Name a unit when the type and context leave it ambiguous.

**How to apply it** · Inspect numeric inputs at both sides of a conversion. Make the unit explicit in the identifier or in a type the caller can distinguish.

**Limits** · Naming alone cannot establish a numeric value's unit. Renaming external keys can change a wire contract.

- **Rule types** · Atomic, Relational, Composite, Utility N/A
- **Lint** · No · SKILL only
- **Edits** · Manual review · `rewrite` no · `transform` no · `transform.rewrite` no · `fix` no

**Review** · A Worker passes delay to an API expecting milliseconds, while callers supply seconds.

**Preferred** · The Worker accepts delaySeconds, converts it to delayMs, and passes delayMs to the API.

**Edge case** · A named DurationMs type already communicates the unit at the declaration.

[ast-grep rule cheat sheet](https://ast-grep.github.io/cheatsheet/rule)

<a id="ts-080"></a>

## TS-080 · Push Null Values to the Perimeter of Your Types

**Partial AST-Grep → Needs SKILL** · High confidence · Sol A (Needs SKILL) · Sol B (Needs SKILL)

**Decision** · Determine which fields become available together before moving their absence to one outer object or validating them during construction. Nullable field syntax cannot show that invariant, so the heading belongs in skill guidance.

**What the SKILL should teach** · Represent values with correlated absence as one nullable group. Consider constructing an invariant-bearing class after all required fields are available.

**How to apply it** · Enumerate combinations and decide where to validate or assemble complete data. Use a single null check before reading the complete object, or validate required values in a class factory.

**Limits** · Nullability alone cannot establish that fields appear together. Independent properties may properly carry separate absence.

- **Rule types** · Atomic, Relational, Composite, Utility N/A
- **Lint** · No · SKILL only
- **Edits** · Manual review · `rewrite` no · `transform` no · `transform.rewrite` no · `fix` no

**Review** · ` type Range = { start: number | null, end: number | null } when both endpoints are supplied together. `

**Preferred** · ` type Range = { start: number, end: number } | null `

**Edge case** · Open-ended time ranges can validly have a start and no end. Preserve that state explicitly.

<details>
<summary>Supporting guidance and routing (3)</summary>

- L82 · SKILL only · Avoid designs in which one value being null or not null is implicitly related to another value being null or not null.
- L83 · SKILL only · Push null values to the perimeter of your API by making larger objects either null or fully non-null. This will make code clearer both for human readers and for the type checker.
- L84 · SKILL only · Consider creating a fully non-null class and constructing it when all values are available.

</details>

[Optional property semantics](https://www.typescriptlang.org/tsconfig/exactOptionalPropertyTypes.html)

<a id="ts-096-02"></a>

## TS-096.02 · Named result cases

**Subrule of** [TS-096](partial.md#ts-096) Use a Distinct Type for Special Values · High confidence

**What the SKILL should teach** · Use a tagged result when distinct kinds of absence or failure need different handling.

**How to apply it** · List the cases a caller must distinguish and define a discriminant for each. Check switches for exhaustiveness in TypeScript when adding another case.

**Limits** · One obvious absent case can use a nullish branch. A tag is valuable when real consumer behavior depends on the reason.

- **Rule types** · Atomic, Relational, Composite, Utility N/A
- **Lint** · No · SKILL only
- **Edits** · Manual review · `rewrite` no · `transform` no · `transform.rewrite` no · `fix` no

**Review** · readEntry returns null for both an absent record and a stale record that should be refreshed.

**Preferred** · readEntry returns { kind: 'missing' } \| { kind: 'stale', entry: Entry } \| { kind: 'found', entry: Entry }.

**Edge case** · If staleness is deliberately invisible to callers, represent it within the cache implementation.

[ast-grep rule cheat sheet](https://ast-grep.github.io/cheatsheet/rule)

<a id="ts-101-01"></a>

## TS-101.01 · Normalize optional boundary input

**Subrule of** [TS-101](partial.md#ts-101) Limit the Use of Optional Properties · High confidence

**What the SKILL should teach** · Normalize external input once into an internal type that exposes each guaranteed property as required.

**How to apply it** · Define distinct input and internal types. Validate and apply defaults as the Worker receives input, then constrain internal functions to the normalized type.

**Limits** · Some omission is meaningful and must survive normalization. Preserve explicit false, zero and empty values where they are valid.

- **Rule types** · Atomic, Relational, Composite, Utility N/A
- **Lint** · No · SKILL only
- **Edits** · Manual review · `rewrite` no · `transform` no · `transform.rewrite` no · `fix` no

**Review** · Several internal functions independently substitute defaults for an optional limit field.

**Preferred** · A boundary parser turns { limit?: number } into { limit: number } and readers use the required property.

**Edge case** · An omitted patch value may mean preserve an existing setting. Converting it to a default would clobber data.

[Optional property semantics](https://www.typescriptlang.org/tsconfig/exactOptionalPropertyTypes.html)

<a id="ts-111"></a>

## TS-111 · Prefer Unifying Types to Modeling Differences

**Needs SKILL → Needs SKILL** · High confidence · Sol A (Needs SKILL) · Sol B (Needs SKILL)

**Decision** · Unification depends on shared meaning, units, lifecycle, and control over the producers. Validators and conversion paths provide the evidence required to make that decision.

**What the SKILL should teach** · Unify representations when they have the same meaning and invariants. Normalize variation at an owned boundary where possible.

**How to apply it** · Compare validators, nullability, units, lifecycle and callers. Trace the mappings and decide which runtime normalization can move to ingress and which foreign shapes must stay distinct.

**Limits** · Repeated object shapes cannot establish shared meaning. Incompatible upstream contracts may need to coexist.

- **Rule types** · Atomic, Relational, Composite, Utility N/A
- **Lint** · No · SKILL only
- **Edits** · Manual review · `rewrite` no · `transform` no · `transform.rewrite` no · `fix` no

**Review** · Cache reads repeatedly convert CachedTenantId into TenantId despite applying the same ID rules.

**Preferred** · Decode the cached ID once into TenantId and share that type across the domain.

**Edge case** · A caller ID and a tenant ID can both be strings and require distinct treatment.

<details>
<summary>Supporting guidance and routing (5)</summary>

- L113 · SKILL only · Having distinct variants of the same type creates cognitive overhead and requires lots of conversion code.
- L114 · SKILL only · Rather than modeling slight variations on a type in your code, try to eliminate the variation so that you can unify to a single type.
- L115 · SKILL only · Unifying types may require some adjustments to runtime code.
- L116 · SKILL only · If the types aren’t in your control, you may need to model the variations.
- L117 · SKILL only · Don’t unify types that aren’t representing the same thing.

</details>

[ast-grep rule cheat sheet](https://ast-grep.github.io/cheatsheet/rule)

<a id="ts-118"></a>

## TS-118 · Prefer Imprecise Types to Inaccurate Types

**Needs SKILL → Needs SKILL** · High confidence · Sol A (Needs SKILL) · Sol B (Needs SKILL)

**Assessed separately**

- [TS-118.01](poor.md#ts-118-01) Type regression and editor behavior · Poor AST-Grep

**Decision** · The provider contract and runtime validation determine how much precision the type can support. Compiler fixtures and editor inspection cover inference, diagnostics, and completion as complexity grows.

**What the SKILL should teach** · Model facts the runtime actually guarantees. Represent unresolved constraints with unknown or a deliberately confined any, and inspect diagnostics and completions as the model gets more precise.

**How to apply it** · Check a type against a provider schema or runtime parser and try representative editor usage. Keep uncertain fields opaque and narrow where accessed.

**Limits** · Complicated annotations can look precise while encoding the wrong constraints. A syntax score cannot assess correctness or editor experience.

- **Rule types** · Atomic, Relational, Composite, Utility N/A
- **Lint** · No · SKILL only
- **Edits** · Manual review · `rewrite` no · `transform` no · `transform.rewrite` no · `fix` no

**Review** · A mapped type promises that every webhook kind has a payload object, although the provider sends one kind with null.

**Preferred** · Represent the reliably known webhook metadata and expose uncertain payloads as unknown pending runtime validation.

**Edge case** · An exact discriminated union is useful when validation establishes every supported tag and its payload.

<details>
<summary>Supporting guidance and routing (3)</summary>

- L120 · SKILL only · Avoid the uncanny valley of type safety: complex but inaccurate types are often worse than simpler, less precise types. If you cannot model a type accurately, do not model it inaccurately! Acknowledge the gaps using any or unknown.
- L121 · External check · [TS-118.01](poor.md#ts-118-01) · Pay attention to error messages and autocomplete as you make typings increasingly precise. It’s not just about correctness: developer experience matters, too.
- L122 · External check · [TS-118.01](poor.md#ts-118-01) · As your types grow more complex, your test suite for them should expand.

</details>

[Type tests](https://vitest.dev/guide/testing-types.html)

<a id="ts-128"></a>

## TS-128 · Avoid Types Based on Anecdotal Data

**Needs SKILL → Needs SKILL** · High confidence · Sol A (Needs SKILL) · Sol B (Needs SKILL)

**Decision** · Verify the API version and source of the type, then exercise the boundary with representative accepted and rejected payloads. A handwritten declaration can have the same syntax whether it came from samples or an authoritative schema.

**What the SKILL should teach** · Base external payload types on an authoritative contract. Prefer a supported client or maintained community definitions, or generate from the schema when those are unavailable.

**How to apply it** · Identify the source and API version, compare required and nullable fields, and regenerate or update types when the contract changes. Exercise representative accepted and rejected payloads at the runtime boundary.

**Limits** · Syntax cannot establish where a declaration came from or whether it tracks the deployed contract. A generated type alone provides no runtime validation.

- **Rule types** · Atomic, Relational, Composite, Utility N/A
- **Lint** · No · SKILL only
- **Edits** · Manual review · `rewrite` no · `transform` no · `transform.rewrite` no · `fix` no

**Review** · A sample shows customer.email is populated, so a handwritten DTO requires string for every customer.

**Preferred** · Use the provider's versioned Customer type and handle a nullable email at the integration boundary.

**Edge case** · Provider types may omit undocumented fields. Treat them as unknown until their contract is established.

<details>
<summary>Supporting guidance and routing (2)</summary>

- L130 · SKILL only · Avoid writing types by hand based on data that you’ve seen. It’s easy to misunderstand a schema or get nullability wrong.
- L131 · External check · Prefer types sourced from official clients or the community. If these don’t exist, generate TypeScript types from schemas.

</details>

[Workers types](https://developers.cloudflare.com/workers/languages/typescript/)

<a id="ts-142-02"></a>

## TS-142.02 · Assertion rationale and behavioral tests

**Subrule of** [TS-142](partial.md#ts-142) Hide Unsafe Type Assertions in Well-Typed Functions · High confidence

**What the SKILL should teach** · Explain what guarantees an unavoidable assertion and unit test the condition and its failure paths.

**How to apply it** · Point to the validating dependency or runtime invariant near the cast. Test supported inputs and malformed, missing or version-skewed values at the asserting function's entry point.

**Limits** · A comment can describe an invariant inaccurately. A syntax rule cannot establish whether the test exercises the assumption.

- **Rule types** · Atomic, Relational, Composite, Utility N/A
- **Lint** · No · SKILL only
- **Edits** · Manual review · `rewrite` no · `transform` no · `transform.rewrite` no · `fix` no

**Review** · Request metadata is asserted to be AuthenticatedContext with a comment that says only 'safe cast'.

**Preferred** · Cite the middleware invariant and test a missing session, wrong tenant, and valid context at the reader.

**Edge case** · If callers can bypass middleware, the reader needs to validate the metadata itself.

[Typed linting](https://typescript-eslint.io/getting-started/typed-linting/)

<a id="ts-147-04"></a>

## TS-147.04 · Meaning of unknown, object and the empty object type

**Subrule of** [TS-147](partial.md#ts-147) Use unknown Instead of any for Values with an Unknown Type · High confidence

**What the SKILL should teach** · Use unknown for any value, object for nonprimitive values, and {} only when the intent is any non-nullish value under strictNullChecks.

**How to apply it** · Compare the desired acceptance of strings, functions, arrays, null and undefined. Narrow further if the code needs a plain keyed record.

**Limits** · A bare type token cannot reveal which inputs are meaningful.

- **Rule types** · Atomic, Relational, Composite, Utility N/A
- **Lint** · No · SKILL only
- **Edits** · Manual review · `rewrite` no · `transform` no · `transform.rewrite` no · `fix` no

**Review** · ` function inspect(value: {}): string { return String(value) } when null and undefined are valid inputs. `

**Preferred** · ` function inspect(value: unknown): string { return String(value) } `

**Edge case** · If {} is intentionally part of NonNullable-like type behavior, replacing it with object excludes primitives.

[Typed linting](https://typescript-eslint.io/getting-started/typed-linting/) · [Narrowing](https://www.typescriptlang.org/docs/handbook/2/narrowing.html)

<a id="ts-170"></a>

## TS-170 · Think of Generics as Functions Between Types

**Needs SKILL → Needs SKILL** · High confidence · Sol A (Needs SKILL) · Sol B (Needs SKILL)

**Assessed separately**

- [TS-170.01](partial.md#ts-170-01) Type parameter names and documentation · Partial AST-Grep
- [TS-170.02](needs-skill.md#ts-170-02) Type parameter constraints · Needs SKILL

**Decision** · A generic’s accepted inputs and inferred outputs are design concerns best exercised with representative calls. A missing type-parameter tag can prompt review where public documentation has adopted that convention.

**What the SKILL should teach** · Describe a generic in terms of the input types it accepts and how they determine its output type. Constrain the domain to what the operation needs.

**How to apply it** · Review the declared relationship and try inferred calls with representative allowed and disallowed inputs. Preserve the subtype where callers rely on it.

**Limits** · An extends clause says little about whether the constraint matches the operation or whether callers can infer the argument.

- **Rule types** · Atomic, Relational, Composite, Utility N/A
- **Lint** · No · SKILL only
- **Edits** · Manual review · `rewrite` no · `transform` no · `transform.rewrite` no · `fix` no

**Review** · ` declare function getId<Value>(value: Value): string `

**Preferred** · ` declare function getId<Value extends { id: string }>(value: Value): Value['id'] `

**Edge case** · A constraint on a public type can exclude valid callers if it encodes incidental implementation details.

<details>
<summary>Supporting guidance and routing (4)</summary>

- L172 · SKILL only · Think of generic types as functions between types.
- L173 · SKILL only · [TS-170.02](needs-skill.md#ts-170-02) · Use extends to constrain the domain of type parameters, just as you’d use a type annotation to constrain a function parameter.
- L174 · Info · [TS-170.01](partial.md#ts-170-01) · Choose type parameter names that increase the legibility of your code, and write TSDoc for them.
- L175 · SKILL only · Think of generic functions and classes as conceptually defining generic types that are conducive to type inference.

</details>

[Functions and generics](https://www.typescriptlang.org/docs/handbook/2/functions.html)

<a id="ts-170-02"></a>

## TS-170.02 · Type parameter constraints

**Subrule of** [TS-170](needs-skill.md#ts-170) Think of Generics as Functions Between Types · High confidence

**What the SKILL should teach** · Constrain a type parameter when the mapping requires specific operations or structure.

**How to apply it** · Derive the bound from the implementation or lookup and exercise both an accepted subtype and a rejected out-of-domain input.

**Limits** · Unbounded generics are appropriate for identity and storage. Requiring extends by shape would misclassify those APIs.

- **Rule types** · Atomic, Relational, Composite, Utility N/A
- **Lint** · No · SKILL only
- **Edits** · Manual review · `rewrite` no · `transform` no · `transform.rewrite` no · `fix` no

**Review** · A property-access helper coerces a free Key through any to index its input.

**Preferred** · ` function get<Value, Key extends keyof Value>(value: Value, key: Key) { return value[key] } `

**Edge case** · An unconstrained type parameter can still be passed through unchanged or correlated with another parameter.

[Functions and generics](https://www.typescriptlang.org/docs/handbook/2/functions.html)

<a id="ts-183-02"></a>

## TS-183.02 · Single public overload with implementation

**Subrule of** [TS-183](partial.md#ts-183) Prefer Conditional Types to Overload Signatures · High confidence

**What the SKILL should teach** · Consider a single conditional public overload paired with a broader implementation signature when control-flow narrowing cannot prove the conditional result inside the function.

**How to apply it** · Compile the overload and verify each runtime branch against the declared return contract. Check direct and union callers with type tests.

**Limits** · The broader implementation signature can compile while a branch returns the wrong variant. The public overload deserves both type and runtime checks.

- **Rule types** · Atomic, Relational, Composite, Utility N/A
- **Lint** · No · SKILL only
- **Edits** · Manual review · `rewrite` no · `transform` no · `transform.rewrite` no · `fix` no

**Review** · A generic body uses a broad assertion to coerce every result to LookupResult&lt;T&gt;.

**Preferred** · Expose one generic overload with LookupResult&lt;T&gt;, implement using the full input and output unions, and test the matching branch results.

**Edge case** · An implementation that follows the conditional type directly with no assertion or extra overload can be clearer.

[Functions and generics](https://www.typescriptlang.org/docs/handbook/2/functions.html) · [Conditional types](https://www.typescriptlang.org/docs/handbook/2/conditional-types.html#distributive-conditional-types)

<a id="ts-193"></a>

## TS-193 · Use Template Literal Types to Model DSLs and Relationships Between Strings

**Needs SKILL → Needs SKILL** · High confidence · Sol A (Needs SKILL) · Sol B (Needs SKILL)

**Decision** · Use accepted and rejected strings to check whether the model reflects the real contract and helps consumers infer related values. External strings still require runtime validation.

**What the SKILL should teach** · Model string relationships with template literals when callers benefit from inference and the type reflects the runtime contract.

**How to apply it** · Write a few accepted and rejected strings. Add a mapped or conditional type only when it expresses a real relationship, then compare event names and values with runtime acceptance.

**Limits** · Typed strings do not validate external input. Broad interpolation, special keys and large unions can create inaccurate or expensive declarations.

- **Rule types** · Atomic, Relational, Composite, Utility N/A
- **Lint** · No · SKILL only
- **Edits** · Manual review · `rewrite` no · `transform` no · `transform.rewrite` no · `fix` no

**Review** · ` on(name: string, fn: (value: unknown) => void) for a fixed set of typed property-change events `

**Preferred** · `` on<K extends keyof State & string>(name: `${K}Changed`, fn: (value: State[K]) => void) ``

**Edge case** · A webhook accepts externally versioned identifiers at runtime. A closed template-literal union can incorrectly reject new valid strings.

<details>
<summary>Supporting guidance and routing (3)</summary>

- L195 · SKILL only · Use template literal types to model structured subsets of string types and domain-specific languages (DSLs).
- L196 · SKILL only · Combine template literal types with mapped and conditional types to capture nuanced relationships between types.
- L197 · SKILL only · Take care to avoid crossing the line into inaccurate types. Strive for uses of template literal types that improve developer experience without requiring knowledge of fancy language features.

</details>

[Conditional types](https://www.typescriptlang.org/docs/handbook/2/conditional-types.html#distributive-conditional-types)

<a id="ts-198-02"></a>

## TS-198.02 · Type testing tools

**Subrule of** [TS-198](poor.md#ts-198) Write Tests for Your Types · High confidence

**What the SKILL should teach** · Use established testing tools suited to the package and the assertion being made.

**How to apply it** · Follow the repository-supported DefinitelyTyped harness where applicable. In an application, use Vitest type checking, expect-type through TypeScript, or compiler-checked Type Challenges-style assertions. Use eslint-plugin-expect-type for display assertions.

**Limits** · A runtime-only test target cannot detect type regressions. Type Challenges-style helpers need compiler fixtures and can behave differently around any or intersections.

- **Rule types** · Atomic, Relational, Composite, Utility N/A
- **Lint** · No · SKILL only
- **Edits** · Manual review · `rewrite` no · `transform` no · `transform.rewrite` no · `fix` no

**Review** · Homegrown runtime typeof checks stand in for generic inference assertions.

**Preferred** · Compile expect-type assertions in the package's normal type-checking target.

**Edge case** · An established compile-only assertion tool can coexist with runtime tests of the same public API.

[Type tests](https://vitest.dev/guide/testing-types.html)

<a id="ts-204"></a>

## TS-204 · Pay Attention to How Types Display

**Poor AST-Grep → Needs SKILL** · High confidence · Sol A (Needs SKILL) · Sol B (Needs SKILL)

**Assessed separately**

- [TS-204.01](needs-skill.md#ts-204-01) Important display special cases · Needs SKILL
- [TS-204.02](poor.md#ts-204-02) Public type display regression tests · Poor AST-Grep

**Decision** · Judge display clarity from representative consumer use, then verify that any Resolve helper preserves assignability and inference. Compiler-pinned display assertions can catch presentation regressions for the cases that matter.

**What the SKILL should teach** · Review the public type as consumers see it and simplify displays that obscure useful fields.

**How to apply it** · Inspect editor Quick Info or declaration output as relevant. Consider a mapped Resolve helper on a plain object intersection when it improves the display. Compare assignability and inference across the change.

**Limits** · Equivalent types can print differently. A mapped helper can change callable signatures or affect unions, index signatures, and compiler work depending on its definition.

- **Rule types** · Atomic, Relational, Composite, Utility N/A
- **Lint** · No · SKILL only
- **Edits** · Manual review · `rewrite` no · `transform` no · `transform.rewrite` no · `fix` no

**Review** · A response tooltip shows TraceContext &amp; Payload &amp; InternalHeaders although consumers need the resulting fields.

**Preferred** · For a plain object response, compare the tooltip from Resolve&lt;TraceContext &amp; Payload &amp; InternalHeaders&gt; with the original.

**Edge case** · Mapping the properties of a callable intersection can lose its call signatures.

<details>
<summary>Supporting guidance and routing (4)</summary>

- L206 · SKILL only · There are many valid ways to display the same type. Some are clearer than others.
- L207 · SKILL only · TypeScript gives you some tools to control how types display, notably the Resolve generic. Make judicious use of this to clarify type display and hide implementation details.
- L208 · SKILL only · [TS-204.01](needs-skill.md#ts-204-01) · Consider handling important special cases of generic types to improve type display.
- L209 · External check · [TS-204.02](poor.md#ts-204-02) · Write tests for your generic types and their display to avoid regressions.

</details>

[Type tests](https://vitest.dev/guide/testing-types.html)

<a id="ts-204-01"></a>

## TS-204.01 · Important display special cases

**Subrule of** [TS-204](needs-skill.md#ts-204) Pay Attention to How Types Display · High confidence

**What the SKILL should teach** · Improve the display of generic cases consumers encounter frequently when their semantics support a simpler representation.

**How to apply it** · Inspect concrete instantiations for empty, unit and ordinary inputs before adding a special branch. Test both the apparent display and the contract.

**Limits** · Changing a branch for a prettier tooltip can modify assignability or distributivity. Prefer a special case only when it reflects the real API.

- **Rule types** · Atomic, Relational, Composite, Utility N/A
- **Lint** · No · SKILL only
- **Edits** · Manual review · `rewrite` no · `transform` no · `transform.rewrite` no · `fix` no

**Review** · An empty selection exposes a stack of mapped helpers in editor Quick Info.

**Preferred** · Use an explicit empty-result type when the runtime returns that exact shape for an empty selection.

**Edge case** · Treating an omitted selection as empty is wrong if the runtime interprets omission as select all.

[Type tests](https://vitest.dev/guide/testing-types.html)

<a id="ts-214"></a>

## TS-214 · Consider Codegen as an Alternative to Complex Types

**Needs SKILL → Needs SKILL** · High confidence · Sol A (Needs SKILL) · Sol B (Needs SKILL)

**Assessed separately**

- [TS-214.01](poor.md#ts-214-01) Check generated files in CI · Poor AST-Grep

**Decision** · Choose between generation and type-level computation by evaluating the source of truth and the cost of maintaining each representation. For checked-in outputs, regenerate in a clean CI checkout and check both tracked changes and new output files.

**What the SKILL should teach** · Consider code generation when complex types duplicate a stable schema or are hard to review at call sites.

**How to apply it** · Choose a canonical input, then compare a small generator that emits ordinary declarations with the cost of maintaining the type-level version.

**Limits** · A generator introduces a toolchain and an artifact lifecycle. Generic relationships inferred from arbitrary caller types still belong in TypeScript.

- **Rule types** · Atomic, Relational, Composite, Utility N/A
- **Lint** · No · SKILL only
- **Edits** · Manual review · `rewrite` no · `transform` no · `transform.rewrite` no · `fix` no

**Review** · A recursive conditional type decodes a checked-in endpoint schema at every use.

**Preferred** · A build script reads the endpoint schema and emits literal endpoint declarations.

**Edge case** · A generic helper derives its output from a caller-defined type that is unavailable at generation time.

<details>
<summary>Supporting guidance and routing (3)</summary>

- L216 · SKILL only · While type-level TypeScript is an impressively powerful tool, it’s not always the best tool for the job.
- L217 · SKILL only · For complex type manipulations, consider generating code and types as an alternative to writing type-level code. Your code generation tool can be written in ordinary TypeScript or any other language.
- L218 · External check · [TS-214.01](poor.md#ts-214-01) · Run codegen and git diff on your continuous integration system to make sure generated code stays in sync.

</details>

[TypeScript compiler options](https://www.typescriptlang.org/docs/handbook/compiler-options.html)

<a id="ts-225-03"></a>

## TS-225.03 · Limit key assertions to closed objects

**Subrule of** [TS-225](partial.md#ts-225) Know How to Iterate Over Objects · High confidence

**What the SKILL should teach** · Use a keyof assertion in for...in only when object ownership and the runtime key set are known.

**How to apply it** · Trace how the object is built. Confirm own string keys and constrain inherited keys through the construction or an own-property guard before asserting the key type.

**Limits** · An own-property guard alone says nothing about extra properties. for...in does not enumerate symbols. Validate externally supplied objects before asserting their keys.

- **Rule types** · Atomic, Relational, Composite, Utility N/A
- **Lint** · No · SKILL only
- **Edits** · Manual review · `rewrite` no · `transform` no · `transform.rewrite` no · `fix` no

**Review** · A loop casts every key of a caller-supplied Settings object to keyof Settings.

**Preferred** · A loop over a locally created string-keyed literal uses Object.hasOwn and casts to keyof typeof settings.

**Edge case** · Spreading caller data into a local literal can still introduce extra runtime keys.

[ast-grep rule cheat sheet](https://ast-grep.github.io/cheatsheet/rule)

<a id="ts-225-04"></a>

## TS-225.04 · Consider Map for dynamic collections

**Subrule of** [TS-225](partial.md#ts-225) Know How to Iterate Over Objects · High confidence

**What the SKILL should teach** · Consider Map when entries are a mutable collection or keys need identity as well as convenient iteration.

**How to apply it** · Compare native entry iteration, insertion order and key identity with caller expectations around JSON serialization and record shape.

**Limits** · Switching representation affects consumers and serialization. A record can remain simpler for configuration with stable string field names.

- **Rule types** · Atomic, Relational, Composite, Utility N/A
- **Lint** · No · SKILL only
- **Edits** · Manual review · `rewrite` no · `transform` no · `transform.rewrite` no · `fix` no

**Review** · A registry keyed by request objects coerces them into object property strings and collapses distinct requests.

**Preferred** · A Map&lt;Request, Handler&gt; preserves distinct request objects and iterates as [request, handler] pairs.

**Edge case** · A Worker exchanges a settings dictionary as a JSON object. A Map needs explicit serialization.

[ast-grep rule cheat sheet](https://ast-grep.github.io/cheatsheet/rule)

<a id="ts-231-02"></a>

## TS-231.02 · Missing-value behavior

**Subrule of** [TS-231](partial.md#ts-231) Use Record Types to Keep Values in Sync · High confidence

**What the SKILL should teach** · Decide the consequence of a missing entry before choosing a total table, a partial table or an explicit default.

**How to apply it** · Ask what an omitted mapping should do and exercise that path with the actual runtime input shape.

**Limits** · A total type covers known keys and says nothing about invalid runtime input.

- **Rule types** · Atomic, Relational, Composite, Utility N/A
- **Lint** · No · SKILL only
- **Edits** · Manual review · `rewrite` no · `transform` no · `transform.rewrite` no · `fix` no

**Review** · An absent policy row silently allows a new capability.

**Preferred** · Require a decision for each known capability and deny unknown input before lookup.

**Edge case** · A fallback label for an unrecognized display preference can be intentional.

[Type tests](https://vitest.dev/guide/testing-types.html)

<a id="ts-241"></a>

## TS-241 · Use Optional Never Properties to Model Exclusive Or

**Needs SKILL → Needs SKILL** · High confidence · Sol A (Needs SKILL) · Sol B (Needs SKILL)

**Assessed separately**

- [TS-241.01](poor.md#ts-241-01) Exact optional never · Poor AST-Grep

**Decision** · First decide what should happen when a structural input satisfies both branches. If the opposing key must be absent, verify optional never under the consumer’s exact optional property settings and validate the same condition at the runtime boundary.

**What the SKILL should teach** · Decide whether dual inputs are meaningful. If exclusive, use a discriminant where it fits or forbid the opposing property with optional never.

**How to apply it** · Model each accepted input as its own branch. Validate external input and compile a negative call using a variable with both fields.

**Limits** · Structural unions admit overlap. A discriminant chooses a branch but can still allow extra fields on non-fresh objects.

- **Rule types** · Atomic, Relational, Composite, Utility N/A
- **Lint** · No · SKILL only
- **Edits** · Manual review · `rewrite` no · `transform` no · `transform.rewrite` no · `fix` no

**Review** · ` type Source = { url: string } | { bytes: Uint8Array } `

**Preferred** · ` type Source = { url: string; bytes?: never } | { bytes: Uint8Array; url?: never } `

**Edge case** · An API whose two sources are complementary should define how to combine them.

<details>
<summary>Supporting guidance and routing (3)</summary>

- L243 · SKILL only · In TypeScript, “or” is “inclusive or”: A \| B means either A, B, or both.
- L244 · SKILL only · Consider the “both” possibility in your code, and either handle it or disallow it.
- L245 · SKILL only · Use tagged unions to model exclusive or where it’s convenient. Consider using optional never properties where it isn’t.

</details>

[Type tests](https://vitest.dev/guide/testing-types.html) · [Optional property semantics](https://www.typescriptlang.org/tsconfig/exactOptionalPropertyTypes.html)

<a id="ts-246"></a>

## TS-246 · Consider Brands for Nominal Typing

**Needs SKILL → Needs SKILL** · High confidence · Sol A (Needs SKILL) · Sol B (Needs SKILL)

**Assessed separately**

- [TS-246.01](needs-skill.md#ts-246-01) Choose a representation for the brand · Needs SKILL

**Decision** · Branding is justified when substituting structurally identical values would cause a domain error. Choose a representation that fits construction and serialization, and establish erased brands at a validated or trusted boundary.

**What the SKILL should teach** · Consider brands when structurally identical values have different meanings and mixing them would cause a bug.

**How to apply it** · Identify the substitution the compiler should reject, then choose where validated or trusted values enter each type.

**Limits** · Structural resemblance alone does not establish a useful need for a brand. Type assertions can create branded values without a runtime check.

- **Rule types** · Atomic, Relational, Composite, Utility N/A
- **Lint** · No · SKILL only
- **Edits** · Manual review · `rewrite` no · `transform` no · `transform.rewrite` no · `fix` no

**Review** · A queue identifier and a tenant identifier are both strings, and a tenant ID is accepted as a queue ID.

**Preferred** · The queue lookup accepts a QueueId produced by the trusted queue ID constructor.

**Edge case** · Two strings carry the same meaning across bindings, so keeping one type avoids unnecessary conversions.

<details>
<summary>Supporting guidance and routing (3)</summary>

- L248 · SKILL only · With nominal typing, a value has a type because you say it has a type, not because it has the same shape as that type.
- L249 · SKILL only · Consider attaching brands to distinguish primitive and object types that are semantically distinct but structurally identical.
- L250 · SKILL only · [TS-246.01](needs-skill.md#ts-246-01) · Be familiar with the various techniques for branding: properties on object types, string-based enums, private fields, and unique symbols.

</details>

[Type tests](https://vitest.dev/guide/testing-types.html)

<a id="ts-246-01"></a>

## TS-246.01 · Choose a representation for the brand

**Subrule of** [TS-246](needs-skill.md#ts-246) Consider Brands for Nominal Typing · High confidence

**What the SKILL should teach** · Choose an object marker, string enum, private class field or unique symbol according to the desired runtime representation and construction path.

**How to apply it** · Use a phantom unique symbol property for a branded primitive that should still be passed as its primitive value. Keep assertions in a validated constructor or trusted adapter.

**Limits** · Private fields require class values. An erased brand must be reestablished at an untyped boundary such as JSON input.

- **Rule types** · Atomic, Relational, Composite, Utility N/A
- **Lint** · No · SKILL only
- **Edits** · Manual review · `rewrite` no · `transform` no · `transform.rewrite` no · `fix` no

**Review** · A handler uses payload.queueId as QueueId on arbitrary JSON.

**Preferred** · A parser validates payload.queueId and returns a string &amp; { [queueBrand]: true } value.

**Edge case** · A finite set of literal keys may already have an adequate enum or literal union.

[Type tests](https://vitest.dev/guide/testing-types.html)

<a id="ts-257-02"></a>

## TS-257.02 · Choose where declarations ship

**Subrule of** [TS-257](poor.md#ts-257) Understand the Three Versions Involved in Type Declarations · High confidence

**What the SKILL should teach** · For a maintained TypeScript library, prefer shipping emitted declarations with the runtime release. Consider DefinitelyTyped when types have a separate maintainer or release path.

**How to apply it** · Review who can release the library, then inspect the packed artifact and run a consumer compilation to verify the intended declaration entry point.

**Limits** · JavaScript maintainers can also publish declarations, including JSDoc-generated declarations. Publishing elsewhere adds a separate compatibility and release cycle.

- **Rule types** · Atomic, Relational, Composite, Utility N/A
- **Lint** · No · SKILL only
- **Edits** · Manual review · `rewrite` no · `transform` no · `transform.rewrite` no · `fix` no

**Review** · A TypeScript package ships its JavaScript while users rely on an independently released declaration package that drifts.

**Preferred** · The package publishes declarations in the same release and exposes them through its supported entry points.

**Edge case** · An unmaintained upstream JavaScript package may be covered only through community declarations.

[TypeScript compiler options](https://www.typescriptlang.org/docs/handbook/compiler-options.html) · [Publishing declarations](https://www.typescriptlang.org/docs/handbook/declaration-files/publishing.html)

<a id="ts-266-03"></a>

## TS-266.03 · Deprecated API labels

**Subrule of** [TS-266](partial.md#ts-266) Use TSDoc for API Comments · High confidence

**What the SKILL should teach** · Put @deprecated on an API when it is deprecated and name the replacement when known.

**How to apply it** · Compare the declared deprecation list or release notes with published API comments. Confirm the editor shows the tag on the exported signature.

**Limits** · The declaration alone rarely establishes that a maintainer decided to deprecate it.

- **Rule types** · Atomic, Relational, Composite, Utility N/A
- **Lint** · No · SKILL only
- **Edits** · Manual review · `rewrite` no · `transform` no · `transform.rewrite` no · `fix` no

**Review** · A release retires sendLegacy but its exported signature has an ordinary summary.

**Preferred**

````
/** @deprecated Use enqueue with the same payload. */
export declare function sendLegacy(payload: Payload): void
````

**Edge case** · An experimental API can supersede an older API while both stay supported.

[ast-grep rule cheat sheet](https://ast-grep.github.io/cheatsheet/rule)

<a id="ts-277"></a>

## TS-277 · Mirror Types to Sever Dependencies

**Needs SKILL → Needs SKILL** · Medium confidence · Sol A (Poor AST-Grep) · Sol B (Needs SKILL)

**Assessed separately**

- [TS-277.01](poor.md#ts-277-01) Consumer dependency check · Poor AST-Grep
- [TS-277.02](strong.md#ts-277-02) Explicit Node imports in browser declarations · Strong AST-Grep

**Decision** · Mirroring depends on whether the dependency's identity is part of the contract, and a packed consumer fixture reveals indirect declaration dependencies. Under an adopted browser policy, checking explicit node: references covers more direct exposure than checking type re-exports alone.

**What the SKILL should teach** · Mirror the minimal contract locally when a dependency is incidental to a published API. Keep dependency-owned types where their identity or semantics are part of that contract.

**How to apply it** · Inspect exported input and output types. Use an adapter and a small structural interface when every supported caller needs only that interface.

**Limits** · Branded values, private members and richer external semantics can make a structural mirror incorrect.

- **Rule types** · Atomic, Relational, Composite, Utility N/A
- **Lint** · No · SKILL only
- **Edits** · Manual review · `rewrite` no · `transform` no · `transform.rewrite` no · `fix` no

**Review** · A Web API exposes a vendor cache client solely to call its get method.

**Preferred** · The API accepts a local cache-reader interface and adapts the vendor implementation internally.

**Edge case** · A vendor-specific adapter package may intentionally expose the vendor's capability types.

<details>
<summary>Supporting guidance and routing (3)</summary>

- L279 · External check · [TS-277.01](poor.md#ts-277-01) · Avoid transitive type dependencies in published npm modules.
- L280 · SKILL only · Use structural typing to sever dependencies that are nonessential.
- L281 · External check, Warning · [TS-277.01](poor.md#ts-277-01) · [TS-277.02](strong.md#ts-277-02) · Don’t force JavaScript users to depend on @types. Don’t force web developers to depend on Node.js.

</details>

[Publishing declarations](https://www.typescriptlang.org/docs/handbook/declaration-files/publishing.html)

<a id="ts-282"></a>

## TS-282 · Use Module Augmentation to Improve Types

**Needs SKILL → Needs SKILL** · High confidence · Sol A (Needs SKILL) · Sol B (Needs SKILL)

**Assessed separately**

- [TS-282.01](needs-skill.md#ts-282-01) Overloads that discourage legacy calls · Needs SKILL
- [TS-282.02](poor.md#ts-282-02) Runtime and overload agreement · Poor AST-Grep

**Decision** · An augmentation must resolve to the intended module and match implemented behavior. A deprecated overload can discourage using a result, while a consumer compile and runtime fixture show which overload is selected and what the call actually returns.

**What the SKILL should teach** · Use declaration or module augmentation when an existing API needs a type correction and runtime behavior supports the corrected contract.

**How to apply it** · Resolve the target module and check the augmentation file is included by consumers. Review overload selection and compare resulting signatures with the implementation.

**Limits** · An ambient module declared in a script can define or shadow a module instead of augmenting it. An augmentation cannot install runtime behavior.

- **Rule types** · Atomic, Relational, Composite, Utility N/A
- **Lint** · No · SKILL only
- **Edits** · Manual review · `rewrite` no · `transform` no · `transform.rewrite` no · `fix` no

**Review** · An augmentation declares a method the shipped client never implements.

**Preferred** · The extension installs the method and the augmentation declares its matching signature.

**Edge case** · Changing a module specifier or TypeScript module mode can change which declaration is affected.

<details>
<summary>Supporting guidance and routing (3)</summary>

- L284 · SKILL only · Use declaration merging to improve existing APIs or disallow problematic constructs.
- L285 · SKILL only · [TS-282.01](needs-skill.md#ts-282-01) · Use void or error string returns to “knock out” methods and mark them @deprecated.
- L286 · External check · [TS-282.02](poor.md#ts-282-02) · Remember that overloads only apply at the type level. Don’t make the types diverge from reality.

</details>

[Declaration merging](https://www.typescriptlang.org/docs/handbook/declaration-merging.html)

<a id="ts-282-01"></a>

## TS-282.01 · Overloads that discourage legacy calls

**Subrule of** [TS-282](needs-skill.md#ts-282) Use Module Augmentation to Improve Types · High confidence

**What the SKILL should teach** · Use @deprecated on a targeted legacy overload. Use a void or documented error-literal return only when it accurately describes runtime behavior and guides callers away from relying on a result.

**How to apply it** · Review supported and discouraged calls separately and verify overload selection and editor messages in a consumer fixture.

**Limits** · Void and error-literal returns affect use of the result. They still permit the call and do not implement a runtime restriction.

- **Rule types** · Atomic, Relational, Composite, Utility N/A
- **Lint** · No · SKILL only
- **Edits** · Manual review · `rewrite` no · `transform` no · `transform.rewrite` no · `fix` no

**Review** · An augmentation documents a legacy call as returning an error string even though it returns a live client.

**Preferred** · A discouraged reset overload actually returns undefined, declares void and points callers to resetSafe with @deprecated.

**Edge case** · A caller that ignores the return value can still invoke a void overload.

[Declaration merging](https://www.typescriptlang.org/docs/handbook/declaration-merging.html)

<a id="ts-288-02"></a>

## TS-288.02 · Arrow return annotation

**Subrule of** [TS-288](partial.md#ts-288) Prefer Type Annotations to Type Assertions · High confidence

**What the SKILL should teach** · Annotate an arrow's return type after its parameter list when a return contract needs to be checked.

**How to apply it** · Use `(input): Result => expression` and wrap the return type in Promise where required for async arrows. Use a complete function type when the shared contract also provides parameter types.

**Limits** · Arrow functions can benefit from contextual inference. A lint rule to add return annotations would impose a separate style requirement.

- **Rule types** · Atomic, Relational, Composite, Utility N/A
- **Lint** · No · SKILL only
- **Edits** · Manual review · `rewrite` no · `transform` no · `transform.rewrite` no · `fix` no

**Review** · ` const parse = (raw: string) => JSON.parse(raw) as Options `

**Preferred** · ` const parse = (raw: string): Options => decodeOptions(JSON.parse(raw)) `

**Edge case** · A contextually typed callback may need neither local parameter nor return annotations.

[Typed linting](https://typescript-eslint.io/getting-started/typed-linting/)

<a id="ts-304-02"></a>

## TS-304.02 · Reusable library callback types

**Subrule of** [TS-304](partial.md#ts-304) Apply Types to Entire Function Expressions When Possible · High confidence

**What the SKILL should teach** · Expose stable callback types library users can name when implementing common hooks or adapters.

**How to apply it** · Review package entry points from a consumer's perspective. Export a helper type when callers commonly write standalone implementations and need contextual typing.

**Limits** · Inline contextual typing may already cover simple callbacks. Publishing a named type makes that contract part of the package API.

- **Rule types** · Atomic, Relational, Composite, Utility N/A
- **Lint** · No · SKILL only
- **Edits** · Manual review · `rewrite` no · `transform` no · `transform.rewrite` no · `fix` no

**Review** · Consumers repeatedly reconstruct the parameter and return types for a reusable cache-miss hook.

**Preferred** · The package exports CacheMissHandler and consumers annotate their handler with it.

**Edge case** · Generic hooks may need a useful default or an inferred type parameter to remain practical.

[Functions and generics](https://www.typescriptlang.org/docs/handbook/2/functions.html)

<a id="ts-304-03"></a>

## TS-304.03 · Types derived from an existing signature

**Subrule of** [TS-304](partial.md#ts-304) Apply Types to Entire Function Expressions When Possible · High confidence

**What the SKILL should teach** · Use typeof to reuse an exact signature. Use Parameters and a rest tuple when a wrapper only changes the return type.

**How to apply it** · Check the wrapper against representative source calls. Preserve generics and overloads explicitly when extracting parameters would discard them.

**Limits** · Parameters uses the last signature of an overloaded function and does not capture this. Forward the receiver separately when required.

- **Rule types** · Atomic, Relational, Composite, Utility N/A
- **Lint** · No · SKILL only
- **Edits** · Manual review · `rewrite` no · `transform` no · `transform.rewrite` no · `fix` no

**Review** · A wrapper manually repeats two optional parameters and falls out of date when the source callback adds an option.

**Preferred** · ` const wrap = (...args: Parameters<typeof handle>): Promise<Result> => Promise.resolve(handle(...args)) `

**Edge case** · An overloaded handle may require a handwritten wrapper contract to preserve all supported calls.

[Functions and generics](https://www.typescriptlang.org/docs/handbook/2/functions.html)

<a id="ts-311"></a>

## TS-311 · Be aware of declaration merging for interface and type inlining for type.

**Needs SKILL → Needs SKILL** · High confidence · Sol A (Needs SKILL) · Sol B (Needs SKILL)

**Decision** · Declaration merging depends on the declared symbol and whether augmentation is a supported extension point. Inspect representative consumer hovers or diagnostics for alias expansion, which varies with compiler context.

**What the SKILL should teach** · Account for interface declaration merging and how the compiler may expand aliases in displayed types when choosing a public form.

**How to apply it** · Check whether an extension point intentionally merges across declarations. Inspect representative consumer diagnostics or hover output when readability of a named public type matters.

**Limits** · Alias display and preservation of names depend on compiler context. An AST scan cannot establish whether merging is intended or which type display consumers receive.

- **Rule types** · Atomic, Relational, Composite, Utility N/A
- **Lint** · No · SKILL only
- **Edits** · Manual review · `rewrite` no · `transform` no · `transform.rewrite` no · `fix` no

**Review** · A library declares two same-named aliases expecting their members to merge.

**Preferred** · Use an interface for the supported extension point and document the merge contract.

**Edge case** · An alias may intentionally prevent declaration merging and may still retain its name in editor output.

[Declaration merging](https://www.typescriptlang.org/docs/handbook/declaration-merging.html)

<a id="ts-346-02"></a>

## TS-346.02 · Existing schema as authority

**Subrule of** [TS-346](partial.md#ts-346) Know How to Reconstruct Types at Runtime · High confidence

**What the SKILL should teach** · Use an existing boundary specification as the authority when it already defines the payload contract.

**How to apply it** · Validate incoming data from that schema and generate TypeScript types from the same revision, for example using `json-schema-to-typescript` for JSON Schema. Compare regeneration and exercise representative input against the validator.

**Limits** · Type generation and runtime validation are separate operations. Custom keywords and refinements may require checks outside the generated TypeScript type.

- **Rule types** · Atomic, Relational, Composite, Utility N/A
- **Lint** · No · SKILL only
- **Edits** · Manual review · `rewrite` no · `transform` no · `transform.rewrite` no · `fix` no

**Review** · Hand-maintained `Webhook` interfaces add fields that the versioned JSON Schema rejects.

**Preferred** · Generate `Webhook` from the governing schema and validate received payloads using that schema.

**Edge case** · A schema for an external payload and a normalized internal model can legitimately diverge after parsing.

[Zod parsing](https://zod.dev/basics)

<a id="ts-346-03"></a>

## TS-346.03 · External TypeScript types

**Subrule of** [TS-346](partial.md#ts-346) Know How to Reconstruct Types at Runtime · High confidence

**What the SKILL should teach** · When an external TypeScript declaration must be the input, evaluate a schema generator for the exact constructs the declaration uses.

**How to apply it** · Generate from a pinned dependency version with `typescript-json-schema` or an equivalent. Review the generated schema, supplement runtime-only constraints and exercise the same validator used at the boundary.

**Limits** · Some TypeScript constructs or invariants have incomplete schema equivalents. A declaration updated independently from the external payload may itself be inaccurate.

- **Rule types** · Atomic, Relational, Composite, Utility N/A
- **Lint** · No · SKILL only
- **Edits** · Manual review · `rewrite` no · `transform` no · `transform.rewrite` no · `fix` no

**Review** · Trust a vendor declaration for inbound JSON without validating it.

**Preferred** · Generate and review a compatible validator and reject payloads that lack required vendor fields.

**Edge case** · A branded identifier can require a separate runtime format check if the emitted schema reduces it to a string.

[Zod parsing](https://zod.dev/basics)

<a id="ts-364"></a>

## TS-364 · Understand the Relationship Between Type Checking and Unit Testing

**Needs SKILL → Needs SKILL** · High confidence · Sol A (Needs SKILL) · Sol B (Needs SKILL)

**Assessed separately**

- [TS-364.01](needs-skill.md#ts-364-01) Test the contract at the right layer · Needs SKILL
- [TS-364.02](needs-skill.md#ts-364-02) Invalid input at a runtime boundary · Needs SKILL

**Decision** · Use compiler-checked fixtures for static contract rejection and runtime assertions for observable outcomes. A malformed public request warrants a behavior test when it can reach the handler and trigger a state change.

**What the SKILL should teach** · Use type checking for whole classes of static contract errors and unit tests for observable behavior on selected inputs.

**How to apply it** · Run the relevant compiler projects and identify behavioral examples that types cannot establish. Review whether a test checks an input-output, state or error-handling promise.

**Limits** · A passing compiler build cannot prove ordering, storage effects or correctness of external data. Passing tests cover their selected cases.

- **Rule types** · Atomic, Relational, Composite, Utility N/A
- **Lint** · No · SKILL only
- **Edits** · Manual review · `rewrite` no · `transform` no · `transform.rewrite` no · `fix` no

**Review** · A typed retry policy has no test for whether it stops after its configured attempts.

**Preferred** · Check option types with the compiler and test the observed attempt count with a controlled dependency.

**Edge case** · An exported generic API can need compile-time type assertions even when its runtime behavior is straightforward.

<details>
<summary>Supporting guidance and routing (4)</summary>

- L366 · SKILL only · Type checking and unit testing are different, complementary techniques for demonstrating program correctness. You want both.
- L367 · External check · Unit tests demonstrate correct behavior on particular inputs, while type checking eliminates whole classes of incorrect behaviors.
- L368 · SKILL only · [TS-364.01](needs-skill.md#ts-364-01) · Rely on the type checker to check types. Write unit tests for behaviors that can’t be checked with types.
- L369 · SKILL only · [TS-364.02](needs-skill.md#ts-364-02) · Avoid testing inputs that would be type errors unless there are concerns about security or data corruption.

</details>

[Type tests](https://vitest.dev/guide/testing-types.html)

<a id="ts-364-01"></a>

## TS-364.01 · Test the contract at the right layer

**Subrule of** [TS-364](needs-skill.md#ts-364) Understand the Relationship Between Type Checking and Unit Testing · High confidence

**What the SKILL should teach** · Use compile-time checks for assignability and unit tests for outcomes the type system cannot express.

**How to apply it** · Verify intentionally rejected calls with compile-time fixtures where static API behavior needs coverage. Exercise normalization, persistence and side effects with runtime assertions.

**Limits** · Running a unit suite through a transpiler may skip type checking. A compile-time negative fixture must be included in a compiler check.

- **Rule types** · Atomic, Relational, Composite, Utility N/A
- **Lint** · No · SKILL only
- **Edits** · Manual review · `rewrite` no · `transform` no · `transform.rewrite` no · `fix` no

**Review** · Force an invalid union member through the compiler in a runtime test whose only purpose is to check static rejection.

**Preferred** · Use a checked `@ts-expect-error` fixture for the invalid union member and test the valid branches' runtime outcomes.

**Edge case** · Runtime schemas still need direct behavior checks at data boundaries.

[Type tests](https://vitest.dev/guide/testing-types.html)

<a id="ts-364-02"></a>

## TS-364.02 · Invalid input at a runtime boundary

**Subrule of** [TS-364](needs-skill.md#ts-364) Understand the Relationship Between Type Checking and Unit Testing · High confidence

**What the SKILL should teach** · Test rejection of invalid input when it can arrive from an untyped client or corrupt persistent state.

**How to apply it** · Exercise the real handler with a malformed request and assert its rejection and absence of persistent writes. Keep compiler checks for typed internal calls.

**Limits** · A type assertion in a unit test only mimics the boundary if the exercised path actually receives untrusted data.

- **Rule types** · Atomic, Relational, Composite, Utility N/A
- **Lint** · No · SKILL only
- **Edits** · Manual review · `rewrite` no · `transform` no · `transform.rewrite` no · `fix` no

**Review** · The test suite covers valid requests and assumes the Job type prevents malformed HTTP input.

**Preferred** · Send a request with an invalid job ID and assert a 400 response with no storage update.

**Edge case** · A private helper called only after successful parsing can rely on the proven internal contract.

[Type tests](https://vitest.dev/guide/testing-types.html)

<a id="ts-384"></a>

## TS-384 · Refining Types Step by Step

**Needs SKILL → Needs SKILL** · High confidence · Sol A (Needs SKILL) · Sol B (Needs SKILL)

**Decision** · Refine the type at the point where a real check establishes the next invariant. Compile callers and test both accepted and rejected inputs after each step.

**What the SKILL should teach** · Refine types in steps that expose each new invariant and keep the code testable.

**How to apply it** · Start at an actual data producer, preserve uncertainty until its check, then model the next verified invariant. Run type checks and focused behavior tests after each step.

**Limits** · An AST snapshot cannot determine which invariant the next change should introduce or whether it reflects real data.

- **Rule types** · Atomic, Relational, Composite, Utility N/A
- **Lint** · No · SKILL only
- **Edits** · Manual review · `rewrite` no · `transform` no · `transform.rewrite` no · `fix` no

**Review** · Cast a whole queue payload directly to the final event union.

**Preferred** · Validate the envelope, distinguish its event variants, then narrow each variant before using its fields.

**Edge case** · A migration may temporarily accept both envelope versions and keep that distinction explicit.

[Narrowing](https://www.typescriptlang.org/docs/handbook/2/narrowing.html)

<a id="ts-389"></a>

## TS-389 · Type Parameter Defaults

**Partial AST-Grep → Needs SKILL** · High confidence · Sol A (Needs SKILL) · Sol B (Needs SKILL)

**Decision** · A stable API meaning for omitted arguments is what justifies the default. This needs design guidance and compiler examples covering omission, inference and explicit overrides, so matching a default is insufficient.

**What the SKILL should teach** · Default a type parameter when omitted uses should share a stable, meaningful choice.

**How to apply it** · Check omitted, inferred, and explicitly supplied arguments at actual consumers. Keep the default within its constraint and consider effects on public declarations.

**Limits** · A default can hide an accidental omission and does not ask TypeScript to infer arbitrary remaining parameters after explicit arguments.

- **Rule types** · Atomic, Relational, Composite, Utility N/A
- **Lint** · No · SKILL only
- **Edits** · Manual review · `rewrite` no · `transform` no · `transform.rewrite` no · `fix` no

**Review** · Every consumer writes `ApiResult<User, Error>` even though the API has a stable standard error.

**Preferred** · Define `type ApiResult<T, E = Error> = { data: T } | { error: E }` and keep custom errors explicit.

**Edge case** · Defaulting to any throws away information and can let an incorrect caller pass unnoticed.

[Functions and generics](https://www.typescriptlang.org/docs/handbook/2/functions.html)

<a id="ts-400"></a>

## TS-400 · Design types to make your code safer and more understandable

**Needs SKILL → Needs SKILL** · High confidence · Sol A (Needs SKILL) · Sol B (Needs SKILL)

**Assessed separately**

- [TS-400.01](partial.md#ts-400-01) Optional data coupled to a state · Partial AST-Grep

**Decision** · An optional payload next to a literal status tag can expose a state model worth reviewing. Knowing which fields belong to each state and whether the representation helps callers still requires domain judgment.

**What the SKILL should teach** · Represent a relationship in the type when it makes invalid domain states unrepresentable or simplifies callers' control flow.

**How to apply it** · Ask which fields are meaningful in each state and whether a caller can create an impossible combination. Use a discriminated union when variants have distinct fields, then check consumers narrow on its tag.

**Limits** · The value of the model depends on the supported states and how callers consume them. Incoming JSON still needs runtime validation.

- **Rule types** · Atomic, Relational, Composite, Utility N/A
- **Lint** · No · SKILL only
- **Edits** · Manual review · `rewrite` no · `transform` no · `transform.rewrite` no · `fix` no

**Review** · ` { status: 'queued' | 'done', output?: string } allows a done job without output. `

**Preferred** · ` { status: 'queued' } | { status: 'done', output: string } requires output when done. `

**Edge case** · A job whose output is written asynchronously may need a distinct intermediate state.

[ast-grep rule cheat sheet](https://ast-grep.github.io/cheatsheet/rule)

<a id="ts-401"></a>

## TS-401 · Model complex APIs using generic types and type-level programming

**Needs SKILL → Needs SKILL** · High confidence · Sol A (Needs SKILL) · Sol B (Needs SKILL)

**Assessed separately**

- [TS-401.01](partial.md#ts-401-01) Correlation of generic indexed arguments · Partial AST-Grep

**Decision** · An indexed payload keyed by a generic parameter can lose correlation when the key is a union. Use the search for that signature as a targeted prompt, then compile representative accepted and rejected calls to decide which model fits the API.

**What the SKILL should teach** · Use generics to preserve relationships across API inputs and outputs. Add type-level machinery where it yields a usable contract for callers.

**How to apply it** · Start with representative and rejected calls. Try an indexed access or a constrained generic before a conditional type. Compile examples to verify inference, including union inputs.

**Limits** · Generic syntax alone cannot establish API quality. Conditional types can distribute over unions unexpectedly, and a precise internal type can produce confusing consumer errors.

- **Rule types** · Atomic, Relational, Composite, Utility N/A
- **Lint** · No · SKILL only
- **Edits** · Manual review · `rewrite` no · `transform` no · `transform.rewrite` no · `fix` no

**Review** · A reader takes any key and returns string \| number for every lookup, forcing consumers to narrow again.

**Preferred** · ` get<K extends keyof Settings>(key: K): Settings[K] preserves the value type associated with a valid key. `

**Edge case** · A runtime string from a URL must be validated before it can act as a key of Settings.

[Type tests](https://vitest.dev/guide/testing-types.html) · [Functions and generics](https://www.typescriptlang.org/docs/handbook/2/functions.html)
