# Strong AST-Grep

See [reviewed implementations](../rules/index.md) for the current diagnostics, file scopes and test results. The assessments below preserve the original design proposals.

[Review index](index.md) · [Utility catalog](utilities.md) · [Structured data](review.json)

**1 original headings · 28 subrules**

The written violation can be identified under the stated scope. Error severity also depends on whether the project adopts that policy. All matchers, severities and edits are design projections. Examples include fragments and review scenarios. A preferred example illustrates a direction and only constitutes a proposed edit where the capability is marked conditional or recommended.

| ID and assessment | Disposition | Role |
| --- | --- | --- |
| [TS-005.01](strong.md#ts-005-01) Redundant scalar annotations on local let declarations | Info | Subrule |
| [TS-007.01](strong.md#ts-007-01) Suppression in negative type tests | Warning | Subrule |
| [TS-011.02](strong.md#ts-011-02) Expanded Omit expression | Search only | Subrule |
| [TS-015.01](strong.md#ts-015-01) Primitive annotations on mutable locals | Info | Subrule |
| [TS-051.02](strong.md#ts-051-02) Explicit Promise return on a plain function | Warning | Subrule |
| [TS-077.01](strong.md#ts-077-01) Explicit outer nullable alias | Warning | Subrule |
| [TS-107.01](strong.md#ts-107-01) Adjacent parameters with identical annotations | Warning | Subrule |
| [TS-133.01](strong.md#ts-133-01) Explicit bare any returns | Error | Subrule |
| [TS-147.01](strong.md#ts-147-01) Explicit any catch binding | Warning | Subrule |
| [TS-158.01](strong.md#ts-158-01) Explicit any type | Warning | Subrule |
| [TS-188.01](strong.md#ts-188-01) Naked type-parameter checks | Search only | Subrule |
| [TS-231.01](strong.md#ts-231-01) Explicit contract on a named registry | Warning | Subrule |
| [TS-236.02](strong.md#ts-236-02) Label inline rest tuple elements | Hint | Subrule |
| [TS-252.01](strong.md#ts-252-01) Check manifest placement for build-only packages | Warning | Subrule |
| [TS-277.02](strong.md#ts-277-02) Explicit Node imports in browser declarations | Warning | Subrule |
| [TS-294.01](strong.md#ts-294-01) Wrapper spellings in type references | Warning | Subrule |
| [TS-310.01](strong.md#ts-310-01) Plain object aliases under an interface convention | Info | Subrule |
| [TS-330](strong.md#ts-330) Avoid Numeric Index Signatures | Warning | Original |
| [TS-335.01](strong.md#ts-335-01) Enum declarations | Warning | Subrule |
| [TS-335.02](strong.md#ts-335-02) Constructor parameter properties | Warning | Subrule |
| [TS-335.03](strong.md#ts-335-03) Triple-slash reference directives | Search only | Subrule |
| [TS-335.04](strong.md#ts-335-04) Class member accessibility modifiers | Search only | Subrule |
| [TS-386.02](strong.md#ts-386-02) Inline object-style Worker contract | Info | Subrule |
| [TS-390.01](strong.md#ts-390-01) Find explicit any constraints | Search only | Subrule |
| [TS-391.01](strong.md#ts-391-01) Flag authored namespace declarations | Warning | Subrule |
| [TS-394.01](strong.md#ts-394-01) Catch-all ambient package shims | Search only | Subrule |
| [TS-395.02](strong.md#ts-395-02) Locate explicit global augmentations | Search only | Subrule |
| [TS-402.01](strong.md#ts-402-01) Top types in explicit unions | Hint | Subrule |
| [TS-403.01](strong.md#ts-403-01) Literal null tag in typeof comparisons | Warning | Subrule |

<a id="ts-005-01"></a>

## TS-005.01 · Redundant scalar annotations on local let declarations

**Subrule of** [TS-005](partial.md#ts-005) Get full safety with a minimum of type annotations · Medium confidence

**What to enforce** · Consider inference for mutable block-local variables initialized with primitive literals of the same annotated type.

**Matcher design** · Select the type_annotation of a single let declarator inside a function block. Pair a direct string, number or boolean annotation with the corresponding quoted literal, decimal integer or boolean keyword in an any rule. Require a plain identifier, rejecting const, destructuring and computed initializers.

**Limits** · Apply a fix only to comment-free standalone declarations with a simple identifier and a plain string, number, or boolean literal. The replacement must preserve the declaration and initializer spelling. Const inference can preserve a narrower literal type.

- **Rule types** · Composite primary · Atomic, Relational, Utility supporting
- **Utilities** · [`scalar-local`](utilities.md#scalar-local)
- **Lint** · Info · `ts-refinement-005-01` · TypeScript · Handwritten application source
- **Diagnostic** · Consider removing the explicit primitive type if this local should use inference.
- **Edits** · Review-required suggestion · `rewrite` no · `transform` no · `transform.rewrite` no · `fix` conditional

**Edit conditions** · Delete only the annotation under the literal and trivia guards. The scope requires a lint matcher. The fix needs no computed text.

**Review** · ` let retries: number = 3 `

**Preferred** · ` let retries = 3 `

**Edge case** · let code: number = computeCode() requires checking the inferred return type and is outside the literal subset.

[Functions and generics](https://www.typescriptlang.org/docs/handbook/2/functions.html) · [Rule objects](https://ast-grep.github.io/reference/rule.html) · [Fix ranges and templates](https://ast-grep.github.io/reference/yaml/fix.html)

<a id="ts-007-01"></a>

## TS-007.01 · Suppression in negative type tests

**Subrule of** [TS-007](poor.md#ts-007) Test your types (especially the complex ones) · High confidence

**What to enforce** · If dedicated negative type-test fixtures use TypeScript directives, flag line-comment @ts-ignore where an absence of diagnostics should fail the test.

**Matcher design** · Scope files to the adopted negative fixture paths. Match comment nodes whose text starts with // followed by optional whitespace and @ts-ignore at a word boundary.

**Limits** · This checks one written suppression form. A directive may intentionally tolerate compiler-version differences, and replacement can change fixture behavior.

- **Rule types** · Atomic primary · Relational, Composite, Utility N/A
- **Lint** · Warning · `ts-refinement-007-01` · TypeScript · Authored type-test fixtures
- **Diagnostic** · Use an expected-error directive if this line should fail when the compiler stops reporting the error.
- **Edits** · Diagnostic only · `rewrite` no · `transform` no · `transform.rewrite` no · `fix` no

**Review**

````
// @ts-ignore
route(67)
````

**Preferred**

````
// @ts-expect-error route requires a path string
route(67)
````

**Edge case** · A cross-version fixture may explicitly allow a diagnostic to come and go.

[Type tests](https://vitest.dev/guide/testing-types.html) · [Rule objects](https://ast-grep.github.io/reference/rule.html)

<a id="ts-011-02"></a>

## TS-011.02 · Expanded Omit expression

**Subrule of** [TS-011](partial.md#ts-011) Derive and transform types so you don’t repeat yourself · Medium confidence

**What to enforce** · Find inline projections that may be clearer as the standard Omit utility.

**Matcher design** · Use an object pattern in type Alias = Pick&lt;$T, Exclude&lt;keyof $T, $K&gt;&gt; with generic_type as the selector. Reuse $T to require the same written type. A CLI replacement or YAML fix can emit Omit&lt;$T, $K&gt;.

**Limits** · Rewrite only where Pick, Exclude and Omit resolve to the standard utilities, $K satisfies the property-key constraint and the replaced text has no comments to preserve. Type-check the change.

- **Rule types** · Atomic primary · Relational, Composite, Utility N/A
- **Lint** · No · Search only
- **Edits** · Review-required suggestion · `rewrite` conditional · `transform` no · `transform.rewrite` no · `fix` conditional

**Edit conditions** · A direct template can retain both type arguments for a reviewed migration. Name resolution and key constraints require compiler confirmation.

**Review** · ` type PublicUser = Pick<User, Exclude<keyof User, 'secret'>> `

**Preferred** · ` type PublicUser = Omit<User, 'secret'> `

**Edge case** · Exclude allows a second type argument outside the keyof any constraint that Omit imposes.

[Rule objects](https://ast-grep.github.io/reference/rule.html) · [Fix ranges and templates](https://ast-grep.github.io/reference/yaml/fix.html)

<a id="ts-015-01"></a>

## TS-015.01 · Primitive annotations on mutable locals

**Subrule of** [TS-015](partial.md#ts-015) Avoid Cluttering Your Code with Inferable Types · Medium confidence

**What to enforce** · If the team adopts this convention, flag the written primitive annotation on a plain function-local let initialized by a literal of that primitive.

**Matcher design** · Match variable_declarator in a let declaration inside a function body. Use alternatives pairing string, boolean or number annotations with a quoted string, true or false, or a decimal integer token. Use a YAML fix on the declarator to keep its identifier and initializer.

**Limits** · Limit fixes to bare identifiers and direct matching literals with no comments in the replaced span. Check under the project compiler settings. Exclude const because it can retain literal types, and leave contextual expressions and other numeric spellings outside this check.

- **Rule types** · Composite primary · Atomic, Relational, Utility supporting
- **Utilities** · [`scalar-local`](utilities.md#scalar-local)
- **Lint** · Info · `ts-refinement-015-01` · TypeScript · Handwritten application source
- **Diagnostic** · Remove the redundant primitive annotation from this local initializer.
- **Edits** · Review-required suggestion · `rewrite` no · `transform` no · `transform.rewrite` no · `fix` conditional

**Edit conditions** · Reuse the original binding and initializer. A scoped fix avoids stripping unrelated annotation forms.

**Review** · ` let retries: number = 3 `

**Preferred** · ` let retries = 3 `

**Edge case** · let retries: 0 \| 3 = 3 supplies a narrower contract.

[Typed linting](https://typescript-eslint.io/getting-started/typed-linting/) · [Rule objects](https://ast-grep.github.io/reference/rule.html) · [Fix ranges and templates](https://ast-grep.github.io/reference/yaml/fix.html)

<a id="ts-051-02"></a>

## TS-051.02 · Explicit Promise return on a plain function

**Subrule of** [TS-051](partial.md#ts-051) Use async Functions Instead of Callbacks to Improve Type Flow · High confidence

**What to enforce** · If the project adopts the convention, flag ordinary function declarations with a written Promise&lt;T&gt; return and no async modifier.

**Matcher design** · Anchor function_declaration with node text starting in function. Use has on the return_type field with a contextual pattern selecting the type_annotation for Promise&lt;$T&gt;.

**Limits** · The scoped match checks spelling. Inferred and aliased return types need a type-aware rule. Confirm global Promise resolution, stable promise identity, and throw and rejection behavior before editing.

- **Rule types** · Composite primary · Atomic, Relational supporting · Utility N/A
- **Lint** · Warning · `ts-refinement-051-02` · TypeScript · Handwritten application source
- **Diagnostic** · Review promise identity and error timing, then declare this function async where the contract permits it.
- **Edits** · Diagnostic only · `rewrite` no · `transform` no · `transform.rewrite` no · `fix` no

**Review** · ` function read(): Promise<Job> { return jobs.read(id) } `

**Preferred** · ` async function read(): Promise<Job> { return jobs.read(id) } `

**Edge case** · A memoized loader may intentionally return the existing Promise object to callers.

[Functions and generics](https://www.typescriptlang.org/docs/handbook/2/functions.html) · [Promise-returning functions](https://typescript-eslint.io/rules/promise-function-async/) · [Rule objects](https://ast-grep.github.io/reference/rule.html)

<a id="ts-077-01"></a>

## TS-077.01 · Explicit outer nullable alias

**Subrule of** [TS-077](partial.md#ts-077) Avoid Including null or undefined in Type Aliases · High confidence

**What to enforce** · If the project adopts this convention, flag a null or undefined type written directly at the alias value or as an outer union alternative.

**Matcher design** · Anchor type_alias_declaration on its value field. Match `explicit-nullish-type` using direct-child recursion through union_type and parenthesized_type. A bounded has at each step keeps unrelated descendant properties and arguments outside the match.

**Limits** · No descent into type arguments, object properties or callable branches. Aliases with explicit absence in their contract may need an exception. Changing an exported alias requires reviewing its callers.

- **Rule types** · Relational primary · Atomic, Composite, Utility supporting
- **Utilities** · [`explicit-nullish-type`](utilities.md#explicit-nullish-type)
- **Lint** · Warning · `ts-refinement-077-01` · TypeScript · Handwritten application source
- **Diagnostic** · Move the explicit null or undefined branch to the use site if this alias names a present value.
- **Edits** · Diagnostic only · `rewrite` no · `transform` no · `transform.rewrite` no · `fix` no

**Review** · ` type Position = number | null | undefined `

**Preferred**

````
type Position = number
declare function search(): Position | undefined
````

**Edge case** · type Position = { offset: number \| null } has a required object with a nullable member and stays outside this rule.

[Relational traversal](https://ast-grep.github.io/guide/rule-config/relational-rule)

<a id="ts-107-01"></a>

## TS-107.01 · Adjacent parameters with identical annotations

**Subrule of** [TS-107](partial.md#ts-107) Avoid Repeated Parameters of the Same Type · High confidence

**What to enforce** · Flag consecutive plain required parameters with the same written type.

**Matcher design** · Anchor a required_parameter in formal_parameters. Use ordered all to bind the annotation, then precedes with a stop rule for the next required or optional parameter. Require that next parameter to be a simple annotated required parameter with the same written type. Skip punctuation and intervening comments.

**Limits** · This scoped check sees syntax equality. It misses equivalent aliases and annotations outside the supported forms. A signature change needs caller review.

- **Rule types** · Relational primary · Atomic, Composite supporting · Utility N/A
- **Lint** · Warning · `ts-refinement-107-01` · TypeScript · Handwritten application source
- **Diagnostic** · Give these parameters distinct domain types or use named options if callers can swap them.
- **Edits** · Diagnostic only · `rewrite` no · `transform` no · `transform.rewrite` no · `fix` no

**Review** · ` function move(from: string, to: string) {} `

**Preferred** · ` function move({ from, to }: MoveOptions) {} `

**Edge case** · With from: SourceKey and to: string, the rule misses that SourceKey aliases string.

[Functions and generics](https://www.typescriptlang.org/docs/handbook/2/functions.html) · [Relational traversal](https://ast-grep.github.io/guide/rule-config/relational-rule)

<a id="ts-133-01"></a>

## TS-133.01 · Explicit bare any returns

**Subrule of** [TS-133](partial.md#ts-133) Use the Narrowest Possible Scope for any Types · High confidence

**What to enforce** · Reject a written bare any return annotation in project-owned signatures.

**Matcher design** · Select explicit return positions on supported declarations, methods, overloads, expressions, arrows and function types. Check the immediate return annotation or the direct result type of a function type for the bare predefined any. Permit transparent grouping. Exclude body annotations, Promise&lt;any&gt; and other nested uses.

**Limits** · This covers explicit bare any, including parentheses. Aliases, Promise&lt;any&gt; and inferred any require type-aware checks. Updating caller-visible types needs review.

- **Rule types** · Composite primary · Atomic, Relational, Utility supporting
- **Utilities** · [`direct-any-return`](utilities.md#direct-any-return)
- **Lint** · Error · `ts-refinement-133-01` · TypeScript · Handwritten application source
- **Diagnostic** · Give this function a checked result type or return unknown for callers to narrow.
- **Edits** · Diagnostic only · `rewrite` no · `transform` no · `transform.rewrite` no · `fix` no

**Review** · ` function decode(raw: string): any { return JSON.parse(raw) } `

**Preferred** · ` function decode(raw: string): unknown { return JSON.parse(raw) } `

**Edge case** · A project-owned wrapper can expose unknown around an external declaration that returns any.

[Typed linting](https://typescript-eslint.io/getting-started/typed-linting/) · [Rule objects](https://ast-grep.github.io/reference/rule.html)

<a id="ts-147-01"></a>

## TS-147.01 · Explicit any catch binding

**Subrule of** [TS-147](partial.md#ts-147) Use unknown Instead of any for Values with an Unknown Type · Medium confidence

**What to enforce** · Report explicit bare any in the annotation of a catch parameter.

**Matcher design** · Anchor predefined_type with the exact text any as the type of an identifier catch binding. For a reviewed fix, restrict the statement block to a single throw of the same captured identifier and replace only the type token.

**Limits** · Apply the fix only to an identifier binding with a sole throw of that identifier and no annotation trivia to preserve. Review catch bodies that read properties and rerun the compiler after edits.

- **Rule types** · Relational primary · Atomic supporting · Composite, Utility N/A
- **Lint** · Warning · `ts-refinement-147-01` · TypeScript · Handwritten application source
- **Diagnostic** · Use unknown for the catch value and narrow it before inspecting its properties.
- **Edits** · Review-required suggestion · `rewrite` no · `transform` no · `transform.rewrite` no · `fix` conditional

**Edit conditions** · Retain the value-producing expression and change only the binding annotation. The body and its consumers must already accept unknown.

**Review** · try { run() } catch (err: any) { throw err }

**Preferred** · try { run() } catch (err: unknown) { throw err }

**Edge case** · A catch body reading err.message needs narrowing because code can throw a non-Error value.

[Typed linting](https://typescript-eslint.io/getting-started/typed-linting/) · [Narrowing](https://www.typescriptlang.org/docs/handbook/2/narrowing.html) · [Relational traversal](https://ast-grep.github.io/guide/rule-config/relational-rule) · [Fix ranges and templates](https://ast-grep.github.io/reference/yaml/fix.html)

<a id="ts-158-01"></a>

## TS-158.01 · Explicit any type

**Subrule of** [TS-158](partial.md#ts-158) Avoid Soundness Traps · High confidence

**What to enforce** · Flag explicit any type syntax where the project adopts a warning for escape hatches.

**Matcher design** · Anchor predefined_type with an exact any regex in TS and TSX. Scope diagnostics to maintained source if declarations are generated.

**Limits** · Explicit syntax misses inferred and imported any. Replacing any with unknown changes how consumers can use a value.

- **Rule types** · Atomic primary · Relational, Composite, Utility N/A
- **Lint** · Warning · `ts-refinement-158-01` · TypeScript · Handwritten application source
- **Diagnostic** · Use unknown and narrow the value, or document why this explicit any is needed.
- **Edits** · Diagnostic only · `rewrite` no · `transform` no · `transform.rewrite` no · `fix` no

**Review** · ` const event: any = await request.json() `

**Preferred** · ` const event: unknown = await request.json() `

**Edge case** · A downstream declaration may return any even when the caller writes no annotation.

[Typed linting](https://typescript-eslint.io/getting-started/typed-linting/) · [TypeScript compiler options](https://www.typescriptlang.org/docs/handbook/compiler-options.html) · [Optional property semantics](https://www.typescriptlang.org/tsconfig/exactOptionalPropertyTypes.html) · [Rule objects](https://ast-grep.github.io/reference/rule.html)

<a id="ts-188-01"></a>

## TS-188.01 · Naked type-parameter checks

**Subrule of** [TS-188](partial.md#ts-188) Know How to Control the Distribution of Unions over Conditional Types · Medium confidence

**What to enforce** · Find direct naked checks in single-parameter aliases and offer tuple wrapping for a reviewed whole-union check.

**Matcher design** · Use a full type alias pattern `type $NAME<$T> = $T extends $BOUND ? $YES : $NO`. Bind the same name in the declaration and checked operand. A direct replacement template wraps the two operands.

**Limits** · Wrap both operands only after deciding that the selected alias should test the whole union. Verify mixed unions, boolean and never in the compiler. Exclude multiple parameters, constraints, nested aliases and spans containing comments.

- **Rule types** · Atomic primary · Relational, Composite, Utility N/A
- **Lint** · No · Search only
- **Edits** · Review-required suggestion · `rewrite` conditional · `transform` no · `transform.rewrite` no · `fix` conditional

**Edit conditions** · Wrapping both conditional operands is an intentional behavior change. Offer a template only on an alias explicitly selected for whole-union behavior.

**Review** · ` type AllBuffers<T> = T extends Uint8Array ? true : false `

**Preferred** · ` type AllBuffers<T> = [T] extends [Uint8Array] ? true : false `

**Edge case** · type BufferMembers&lt;T&gt; = T extends Uint8Array ? T : never intentionally distributes.

[Type tests](https://vitest.dev/guide/testing-types.html) · [Conditional types](https://www.typescriptlang.org/docs/handbook/2/conditional-types.html#distributive-conditional-types) · [Rule objects](https://ast-grep.github.io/reference/rule.html) · [Fix ranges and templates](https://ast-grep.github.io/reference/yaml/fix.html)

<a id="ts-231-01"></a>

## TS-231.01 · Explicit contract on a named registry

**Subrule of** [TS-231](partial.md#ts-231) Use Record Types to Keep Values in Sync · High confidence

**What to enforce** · If a registry must declare coverage at its definition, require a direct Record&lt;K, V&gt; annotation or a satisfies Record&lt;K, V&gt; clause.

**Matcher design** · In designated modules, anchor a variable_declarator with an enrolled registry name. Admit a direct object or the literal on the left of an outer satisfies expression. Use not with any for the two accepted contract forms. Require the expected finite key type for this registry, including the exact spelling adopted by the project.

**Limits** · An alias or helper may provide the same guarantee. Limit this rule to registries that require the written form. The compiler still checks the key set.

- **Rule types** · Composite primary · Atomic, Relational supporting · Utility N/A
- **Lint** · Warning · `ts-refinement-231-01` · TypeScript · Handwritten application source
- **Diagnostic** · Declare which keys this registry covers and type-check the mapping.
- **Edits** · Diagnostic only · `rewrite` no · `transform` no · `transform.rewrite` no · `fix` no

**Review** · ` const outcomes = { ok: 200, missing: 404 } `

**Preferred** · ` const outcomes = { ok: 200, missing: 404 } satisfies Record<Outcome, number> `

**Edge case** · Record&lt;string, number&gt; still permits arbitrary keys. A named key alias can also resolve to string, so verify that the resolved key type stays finite.

[Type tests](https://vitest.dev/guide/testing-types.html) · [Rule objects](https://ast-grep.github.io/reference/rule.html)

<a id="ts-236-02"></a>

## TS-236.02 · Label inline rest tuple elements

**Subrule of** [TS-236](partial.md#ts-236) Use Rest Parameters and Tuple Types to Model Variadic Functions · High confidence

**What to enforce** · If rest tuple labels are an adopted convention, report unlabeled elements in tuples written directly as rest parameter annotations.

**Matcher design** · Anchor on a tuple_type directly under the type annotation of a formal rest parameter, then match its direct element children while excluding required_parameter, optional_parameter and comments.

**Limits** · Check direct tuple elements only. Account for optional and rest labels without descending into nested tuples. An alias can hide labels. Names must describe actual argument roles, which makes automated insertion unreliable.

- **Rule types** · Relational primary · Atomic, Composite supporting · Utility N/A
- **Lint** · Hint · `ts-refinement-236-02` · TypeScript · Handwritten application source
- **Diagnostic** · Label this tuple element with the argument name callers should see.
- **Edits** · Diagnostic only · `rewrite` no · `transform` no · `transform.rewrite` no · `fix` no

**Review** · ` function retry(...args: [string, number]) {} `

**Preferred** · ` function retry(...args: [operation: string, attempts: number]) {} `

**Edge case** · Optional and rest tuple elements can have names too, such as [id?: string] and [...names: string[]].

[Type tests](https://vitest.dev/guide/testing-types.html) · [Functions and generics](https://www.typescriptlang.org/docs/handbook/2/functions.html) · [Conditional types](https://www.typescriptlang.org/docs/handbook/2/conditional-types.html#distributive-conditional-types) · [Relational traversal](https://ast-grep.github.io/guide/rule-config/relational-rule)

<a id="ts-252-01"></a>

## TS-252.01 · Check manifest placement for build-only packages

**Subrule of** [TS-252](partial.md#ts-252) Put TypeScript and @types in devDependencies · High confidence

**What to enforce** · If adopted for build-only Worker packages, report literal typescript and @types/\* dependency keys under top-level dependencies.

**Matcher design** · In package.json, anchor a JSON pair with a literal key equal to typescript or beginning with @types/ followed by the package name. Require it to be a direct member of the root dependencies object. Exclude nested configuration and devDependencies.

**Limits** · Consumers may need an @types package referenced by published declarations. Escaped keys and aliases need manifest-aware checks.

- **Rule types** · Relational primary · Atomic supporting · Composite, Utility N/A
- **Lint** · Warning · `ts-refinement-252-01` · JSON · Top-level dependency sections in Worker application manifests
- **Diagnostic** · Move this package to devDependencies if only the build uses it. Check published declarations before moving it.
- **Edits** · Diagnostic only · `rewrite` no · `transform` no · `transform.rewrite` no · `fix` no

**Review** · ` {"dependencies":{"typescript":"^5.9.0","@types/node":"^22.0.0"}} `

**Preferred** · ` {"devDependencies":{"typescript":"^5.9.0","@types/node":"^22.0.0"}} `

**Edge case** · A library's exported declaration refers to a type available only through @types/some-library.

[Workers types](https://developers.cloudflare.com/workers/languages/typescript/) · [Publishing declarations](https://www.typescriptlang.org/docs/handbook/declaration-files/publishing.html) · [Relational traversal](https://ast-grep.github.io/guide/rule-config/relational-rule)

<a id="ts-277-02"></a>

## TS-277.02 · Explicit Node imports in browser declarations

**Subrule of** [TS-277](needs-skill.md#ts-277) Mirror Types to Sever Dependencies · High confidence

**What to enforce** · If the browser-facing declaration policy bars direct node: dependencies, flag those module specifiers in the published declarations.

**Matcher design** · Restrict files to emitted browser entrypoints and their published support declarations. Match a string beginning with node: in an import or re-export source field, or the module string of an import type query or import-equals require.

**Limits** · This check covers the written scheme. Bare built-ins, namespace references and transitive dependencies still need declaration resolution.

- **Rule types** · Composite primary · Atomic, Relational supporting · Utility N/A
- **Lint** · Warning · `ts-refinement-277-02` · TypeScript · Published browser entry points and supporting declarations, including emitted types
- **Diagnostic** · Remove this explicit Node module dependency from the browser declaration.
- **Edits** · Diagnostic only · `rewrite` no · `transform` no · `transform.rewrite` no · `fix` no

**Review** · ` export type Payload = import('node:buffer').Buffer `

**Preferred** · ` export type Payload = Uint8Array `

**Edge case** · export type Timer = NodeJS.Timeout has no written module specifier.

[Publishing declarations](https://www.typescriptlang.org/docs/handbook/declaration-files/publishing.html) · [Rule objects](https://ast-grep.github.io/reference/rule.html)

<a id="ts-294-01"></a>

## TS-294.01 · Wrapper spellings in type references

**Subrule of** [TS-294](partial.md#ts-294) Avoid Object Wrapper Types (String, Number, Boolean, Symbol, BigInt) · Medium confidence

**What to enforce** · Flag bare capitalized wrapper names in syntactic type-reference positions.

**Matcher design** · Anchor a type_identifier with an exact String, Number, Boolean, Symbol or BigInt spelling. Limit it to unqualified reference positions, excluding declarations and imports. For verified built-ins, bind the name and use a lowerCase conversion under transform to supply the YAML fix.

**Limits** · Confirm references resolve to the corresponding built-in before applying a transform and fix. Review public type changes and any callers intentionally passing boxed values.

- **Rule types** · Composite primary · Atomic, Relational supporting · Utility N/A
- **Lint** · Warning · `ts-refinement-294-01` · TypeScript · Handwritten application source
- **Diagnostic** · Use the lowercase primitive spelling if this reference names a built-in wrapper.
- **Edits** · Review-required suggestion · `rewrite` no · `transform` conditional · `transform.rewrite` no · `fix` conditional

**Edit conditions** · A checked built-in reference can supply the captured name for a lowercase transform and a single-token fix. Shadowed names and accepted boxed values require review.

**Review** · ` type Name = String `

**Preferred** · ` type Name = string `

**Edge case** · A name imported as String can denote a user-defined type.

[Wrapper types](https://typescript-eslint.io/rules/no-wrapper-object-types/) · [Rule objects](https://ast-grep.github.io/reference/rule.html) · [Fix ranges and templates](https://ast-grep.github.io/reference/yaml/fix.html)

<a id="ts-310-01"></a>

## TS-310.01 · Plain object aliases under an interface convention

**Subrule of** [TS-310](partial.md#ts-310) For projects without an established style, prefer interface to type for object types. · Medium confidence

**What to enforce** · If the project adopts this convention, flag direct type aliases of nonmapped object literals.

**Matcher design** · Select type_alias_declaration with a direct object_type value. Exclude any direct index_signature containing mapped_type_clause. A reviewed migration may reuse the name and body for a nongeneric local alias. Exclude exports and preserve comments.

**Limits** · Apply only after checking aliases for implicit index signature behavior, ambient or public merging, recursive references, and declaration/comment preservation.

- **Rule types** · Composite primary · Atomic, Relational supporting · Utility N/A
- **Lint** · Info · `ts-refinement-310-01` · TypeScript · Handwritten application source
- **Diagnostic** · Use an interface for this plain object if the declaration does not rely on alias behavior.
- **Edits** · Review-required suggestion · `rewrite` conditional · `transform` no · `transform.rewrite` no · `fix` conditional

**Edit conditions** · A declaration template can preserve a simple name and body. Verify assignability, index signatures, comment placement and merging behavior before conversion.

**Review** · ` type Options = { timeoutMs: number } `

**Preferred** · ` interface Options { timeoutMs: number } `

**Edge case** · type Flags&lt;T&gt; = { [K in keyof T]: boolean } needs alias syntax.

[Declaration merging](https://www.typescriptlang.org/docs/handbook/declaration-merging.html) · [Rule objects](https://ast-grep.github.io/reference/rule.html) · [Fix ranges and templates](https://ast-grep.github.io/reference/yaml/fix.html)

<a id="ts-330"></a>

## TS-330 · Avoid Numeric Index Signatures

**Strong AST-Grep → Strong AST-Grep** · High confidence · Sol A (Strong AST-Grep) · Sol B (Strong AST-Grep)

**Decision** · An explicit number index signature is directly matchable in authored types, including its readonly spelling. Use the caller's need for length, iteration or fixed positions to assess alternatives while preserving numeric indexing that an interop contract requires.

**What to enforce** · Flag explicit numeric index signatures in authored types. Consider an array, tuple, ArrayLike or Iterable based on the operations callers need.

**Matcher design** · Anchor index_signature and use has on its direct index_type field. Require predefined_type with exact text number. This covers readonly and mutable signatures while excluding mapped clauses, value annotations and aliases.

**Limits** · The matcher covers the written number key. Aliases may resolve to number as well. Numeric interoperability protocols may require this exact surface, and a sequence type adds behavior such as length or iteration.

- **Rule types** · Relational primary · Atomic, Composite, Utility supporting
- **Utilities** · [`simple-index-key`](utilities.md#simple-index-key)
- **Lint** · Warning · `ts-refinement-330` · TypeScript · Handwritten application source
- **Diagnostic** · Choose an array, tuple, ArrayLike or Iterable if callers use this as a sequence.
- **Edits** · Diagnostic only · `rewrite` no · `transform` no · `transform.rewrite` no · `fix` no

**Review** · ` type Batch = { [i: number]: Event } `

**Preferred** · ` type Batch = readonly Event[] `

**Edge case** · A declaration describing a third-party indexed host object may need to preserve its existing contract.

<details>
<summary>Supporting guidance and routing (2)</summary>

- L332 · Warning · Understand that arrays are objects, so their keys are strings, not numbers. number as an index signature is a purely TypeScript construct designed to help catch bugs.
- L333 · Warning · Prefer Array, tuple, ArrayLike, or Iterable types to using number in an index signature yourself.

</details>

[Relational traversal](https://ast-grep.github.io/guide/rule-config/relational-rule)

<a id="ts-335-01"></a>

## TS-335.01 · Enum declarations

**Subrule of** [TS-335](partial.md#ts-335) Prefer ECMAScript Features to TypeScript Features · High confidence

**What to enforce** · If the project adopts erasable syntax, flag handwritten enum declarations for migration review.

**Matcher design** · Anchor enum_declaration in handwritten source, including const enums. Exclude ambient_declaration ancestors and generated declaration files for the application policy.

**Limits** · Enum replacement can change numeric reverse lookup, member initialization and public type relationships. Ambient enums may describe existing foreign objects.

- **Rule types** · Composite primary · Atomic, Relational, Utility supporting
- **Utilities** · [`nonambient-declaration`](utilities.md#nonambient-declaration)
- **Lint** · Warning · `ts-refinement-335-01` · TypeScript · Handwritten application source
- **Diagnostic** · Use a JavaScript constant object and derived type when they preserve the enum's contract.
- **Edits** · Diagnostic only · `rewrite` no · `transform` no · `transform.rewrite` no · `fix` no

**Review** · `enum Mode { Read = 'read', Write = 'write' }`

**Preferred** · `const Mode = { Read: 'read', Write: 'write' } as const; type Mode = (typeof Mode)[keyof typeof Mode]`

**Edge case** · An existing numeric enum may be serialized by numeric value and read in reverse by clients.

[TypeScript compiler options](https://www.typescriptlang.org/docs/handbook/compiler-options.html) · [Rule objects](https://ast-grep.github.io/reference/rule.html)

<a id="ts-335-02"></a>

## TS-335.02 · Constructor parameter properties

**Subrule of** [TS-335](partial.md#ts-335) Prefer ECMAScript Features to TypeScript Features · High confidence

**What to enforce** · If the project adopts erasable syntax, flag constructor parameter properties for conversion to explicit fields and assignments.

**Matcher design** · Find a required or optional parameter directly in a class constructor. Check its own accessibility modifier, override marker where supported, or readonly modifier. Exclude readonly inside a type annotation and nested function parameters.

**Limits** · A transformation must preserve visibility, initialization order, `super()` and class field settings. Constructors in subclasses can have observable interactions with inherited setters.

- **Rule types** · Relational primary · Atomic supporting · Composite, Utility N/A
- **Lint** · Warning · `ts-refinement-335-02` · TypeScript · Handwritten application source
- **Diagnostic** · Declare the field and assign it explicitly in the constructor if this project requires erasable syntax.
- **Edits** · Diagnostic only · `rewrite` no · `transform` no · `transform.rewrite` no · `fix` no

**Review** · `class Job { constructor(readonly id: string) {} }`

**Preferred** · `class Job { readonly id: string; constructor(id: string) { this.id = id } }`

**Edge case** · `constructor(ids: readonly string[]) {}` has a read-only parameter type and creates no property.

[TypeScript compiler options](https://www.typescriptlang.org/docs/handbook/compiler-options.html) · [Relational traversal](https://ast-grep.github.io/guide/rule-config/relational-rule)

<a id="ts-335-03"></a>

## TS-335.03 · Triple-slash reference directives

**Subrule of** [TS-335](partial.md#ts-335) Prefer ECMAScript Features to TypeScript Features · High confidence

**What to enforce** · Inventory leading triple-slash reference directives where compiler dependencies may be better expressed through modules or configuration.

**Matcher design** · Anchor on comment nodes with an anchored regex for triple-slash reference directives with path, types or lib attributes. Restrict to the leading directive region and exclude generated declarations if applicable.

**Limits** · Comment-shaped markup later in a file has no directive effect. Removing an active lib or types reference can change the whole program environment.

- **Rule types** · Relational primary · Atomic supporting · Composite, Utility N/A
- **Lint** · No · Search only
- **Edits** · Manual review · `rewrite` no · `transform` no · `transform.rewrite` no · `fix` no

**Review** · ` /// <reference types="node" /> in a shared source file `

**Preferred** · Put Node types in the Node tool’s tsconfig when that project owns the dependency.

**Edge case** · A generated declaration can intentionally reference the lib it expects consumers to use.

[TypeScript compiler options](https://www.typescriptlang.org/docs/handbook/compiler-options.html) · [Relational traversal](https://ast-grep.github.io/guide/rule-config/relational-rule)

<a id="ts-335-04"></a>

## TS-335.04 · Class member accessibility modifiers

**Subrule of** [TS-335](partial.md#ts-335) Prefer ECMAScript Features to TypeScript Features · Medium confidence

**What to enforce** · Inventory explicit public, protected and private modifiers on authored class members where ECMAScript syntax is preferred.

**Matcher design** · Search accessibility_modifier on authored methods or fields. For a proposed change, scope the template to the full, plain, undecorated public instance method. Preserve the name, parameters, return annotation and body. Skip constructors, parameter properties, private and protected access.

**Limits** · Use a reviewed CLI or YAML template only for undecorated ordinary public instance methods with no other modifiers or affected lint policy. Preserve comments and formatting. A private-to-# migration changes runtime behavior.

- **Rule types** · Relational primary · Atomic supporting · Composite, Utility N/A
- **Lint** · No · Search only
- **Edits** · Review-required suggestion · `rewrite` conditional · `transform` no · `transform.rewrite` no · `fix` conditional

**Edit conditions** · Limit deletion to a redundant public modifier on an ordinary method with no decorators or adjacent comments. Preserve every other modifier and signature detail.

**Review** · ` class Box { public size() { return 1 } } `

**Preferred** · ` class Box { size() { return 1 } } `

**Edge case** · protected hooks support subclass access and have no direct JavaScript equivalent.

[TypeScript compiler options](https://www.typescriptlang.org/docs/handbook/compiler-options.html) · [Relational traversal](https://ast-grep.github.io/guide/rule-config/relational-rule) · [Fix ranges and templates](https://ast-grep.github.io/reference/yaml/fix.html)

<a id="ts-386-02"></a>

## TS-386.02 · Inline object-style Worker contract

**Subrule of** [TS-386](partial.md#ts-386) Checking Contracts with satisfies · High confidence

**What to enforce** · If the project requires a written handler contract, report a default-exported inline handler literal lacking the agreed satisfies ExportedHandler&lt;Env&gt; expression.

**Matcher design** · In designated entry modules, require an export default statement with an inline object, bare or wrapped in one pair of parentheses, including the object on the left of satisfies. Use a contextual pattern for the outer satisfies_expression to match ExportedHandler&lt;Env&gt;. Exclude identifier and class exports.

**Limits** · A separately typed handler can be sound. Apply this spelling policy only to enrolled modules. The compiler must resolve Env and check conformance to the actual platform handler.

- **Rule types** · Composite primary · Atomic, Relational supporting · Utility N/A
- **Lint** · Info · `ts-refinement-386-02` · TypeScript · Worker entry points and designated boundary adapters
- **Diagnostic** · Check this inline handler against the project’s generated Worker environment.
- **Edits** · Diagnostic only · `rewrite` no · `transform` no · `transform.rewrite` no · `fix` no

**Review** · ` export default { fetch() { return new Response() } } `

**Preferred** · ` export default { fetch() { return new Response() } } satisfies ExportedHandler<Env> `

**Edge case** · A default export of a class extending WorkerEntrypoint uses a different handler contract.

[Workers types](https://developers.cloudflare.com/workers/languages/typescript/) · [Rule objects](https://ast-grep.github.io/reference/rule.html)

<a id="ts-390-01"></a>

## TS-390.01 · Find explicit any constraints

**Subrule of** [TS-390](partial.md#ts-390) Constraining Type Parameters · High confidence

**What to enforce** · Find written extends any on type parameters for review of whether a meaningful constraint is needed.

**Matcher design** · Use contextual type-parameter pattern type Box&lt;$T extends any&gt; = unknown with selector type_parameter. Match the exact keyword any so conditional type expressions and narrower constraints are outside scope.

**Limits** · The syntax is exact. Whether to remove the bound or replace it depends on usage. For generic arrows in TSX, keep a trailing comma when needed for parsing after manual removal.

- **Rule types** · Atomic primary · Relational, Composite, Utility N/A
- **Lint** · No · Search only
- **Edits** · Manual review · `rewrite` no · `transform` no · `transform.rewrite` no · `fix` no

**Review** · ` function identity<T extends any>(item: T): T { return item } `

**Preferred** · ` function identity<T>(item: T): T { return item } `

**Edge case** · type Each&lt;T&gt; = T extends any ? Box&lt;T&gt; : never uses a distributive conditional outside the matcher.

[Functions and generics](https://www.typescriptlang.org/docs/handbook/2/functions.html) · [Rule objects](https://ast-grep.github.io/reference/rule.html)

<a id="ts-391-01"></a>

## TS-391.01 · Flag authored namespace declarations

**Subrule of** [TS-391](partial.md#ts-391) Prefer Modules over Namespaces When Possible · High confidence

**What to enforce** · If an app-module convention is adopted, flag written namespace declarations in shipped Worker source to prompt module review.

**Matcher design** · Match internal_module or module with a name field restricted to an identifier or nested identifier. Reject any ambient_declaration ancestor using inside with stopBy end. Exclude generated files and .d.ts declarations. Apply only after adopting the module convention.

**Limits** · The scoped rule detects syntax. Declaration merges and runtime namespaces still require manual review and may warrant a documented exception.

- **Rule types** · Composite primary · Atomic, Relational, Utility supporting
- **Utilities** · [`nonambient-declaration`](utilities.md#nonambient-declaration)
- **Lint** · Warning · `ts-refinement-391-01` · TypeScript · Handwritten application source
- **Diagnostic** · Use ES module exports for app code or document why this namespace is required.
- **Edits** · Diagnostic only · `rewrite` no · `transform` no · `transform.rewrite` no · `fix` no

**Review** · ` export namespace Jobs { export const name = 'queue' } `

**Preferred** · ` export const name = 'queue' `

**Edge case** · `declare module 'worker-plugin' {}` can declare or augment an ambient module and is outside this check.

[Declaration merging](https://www.typescriptlang.org/docs/handbook/declaration-merging.html) · [Rule objects](https://ast-grep.github.io/reference/rule.html)

<a id="ts-394-01"></a>

## TS-394.01 · Catch-all ambient package shims

**Subrule of** [TS-394](poor.md#ts-394) Using Declaration Files · High confidence

**What to enforce** · Find a declaration for the bare wildcard when reviewing broad suppression of module typing.

**Matcher design** · In handwritten declaration files, anchor ambient_declaration and use a direct has relationship to the module declaration. Require its name field to be a string node whose full text is exactly the bare wildcard in either quote style.

**Limits** · The matcher covers the bare wildcard. Package-specific shims and asset patterns can be intentional.

- **Rule types** · Relational primary · Atomic supporting · Composite, Utility N/A
- **Lint** · No · Search only
- **Edits** · Manual review · `rewrite` no · `transform` no · `transform.rewrite` no · `fix` no

**Review** · ` declare module '*' `

**Preferred** · ` declare module 'legacy-metrics' { export function count(name: string): void } `

**Edge case** · declare module '\*.svg' describes a class of assets and falls outside a bare-wildcard search.

[TypeScript compiler options](https://www.typescriptlang.org/docs/handbook/compiler-options.html) · [Publishing declarations](https://www.typescriptlang.org/docs/handbook/declaration-files/publishing.html) · [Relational traversal](https://ast-grep.github.io/guide/rule-config/relational-rule)

<a id="ts-395-02"></a>

## TS-395.02 · Locate explicit global augmentations

**Subrule of** [TS-395](partial.md#ts-395) Declaration Merging · High confidence

**What to enforce** · Inventory explicit global augmentations when reviewing the scope of a declaration merge.

**Matcher design** · Use an object pattern with module context `export {}; declare global { $$$MEMBERS }` and select the ambient_declaration for the global augmentation.

**Limits** · The form is explicit in source. Separate script declaration files can contribute global declarations without using declare global.

- **Rule types** · Atomic primary · Relational, Composite, Utility N/A
- **Lint** · No · Search only
- **Edits** · Manual review · `rewrite` no · `transform` no · `transform.rewrite` no · `fix` no

**Review** · A module uses declare global to add app-specific methods to Request for every consumer.

**Preferred** · Define an app-specific request wrapper, or retain a deliberate global augmentation backed by the runtime implementation.

**Edge case** · A platform package may legitimately use declare global to describe globals already supplied by the runtime.

[Declaration merging](https://www.typescriptlang.org/docs/handbook/declaration-merging.html) · [Rule objects](https://ast-grep.github.io/reference/rule.html)

<a id="ts-402-01"></a>

## TS-402.01 · Top types in explicit unions

**Subrule of** [TS-402](partial.md#ts-402) Use `Unions` to explicitly describe/define multiple possible types. · High confidence

**What to enforce** · Review explicit any or unknown members that erase distinctions a union otherwise describes.

**Matcher design** · Anchor on a predefined_type node matching the whole text any or unknown. Require its immediate parent to be union_type so nested generic arguments do not trigger the hint.

**Limits** · Aliases and parenthesized members can escape the direct-child check. Choosing the intended alternatives requires review of callers.

- **Rule types** · Relational primary · Atomic supporting · Composite, Utility N/A
- **Lint** · Hint · `ts-refinement-402-01` · TypeScript · Handwritten application source
- **Diagnostic** · Choose whether this type should accept arbitrary values or describe the listed alternatives. Simplify the union accordingly.
- **Edits** · Diagnostic only · `rewrite` no · `transform` no · `transform.rewrite` no · `fix` no

**Review** · ` type Format = 'json' | 'csv' | any `

**Preferred** · ` type Format = 'json' | 'csv' `

**Edge case** · In type Result = string \| Promise&lt;unknown&gt;, the unknown describes the resolved value and leaves the outer alternatives intact.

[Narrowing](https://www.typescriptlang.org/docs/handbook/2/narrowing.html) · [Relational traversal](https://ast-grep.github.io/guide/rule-config/relational-rule)

<a id="ts-403-01"></a>

## TS-403.01 · Literal null tag in typeof comparisons

**Subrule of** [TS-403](partial.md#ts-403) Apply Narrowing by using checks like `typeof` to determine which type is possible at a particular point in the code. · High confidence

**What to enforce** · Flag direct equality comparisons of a typeof result with the string 'null'. Use a direct null comparison when testing for null.

**Matcher design** · Use one any rule with binary patterns for ===, ==, !== and != in both operand orders. Constrain the literal capture to a string token spelled 'null' or "null".

**Limits** · A typeof result can never equal the string "null". Exclude alias comparisons and escaped string spellings from this narrow check. Directly evaluating an undeclared name can throw where typeof would have been safe, so a manual edit must confirm the intent.

- **Rule types** · Composite primary · Atomic supporting · Relational, Utility N/A
- **Lint** · Warning · `ts-refinement-403-01` · TypeScript · Handwritten application source
- **Diagnostic** · Check the value directly for null or choose the intended typeof tag.
- **Edits** · Diagnostic only · `rewrite` no · `transform` no · `transform.rewrite` no · `fix` no

**Review** · ` if (typeof value === 'null') return fallback() `

**Preferred** · ` if (value === null) return fallback() `

**Edge case** · A genuine object guard may use typeof value === 'object' together with value !== null.

[Narrowing](https://www.typescriptlang.org/docs/handbook/2/narrowing.html) · [Rule objects](https://ast-grep.github.io/reference/rule.html)
