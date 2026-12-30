# Partial AST-Grep

See [reviewed implementations](../rules/index.md) for opt-in commands, limitations and test results. The assessments below preserve the original design proposals.

[Review index](index.md) · [Utility catalog](utilities.md) · [Structured data](review.json)

**65 original headings · 71 subrules**

Each check finds a useful subset. The limits and counterexamples show where type information or review is still needed. All matchers, severities and edits are design projections. Examples include fragments and review scenarios. A preferred example illustrates a direction and only constitutes a proposed edit where the capability is marked conditional or recommended.

| ID and assessment | Disposition | Role |
| --- | --- | --- |
| [TS-005](partial.md#ts-005) Get full safety with a minimum of type annotations | Search only | Original |
| [TS-008](partial.md#ts-008) Validate Data Types at Runtime | Search only | Original |
| [TS-008.01](partial.md#ts-008-01) Assertions on raw JSON results | Warning | Subrule |
| [TS-009](partial.md#ts-009) Write self checking contracts | Search only | Original |
| [TS-009.01](partial.md#ts-009-01) Worker entrypoint handler assertions | Info | Subrule |
| [TS-010](partial.md#ts-010) Write precise types for objects, functions, and classes | Search only | Original |
| [TS-010.01](partial.md#ts-010-01) Explicit any return from a named export | Info | Subrule |
| [TS-010.02](partial.md#ts-010-02) Broad function annotations | Hint | Subrule |
| [TS-011](partial.md#ts-011) Derive and transform types so you don’t repeat yourself | Search only | Original |
| [TS-011.01](partial.md#ts-011-01) Repeated sibling object type literals | Search only | Subrule |
| [TS-015](partial.md#ts-015) Avoid Cluttering Your Code with Inferable Types | Search only | Original |
| [TS-021](partial.md#ts-021) Be explicit about How a Variable Gets Its Type | Search only | Original |
| [TS-021.01](partial.md#ts-021-01) Widening of named discriminants | Search only | Subrule |
| [TS-029](partial.md#ts-029) Create Objects All at Once | Search only | Original |
| [TS-029.01](partial.md#ts-029-01) Adjacent property assignment | Info | Subrule |
| [TS-034](partial.md#ts-034) Be Consistent in Your Use of Aliases | Search only | Original |
| [TS-034.01](partial.md#ts-034-01) Narrowed alias followed by property read | Search only | Subrule |
| [TS-034.02](partial.md#ts-034-02) Refined property read after a call | Search only | Subrule |
| [TS-043](partial.md#ts-043) Understand Evolving Types | Search only | Original |
| [TS-043.01](partial.md#ts-043-01) Untyped empty local initializers | Search only | Subrule |
| [TS-048](partial.md#ts-048) Use Functional Constructs and Libraries to Help Types Flow | Search only | Original |
| [TS-048.01](partial.md#ts-048-01) Append-only mapping loops | Search only | Subrule |
| [TS-051](partial.md#ts-051) Use async Functions Instead of Callbacks to Improve Type Flow | Search only | Original |
| [TS-051.01](partial.md#ts-051-01) Fulfillment-only then chains | Search only | Subrule |
| [TS-066](partial.md#ts-066) Be Liberal in What You Accept and Strict in What You Produce | Search only | Original |
| [TS-066.01](partial.md#ts-066-01) Broad written return annotations | Search only | Subrule |
| [TS-066.03](partial.md#ts-066-03) Iteration-only parameters | Hint | Subrule |
| [TS-072](partial.md#ts-072) Don’t Repeat Type Information in Documentation | Search only | Original |
| [TS-072.01](partial.md#ts-072-01) Typed JSDoc parameter tags | Search only | Subrule |
| [TS-072.02](partial.md#ts-072-02) Documented non-mutation | Search only | Subrule |
| [TS-077](partial.md#ts-077) Avoid Including null or undefined in Type Aliases | Search only | Original |
| [TS-085](partial.md#ts-085) Prefer Unions of Interfaces to Interfaces with Unions | Search only | Original |
| [TS-085.01](partial.md#ts-085-01) Parallel property unions | Hint | Subrule |
| [TS-085.02](partial.md#ts-085-02) Co-occurring optional fields | Search only | Subrule |
| [TS-091](partial.md#ts-091) Prefer More Precise Alternatives to String Types | Search only | Original |
| [TS-091.01](partial.md#ts-091-01) Closed options compared with literals | Search only | Subrule |
| [TS-091.02](partial.md#ts-091-02) Parameters used as object keys | Hint | Subrule |
| [TS-096](partial.md#ts-096) Use a Distinct Type for Special Values | Search only | Original |
| [TS-096.01](partial.md#ts-096-01) Scalar sentinel returns | Search only | Subrule |
| [TS-101](partial.md#ts-101) Limit the Use of Optional Properties | Search only | Original |
| [TS-101.02](partial.md#ts-101-02) Clusters of optional properties | Search only | Subrule |
| [TS-107](partial.md#ts-107) Avoid Repeated Parameters of the Same Type | Search only | Original |
| [TS-123](partial.md#ts-123) Name Types Using the Language of Your Problem Domain | Search only | Original |
| [TS-123.01](partial.md#ts-123-01) Vague standalone declaration names | Hint | Subrule |
| [TS-133](partial.md#ts-133) Use the Narrowest Possible Scope for any Types | Search only | Original |
| [TS-133.03](partial.md#ts-133-03) Whole-object cast for a property read | Warning | Subrule |
| [TS-138](partial.md#ts-138) Prefer More Precise Variants of any to Plain any | Search only | Original |
| [TS-138.01](partial.md#ts-138-01) Bare any in a parameter annotation | Hint | Subrule |
| [TS-142](partial.md#ts-142) Hide Unsafe Type Assertions in Well-Typed Functions | Search only | Original |
| [TS-142.01](partial.md#ts-142-01) Unchecked double assertion in an exported initializer | Warning | Subrule |
| [TS-147](partial.md#ts-147) Use unknown Instead of any for Values with an Unknown Type | Search only | Original |
| [TS-147.02](partial.md#ts-147-02) Explicit any on a JSON body boundary | Hint | Subrule |
| [TS-153](partial.md#ts-153) Prefer Type-Safe Approaches to Monkey Patching | Search only | Original |
| [TS-153.01](partial.md#ts-153-01) Built-in property write through any | Warning | Subrule |
| [TS-153.02](partial.md#ts-153-02) Direct global data storage | Search only | Subrule |
| [TS-158](partial.md#ts-158) Avoid Soundness Traps | Search only | Original |
| [TS-158.02](partial.md#ts-158-02) Double assertions | Warning | Subrule |
| [TS-158.03](partial.md#ts-158-03) Direct parameter property mutation | Warning | Subrule |
| [TS-170.01](partial.md#ts-170-01) Type parameter names and documentation | Info | Subrule |
| [TS-176](partial.md#ts-176) Avoid Unnecessary Type Parameters | Search only | Original |
| [TS-176.01](partial.md#ts-176-01) Bare return-only generic | Search only | Subrule |
| [TS-183](partial.md#ts-183) Prefer Conditional Types to Overload Signatures | Search only | Original |
| [TS-183.01](partial.md#ts-183-01) Overload sets for union review | Search only | Subrule |
| [TS-188](partial.md#ts-188) Know How to Control the Distribution of Unions over Conditional Types | Search only | Original |
| [TS-210](partial.md#ts-210) Prefer Tail-Recursive Generic Types | Search only | Original |
| [TS-210.01](partial.md#ts-210-01) Wrapped self-calls in conditional branches | Search only | Subrule |
| [TS-220](partial.md#ts-220) Use Never Types to Perform Exhaustiveness Checking | Search only | Original |
| [TS-220.01](partial.md#ts-220-01) Exhaustiveness marker in a designated switch | Info | Subrule |
| [TS-220.02](partial.md#ts-220-02) Throw-only switch default | Search only | Subrule |
| [TS-220.03](partial.md#ts-220-03) Explicit branch return type | Hint | Subrule |
| [TS-225](partial.md#ts-225) Know How to Iterate Over Objects | Search only | Original |
| [TS-225.01](partial.md#ts-225-01) Review loops that pair keys with values | Info | Subrule |
| [TS-225.02](partial.md#ts-225-02) Repeated indexed reads | Search only | Subrule |
| [TS-231](partial.md#ts-231) Use Record Types to Keep Values in Sync | Search only | Original |
| [TS-236](partial.md#ts-236) Use Rest Parameters and Tuple Types to Model Variadic Functions | Search only | Original |
| [TS-252](partial.md#ts-252) Put TypeScript and @types in devDependencies | Search only | Original |
| [TS-263](partial.md#ts-263) Export All Types That Appear in Public APIs | Search only | Original |
| [TS-263.01](partial.md#ts-263-01) Local named signature types | Search only | Subrule |
| [TS-266](partial.md#ts-266) Use TSDoc for API Comments | Search only | Original |
| [TS-266.01](partial.md#ts-266-01) Missing docs on direct exports | Info | Subrule |
| [TS-266.02](partial.md#ts-266-02) Type syntax in documentation tags | Info | Subrule |
| [TS-272](partial.md#ts-272) Provide a Type for this in Callbacks if It’s Part of Their API | Search only | Original |
| [TS-272.01](partial.md#ts-272-01) Declared receiver for known callback types | Info | Subrule |
| [TS-288](partial.md#ts-288) Prefer Type Annotations to Type Assertions | Search only | Original |
| [TS-288.01](partial.md#ts-288-01) Assertions used as simple initializers | Hint | Subrule |
| [TS-288.03](partial.md#ts-288-03) Written rationale for assertions | Info | Subrule |
| [TS-294](partial.md#ts-294) Avoid Object Wrapper Types (String, Number, Boolean, Symbol, BigInt) | Warning | Original |
| [TS-304](partial.md#ts-304) Apply Types to Entire Function Expressions When Possible | Search only | Original |
| [TS-304.01](partial.md#ts-304-01) Inline signature candidates | Search only | Subrule |
| [TS-310](partial.md#ts-310) For projects without an established style, prefer interface to type for object types. | Search only | Original |
| [TS-312](partial.md#ts-312) Use readonly to Avoid Errors Associated with Mutation | Search only | Original |
| [TS-312.01](partial.md#ts-312-01) Mutable array parameter candidate | Hint | Subrule |
| [TS-318](partial.md#ts-318) Use Type Operations and Generic Types to Avoid Repeating Yourself | Search only | Original |
| [TS-318.01](partial.md#ts-318-01) Repeated inline types | Search only | Subrule |
| [TS-326](partial.md#ts-326) Prefer More Precise Alternatives to Index Signatures | Search only | Original |
| [TS-326.01](partial.md#ts-326-01) Unconstrained string index signatures | Search only | Subrule |
| [TS-335](partial.md#ts-335) Prefer ECMAScript Features to TypeScript Features | Search only | Original |
| [TS-346](partial.md#ts-346) Know How to Reconstruct Types at Runtime | Search only | Original |
| [TS-346.01](partial.md#ts-346-01) Direct assertions on request JSON | Warning | Subrule |
| [TS-353](partial.md#ts-353) Understand the DOM Hierarchy | Search only | Original |
| [TS-353.01](partial.md#ts-353-01) Assertions on event targets | Info | Subrule |
| [TS-353.02](partial.md#ts-353-02) DOM selector result assertions | Hint | Subrule |
| [TS-370.05](partial.md#ts-370-05) Find named intersections for review | Search only | Subrule |
| [TS-378](partial.md#ts-378) Write Modern JavaScript | Search only | Original |
| [TS-378.01](partial.md#ts-378-01) Find CommonJS in ESM migration scope | Search only | Subrule |
| [TS-385](partial.md#ts-385) Validating Data Types at Runtime with Zod | Search only | Original |
| [TS-385.01](partial.md#ts-385-01) Flag direct request JSON assertions | Warning | Subrule |
| [TS-386](partial.md#ts-386) Checking Contracts with satisfies | Search only | Original |
| [TS-386.01](partial.md#ts-386-01) Review assertions on authored registry literals | Hint | Subrule |
| [TS-387](partial.md#ts-387) Using Type Predicates | Search only | Original |
| [TS-387.01](partial.md#ts-387-01) Unconditional affirmative type guards | Warning | Subrule |
| [TS-387.02](partial.md#ts-387-02) Review truthiness filters used for narrowing | Hint | Subrule |
| [TS-390](partial.md#ts-390) Constraining Type Parameters | Search only | Original |
| [TS-391](partial.md#ts-391) Prefer Modules over Namespaces When Possible | Search only | Original |
| [TS-392](partial.md#ts-392) Assertion Function usage | Search only | Original |
| [TS-392.01](partial.md#ts-392-01) Review empty assertion functions | Hint | Subrule |
| [TS-393](partial.md#ts-393) When you have the same number of arguments but different types, you should use a union type instead of function overloads | Search only | Original |
| [TS-393.01](partial.md#ts-393-01) Review adjacent primitive overloads | Hint | Subrule |
| [TS-395](partial.md#ts-395) Declaration Merging | Search only | Original |
| [TS-395.01](partial.md#ts-395-01) Same-name sibling interfaces | Search only | Subrule |
| [TS-396](partial.md#ts-396) Typed Errors for Returns | Search only | Original |
| [TS-396.01](partial.md#ts-396-01) Review direct throws in Result implementations | Search only | Subrule |
| [TS-396.02](partial.md#ts-396-02) Bare Error values in result paths | Search only | Subrule |
| [TS-397](partial.md#ts-397) the companion object pattern | Search only | Original |
| [TS-397.01](partial.md#ts-397-01) Repeated literal domains | Search only | Subrule |
| [TS-398](partial.md#ts-398) The declare Keyword | Search only | Original |
| [TS-398.01](partial.md#ts-398-01) Ambient variables in runtime sources | Search only | Subrule |
| [TS-399](partial.md#ts-399) Authoring Declaration Files | Search only | Original |
| [TS-399.01](partial.md#ts-399-01) Imports in global-script declarations | Search only | Subrule |
| [TS-400.01](partial.md#ts-400-01) Optional data coupled to a state | Search only | Subrule |
| [TS-401.01](partial.md#ts-401-01) Correlation of generic indexed arguments | Search only | Subrule |
| [TS-402](partial.md#ts-402) Use `Unions` to explicitly describe/define multiple possible types. | Search only | Original |
| [TS-402.02](partial.md#ts-402-02) Broad string parameter in a literal switch | Search only | Subrule |
| [TS-403](partial.md#ts-403) Apply Narrowing by using checks like `typeof` to determine which type is possible at a particular point in the code. | Search only | Original |
| [TS-405](partial.md#ts-405) Analyze code for `Generics`, when should we use them? | Search only | Original |
| [TS-405.01](partial.md#ts-405-01) Constrained type parameter in a single parameter | Search only | Subrule |

<a id="ts-005"></a>

## TS-005 · Get full safety with a minimum of type annotations

**Needs SKILL → Partial AST-Grep** · Medium confidence · Sol A (Needs SKILL) · Sol B (Needs SKILL)

**Assessed separately**

- [TS-005.01](strong.md#ts-005-01) Redundant scalar annotations on local let declarations · Strong AST-Grep

**Decision** · A block-local let declaration initialized with a matching primitive literal gives a concrete opportunity to remove a redundant annotation, so the broader guidance is Partial. Public declarations, contextual initializers, and const widening need compiler review.

**Useful check** · Use inference for straightforward locals and keep annotations that express an intended contract or supply contextual typing.

**Matcher design** · Find explicit primitive annotations on initialized mutable locals. Inspect the inferred type before dropping an annotation. Compare generated declarations for public symbols and check contextual inputs such as callback parameters and empty collections.

**Limits** · An annotation can intentionally widen, constrain, or contextually type an initializer, even when the declaration looks obvious.

- **Rule types** · Composite primary · Atomic, Relational supporting · Utility N/A
- **Lint** · No · Search only
- **Edits** · Manual review · `rewrite` no · `transform` no · `transform.rewrite` no · `fix` no

**Review** · ` const total: number = prices.reduce((sum, price) => sum + price, 0) `

**Preferred** · ` const total = prices.reduce((sum, price) => sum + price, 0) `

**Edge case** · const jobs: Job[] = [] gives an empty initializer its intended element type.

[Functions and generics](https://www.typescriptlang.org/docs/handbook/2/functions.html)

<a id="ts-008"></a>

## TS-008 · Validate Data Types at Runtime

**Partial AST-Grep → Partial AST-Grep** · Medium confidence · Sol A (Poor AST-Grep) · Sol B (Poor AST-Grep)

**Assessed separately**

- [TS-008.01](partial.md#ts-008-01) Assertions on raw JSON results · Partial AST-Grep

**Decision** · Keep the Partial rating because a direct assertion over raw decoded JSON exposes a specific validation bypass for review. Restrict the receiver spelling to adopted boundary code and exercise domain-invalid inputs on the actual path to verify behavior.

**Useful check** · Parse and validate untrusted inputs at the boundary before using them as domain data.

**Matcher design** · Flag assertions directly over decoded JSON, including an awaited request body. Exercise the serving path with valid input, malformed JSON, and well-formed JSON with invalid field values. Verify the handler's response and that rejected data never reaches domain work.

**Limits** · A parser-shaped call can be a no-op or test the wrong shape. AST matches cannot establish parser behavior or that every relevant path validates.

- **Rule types** · Composite primary · Atomic supporting · Relational, Utility N/A
- **Lint** · No · Search only
- **Edits** · Manual review · `rewrite` no · `transform` no · `transform.rewrite` no · `fix` no

**Review** · ` const job = await request.json() as Job `

**Preferred** · ` const job = JobSchema.parse(await request.json()) `

**Edge case** · Well-formed JSON with id set to null still needs a boundary test even though decoding succeeds.

[Workers types](https://developers.cloudflare.com/workers/languages/typescript/) · [Zod parsing](https://zod.dev/basics)

<a id="ts-008-01"></a>

## TS-008.01 · Assertions on raw JSON results

**Subrule of** [TS-008](partial.md#ts-008) Validate Data Types at Runtime · Medium confidence

**Useful check** · In Worker boundary modules, flag direct type assertions over raw JSON results for validation review.

**Matcher design** · Use any with contextual patterns for direct and parenthesized assertions around JSON.parse(...) or an awaited request.json() at a named ingress. Allow angle-bracket syntax only in .ts. Restrict the receiver to the adopted request parameter spelling. Exempt intentional assertions to unknown.

**Limits** · A local mock or a shadowed receiver can look like a request. Aliases and intermediate variables can hide direct use. A replacement requires choosing the schema and failure response.

- **Rule types** · Composite primary · Atomic, Utility supporting · Relational N/A
- **Utilities** · [`decoded-request-assertion`](utilities.md#decoded-request-assertion)
- **Lint** · Warning · `ts-refinement-008-01` · TypeScript · Worker entry points and designated boundary adapters
- **Diagnostic** · Validate the parsed value before using it as the asserted type.
- **Edits** · Diagnostic only · `rewrite` no · `transform` no · `transform.rewrite` no · `fix` no

**Review** · ` const payload = (await request.json()) as Payload `

**Preferred**

````
const raw: unknown = await request.json()
const payload = PayloadSchema.parse(raw)
````

**Edge case** · An assertion over a validated value stored in another variable needs review of its validation path.

[Workers types](https://developers.cloudflare.com/workers/languages/typescript/) · [Zod parsing](https://zod.dev/basics) · [Rule objects](https://ast-grep.github.io/reference/rule.html)

<a id="ts-009"></a>

## TS-009 · Write self checking contracts

**Partial AST-Grep → Partial AST-Grep** · Medium confidence · Sol A (Poor AST-Grep) · Sol B (Needs SKILL)

**Assessed separately**

- [TS-009.01](partial.md#ts-009-01) Worker entrypoint handler assertions · Partial AST-Grep

**Decision** · Keep the Partial rating because a direct Worker entrypoint assertion can conceal fields that a checked handler contract would reject. Compiler-checked contracts and compatibility cases cover producer and consumer drift that this local shape cannot establish.

**Useful check** · Write the contract so a boundary implementation can be checked against it without duplicating its shape.

**Matcher design** · Check for a type assertion on the default handler object in Worker entry modules. Use compiler-checked assignments or satisfies for implementations and run the checker on both the producer and consumer fixtures. Add execution checks for serialized contracts whose semantics extend beyond assignability.

**Limits** · A satisfies expression only establishes assignability with the types in scope. Broad types and any can hide drift even when the syntax is present.

- **Rule types** · Composite primary · Atomic, Relational supporting · Utility N/A
- **Lint** · No · Search only
- **Edits** · Manual review · `rewrite` no · `transform` no · `transform.rewrite` no · `fix` no

**Review** · Queue fixtures and the publisher each maintain a handwritten event shape.

**Preferred** · The publisher checks its event with satisfies QueueEvent and the fixture imports that same contract.

**Edge case** · A consumer deployed on an older event version needs a compatibility fixture even when the current workspace type-checks.

[Workers types](https://developers.cloudflare.com/workers/languages/typescript/)

<a id="ts-009-01"></a>

## TS-009.01 · Worker entrypoint handler assertions

**Subrule of** [TS-009](partial.md#ts-009) Write self checking contracts · Medium confidence

**Useful check** · Review assertions on Worker entrypoint object literals and use a checked handler contract when the literal should satisfy it.

**Matcher design** · Limit to configured Worker entrypoint paths. Use an any rule for direct default-exported object literals asserted to ExportedHandler with or without type arguments. Include the angle-bracket spelling only for TypeScript.

**Limits** · The matcher recognizes a name and a literal shape, not the binding. Switching to satisfies can change inference and expose invalid fields, so review the contract and compile the entrypoint.

- **Rule types** · Composite primary · Atomic, Relational supporting · Utility N/A
- **Lint** · Info · `ts-refinement-009-01` · TypeScript · Worker entry points and designated boundary adapters
- **Diagnostic** · Check this entrypoint against its handler contract with satisfies and resolve any compiler errors.
- **Edits** · Diagnostic only · `rewrite` no · `transform` no · `transform.rewrite` no · `fix` no

**Review** · ` export default { fetch: () => new Response('ok'), debug: true } as ExportedHandler<Env> `

**Preferred** · ` export default { fetch: () => new Response('ok') } satisfies ExportedHandler<Env> `

**Edge case** · A project may import ExportedHandler under an alias. A factory-built handler also falls outside the literal check.

[Workers types](https://developers.cloudflare.com/workers/languages/typescript/) · [Rule objects](https://ast-grep.github.io/reference/rule.html)

<a id="ts-010"></a>

## TS-010 · Write precise types for objects, functions, and classes

**Needs SKILL → Partial AST-Grep** · Medium confidence · Sol A (Needs SKILL) · Sol B (Needs SKILL)

**Assessed separately**

- [TS-010.01](partial.md#ts-010-01) Explicit any return from a named export · Partial AST-Grep
- [TS-010.02](partial.md#ts-010-02) Broad function annotations · Partial AST-Grep

**Decision** · Explicit any in public returns and broad Function annotations expose two distinct places to improve type precision, making the heading Partial. Which states belong in a domain type still depends on its contract.

**Useful check** · Model what callers may pass and what consumers may rely on. Encode relationships between fields where they represent one state.

**Matcher design** · Check public function declarations for explicit any returns and callback type annotations for the bare Function type. Inspect representative callers and compare the states admitted by the declaration with the states the implementation handles. Add positive and negative compiler examples for a public contract.

**Limits** · A broad type can be intentional at a validation boundary. The AST cannot infer the domain's legal states.

- **Rule types** · Composite primary · Atomic, Relational supporting · Utility N/A
- **Lint** · No · Search only
- **Edits** · Manual review · `rewrite` no · `transform` no · `transform.rewrite` no · `fix` no

**Review** · ` type Result = { ok: boolean, value?: Job, error?: string } `

**Preferred** · ` type Result = { ok: true, value: Job } | { ok: false, error: string } `

**Edge case** · A boundary legitimately accepts unknown until validation narrows it to Result.

[Functions and generics](https://www.typescriptlang.org/docs/handbook/2/functions.html)

<a id="ts-010-01"></a>

## TS-010.01 · Explicit any return from a named export

**Subrule of** [TS-010](partial.md#ts-010) Write precise types for objects, functions, and classes · Medium confidence

**Useful check** · Inspect directly exported functions that explicitly expose any in their return contract.

**Matcher design** · Match an export_statement containing a function_declaration directly. Use the return_type field to check an exact any annotation or a direct Promise&lt;any&gt; annotation in one any rule. Keep the search outside the function body.

**Limits** · A checked migration adapter may need an intentional escape hatch. Aliased types, re-exports, inferred any, and arrow functions are outside this check.

- **Rule types** · Composite primary · Atomic, Relational, Utility supporting
- **Utilities** · [`direct-any-return`](utilities.md#direct-any-return), [`direct-export`](utilities.md#direct-export)
- **Lint** · Info · `ts-refinement-010-01` · TypeScript · Handwritten application source
- **Diagnostic** · Declare the intended return type, or use unknown if callers must validate the result.
- **Edits** · Diagnostic only · `rewrite` no · `transform` no · `transform.rewrite` no · `fix` no

**Review** · ` export async function loadJob(): Promise<any> { return readJob() } `

**Preferred** · ` export async function loadJob(): Promise<Job> { return JobSchema.parse(await readJob()) } `

**Edge case** · export { loadJob } can expose an imprecise signature declared elsewhere.

[Functions and generics](https://www.typescriptlang.org/docs/handbook/2/functions.html) · [Rule objects](https://ast-grep.github.io/reference/rule.html)

<a id="ts-010-02"></a>

## TS-010.02 · Broad function annotations

**Subrule of** [TS-010](partial.md#ts-010) Write precise types for objects, functions, and classes · Medium confidence

**Useful check** · If the project favors precise callback contracts, surface directly written Function annotations for signature review.

**Matcher design** · Match a type_identifier with exact text Function as the direct type child of a type_annotation. Limit the review to project source excluding generated declarations.

**Limits** · This only finds the bare spelling and cannot resolve a shadowed local Function type. The expected signature requires call-site and API review.

- **Rule types** · Relational primary · Atomic supporting · Composite, Utility N/A
- **Lint** · Hint · `ts-refinement-010-02` · TypeScript · Handwritten application source
- **Diagnostic** · Specify the arguments and return type this callback is expected to support.
- **Edits** · Diagnostic only · `rewrite` no · `transform` no · `transform.rewrite` no · `fix` no

**Review** · ` function format(n: number, transform: Function) { return transform(n) } `

**Preferred** · ` function format(n: number, transform: (n: number) => string) { return transform(n) } `

**Edge case** · A module can define type Function = () =&gt; string with a precise local meaning.

[Functions and generics](https://www.typescriptlang.org/docs/handbook/2/functions.html) · [Relational traversal](https://ast-grep.github.io/guide/rule-config/relational-rule)

<a id="ts-011"></a>

## TS-011 · Derive and transform types so you don’t repeat yourself

**Partial AST-Grep → Partial AST-Grep** · Medium confidence · Sol A (Needs SKILL) · Sol B (Needs SKILL)

**Assessed separately**

- [TS-011.01](partial.md#ts-011-01) Repeated sibling object type literals · Partial AST-Grep
- [TS-011.02](strong.md#ts-011-02) Expanded Omit expression · Strong AST-Grep

**Decision** · Keep the Partial rating because repeated sibling alias bodies and expanded Omit expressions identify concrete derivation opportunities. Shared ownership and the identity of the utility types require review before either expression changes.

**Useful check** · Derive a contract when it represents a deliberate projection of an authoritative type or value.

**Matcher design** · Compare sibling alias bodies and identify expanded Pick/Exclude expressions that implement Omit. Identify which changes should propagate. Use Pick, indexed access, or keyof typeof to express that relationship, and validate that the derived public shape remains compatible.

**Limits** · Equal shapes can be independently owned. Deriving a versioned payload from mutable storage fields can couple release cycles.

- **Rule types** · Relational primary · Atomic, Composite supporting · Utility N/A
- **Lint** · No · Search only
- **Edits** · Manual review · `rewrite` no · `transform` no · `transform.rewrite` no · `fix` no

**Review** · ` type JobUpdate = { id: string, status?: JobStatus } duplicates field definitions that must track Job. `

**Preferred** · ` type JobUpdate = Pick<Job, 'id'> & Partial<Pick<Job, 'status'>> `

**Edge case** · A pinned event version should keep its contract when an internal Job field changes.

[ast-grep rule cheat sheet](https://ast-grep.github.io/cheatsheet/rule)

<a id="ts-011-01"></a>

## TS-011.01 · Repeated sibling object type literals

**Subrule of** [TS-011](partial.md#ts-011) Derive and transform types so you don’t repeat yourself · Medium confidence

**Useful check** · Find repeated sibling type alias bodies and review them for a shared source.

**Matcher design** · Anchor on a non-exported type alias with object_type as its right-hand side. In ordered all, capture $SHAPE first, then use follows with stopBy end to find a previous sibling alias with the same captured $SHAPE.

**Limits** · Reused metavariables compare syntax, so reordered fields, imported definitions, and equivalent computed types can escape the check. Identical shapes can serve different contracts.

- **Rule types** · Relational primary · Atomic, Composite supporting · Utility N/A
- **Lint** · No · Search only
- **Edits** · Manual review · `rewrite` no · `transform` no · `transform.rewrite` no · `fix` no

**Review**

````
type StoredJob = { id: string }
type JobSummary = { id: string }
````

**Preferred**

````
type StoredJob = { id: string }
type JobSummary = Pick<StoredJob, 'id'>
````

**Edge case** · Two independently published API versions may each start with { id: string } and should be free to diverge.

[Relational traversal](https://ast-grep.github.io/guide/rule-config/relational-rule)

<a id="ts-015"></a>

## TS-015 · Avoid Cluttering Your Code with Inferable Types

**Partial AST-Grep → Partial AST-Grep** · Medium confidence · Sol A (Poor AST-Grep) · Sol B (Needs SKILL)

**Assessed separately**

- [TS-015.01](strong.md#ts-015-01) Primitive annotations on mutable locals · Strong AST-Grep
- [TS-015.02](needs-skill.md#ts-015-02) Object literal boundary checks · Needs SKILL
- [TS-015.03](needs-skill.md#ts-015-03) Return type contracts · Needs SKILL

**Decision** · Keep the Partial rating because matching primitive literals give a narrow redundancy check for local let annotations. Object-literal contextual typing and return contracts need their own compiler checks before an annotation is changed.

**Useful check** · Let local initializers carry types when inference gives the same contract. Put meaningful parameter and interface annotations at boundaries.

**Matcher design** · Pair a local let annotation with its matching primitive literal. Keep object contracts and return types separate. Compare inferred types with and without the annotation under the project's configuration. Review where a declaration needs to specify a wider contract or contextually type an initializer.

**Limits** · An annotation changes inference for literals, widening, callbacks and object members. The annotation alone cannot establish redundancy.

- **Rule types** · Composite primary · Atomic, Relational supporting · Utility N/A
- **Lint** · No · Search only
- **Edits** · Manual review · `rewrite` no · `transform` no · `transform.rewrite` no · `fix` no

**Review** · ` function isRetry(status: number) { const retry: boolean = status === 503; return retry } `

**Preferred** · ` function isRetry(status: number) { const retry = status === 503; return retry } `

**Edge case** · An annotation on an empty accumulator can provide the element type before the first write.

<details>
<summary>Supporting guidance and routing (4)</summary>

- L17 · Info · [TS-015.01](strong.md#ts-015-01) · Avoid writing type annotations when TypeScript can infer the same type.
- L18 · Info · [TS-015.01](strong.md#ts-015-01) · Ideal TypeScript code has type annotations in function/method signatures but not on local variables in their bodies.
- L19 · SKILL only · [TS-015.02](needs-skill.md#ts-015-02) · Consider using explicit annotations for object literals to enable excess property checking and ensure errors are reported close to where they occur.
- L20 · SKILL only · [TS-015.03](needs-skill.md#ts-015-03) · Don’t annotate function return types unless the function has multiple returns, is part of a public API, or you want it to return a named type.

</details>

[Typed linting](https://typescript-eslint.io/getting-started/typed-linting/)

<a id="ts-021"></a>

## TS-021 · Be explicit about How a Variable Gets Its Type

**Poor AST-Grep → Partial AST-Grep** · Medium confidence · Sol A (Needs SKILL) · Sol B (Needs SKILL)

**Assessed separately**

- [TS-021.01](partial.md#ts-021-01) Widening of named discriminants · Partial AST-Grep

**Decision** · A plain local object with a configured discriminant can flag a widening problem for review, giving the broader inference guidance a Partial rating. The expected receiving type and the object's intended mutability determine the right declaration.

**Useful check** · Choose how a literal should widen based on its later uses. Use context, annotations, a typed helper, as const, or satisfies when each fits the intended contract.

**Matcher design** · Find configured tag names initialized to literal strings in unannotated mutable object shapes. Inspect the initial inferred type and the type at the call site. Compare a const binding, mutable object properties, a typed target, and a const assertion.

**Limits** · A const binding permits mutable object properties. A const assertion also adds readonly treatment to literal fields and tuple entries. satisfies can provide contextual typing.

- **Rule types** · Composite primary · Atomic, Relational supporting · Utility N/A
- **Lint** · No · Search only
- **Edits** · Manual review · `rewrite` no · `transform` no · `transform.rewrite` no · `fix` no

**Review**

````
const job = { kind: 'retry', retryAt: 0 }
queue(job)
````

**Preferred**

````
const job = { kind: 'retry', retryAt: 0 } satisfies Job
queue(job)
````

**Edge case** · Annotate let next: Job when it deliberately changes to another Job variant.

<details>
<summary>Supporting guidance and routing (2)</summary>

- L23 · Search only · [TS-021.01](partial.md#ts-021-01) · Understand how TypeScript infers a type from a literal by widening it.
- L24 · Search only · [TS-021.01](partial.md#ts-021-01) · Familiarize yourself with the ways you can affect this behavior: const, type annotations, context, helper functions, as const, and satisfies.

</details>

[TypeScript compiler options](https://www.typescriptlang.org/docs/handbook/compiler-options.html) · [Narrowing](https://www.typescriptlang.org/docs/handbook/2/narrowing.html)

<a id="ts-021-01"></a>

## TS-021.01 · Widening of named discriminants

**Subrule of** [TS-021](partial.md#ts-021) Be explicit about How a Variable Gets Its Type · Medium confidence

**Useful check** · When a codebase has known discriminant field names, locate plain object locals whose tag literal may widen before later use.

**Matcher design** · Match an unannotated variable_declarator with a direct object initializer. Use has scoped to direct object members for a pair with an approved tag name and string literal value. Exclude contextual forms by limiting the initializer to a bare object.

**Limits** · The match establishes only a syntax shape. A mutable field may appropriately widen, and similarly named properties may be descriptive fields.

- **Rule types** · Composite primary · Atomic, Relational supporting · Utility N/A
- **Lint** · No · Search only
- **Edits** · Manual review · `rewrite` no · `transform` no · `transform.rewrite` no · `fix` no

**Review**

````
const command = { kind: 'flush' }
dispatch(command)
````

**Preferred**

````
const command = { kind: 'flush' } satisfies FlushCommand
dispatch(command)
````

**Edge case** · dispatch({ kind: 'flush' }) may get the intended literal precision from the parameter type.

[TypeScript compiler options](https://www.typescriptlang.org/docs/handbook/compiler-options.html) · [Narrowing](https://www.typescriptlang.org/docs/handbook/2/narrowing.html) · [Rule objects](https://ast-grep.github.io/reference/rule.html)

<a id="ts-029"></a>

## TS-029 · Create Objects All at Once

**Partial AST-Grep → Partial AST-Grep** · Medium confidence · Sol A (Needs SKILL) · Sol B (Needs SKILL)

**Assessed separately**

- [TS-029.01](partial.md#ts-029-01) Adjacent property assignment · Partial AST-Grep

**Decision** · An adjacent property write after object initialization is a useful candidate for single-step construction, so the heading stays Partial. Moving the write requires checking evaluation order, self-references, and the contract for omitted fields.

**Useful check** · Build the complete object where its required fields are available. Use spreads to compose shapes and conditional spreads to omit optional fields.

**Matcher design** · Look for a direct property write immediately after the declaration of a fresh object. Review the final object against its expected type and confirm override order and the distinction between an omitted property and one set to undefined.

**Limits** · Incremental mutation can be essential for streaming, identity, or APIs whose purpose is mutation. Spreads copy enumerable own properties and can change behavior.

- **Rule types** · Relational primary · Atomic, Composite supporting · Utility N/A
- **Lint** · No · Search only
- **Edits** · Manual review · `rewrite` no · `transform` no · `transform.rewrite` no · `fix` no

**Review**

````
const headers: Record<string, string> = {}
headers['content-type'] = contentType
if (token) headers.authorization = token
````

**Preferred** · ` const headers = { 'content-type': contentType, ...(token ? { authorization: token } : {}) } `

**Edge case** · Use Headers.set on the actual Headers object when callers share its identity.

<details>
<summary>Supporting guidance and routing (3)</summary>

- L31 · Info · [TS-029.01](partial.md#ts-029-01) · Prefer to build objects all at once rather than piecemeal.
- L32 · Info · [TS-029.01](partial.md#ts-029-01) · Use multiple objects and object spread syntax ({...a, ...b}) to add properties in a type-safe way.
- L33 · SKILL only · Know how to conditionally add properties to an object.

</details>

[Optional property semantics](https://www.typescriptlang.org/tsconfig/exactOptionalPropertyTypes.html)

<a id="ts-029-01"></a>

## TS-029.01 · Adjacent property assignment

**Subrule of** [TS-029](partial.md#ts-029) Create Objects All at Once · Medium confidence

**Useful check** · Surface immediate property assignments after a local object literal as candidates for single-step construction.

**Matcher design** · Match an assignment expression statement with left side $OBJ.$KEY. Use ordered all and follows with neighbor to find an immediately preceding bare or typed local declaration of $OBJ with a direct object initializer in the same block.

**Limits** · The syntax indicates adjacency only. Value evaluation order, self-references, listeners and alias-visible writes require review. Computed keys and intervening statements are outside scope.

- **Rule types** · Relational primary · Atomic, Composite supporting · Utility N/A
- **Lint** · Info · `ts-refinement-029-01` · TypeScript · Handwritten application source
- **Diagnostic** · Consider adding this field in the object initializer if evaluation and identity stay equivalent.
- **Edits** · Diagnostic only · `rewrite` no · `transform` no · `transform.rewrite` no · `fix` no

**Review**

````
const item: Partial<Item> = { id }
item.kind = 'job'
````

**Preferred** · ` const item: Item = { id, kind: 'job' } `

**Edge case** · const item: Partial&lt;Item&gt; = { id }
item.label = format(item) needs the initialized object.

[Optional property semantics](https://www.typescriptlang.org/tsconfig/exactOptionalPropertyTypes.html) · [Relational traversal](https://ast-grep.github.io/guide/rule-config/relational-rule)

<a id="ts-034"></a>

## TS-034 · Be Consistent in Your Use of Aliases

**Poor AST-Grep → Partial AST-Grep** · Medium confidence · Sol A (Poor AST-Grep) · Sol B (Needs SKILL)

**Assessed separately**

- [TS-034.01](partial.md#ts-034-01) Narrowed alias followed by property read · Partial AST-Grep
- [TS-034.02](partial.md#ts-034-02) Refined property read after a call · Partial AST-Grep

**Decision** · A guard that narrows an alias before rereading the original property and a call between a guard and a repeated property read identify different risks, making the heading Partial. Choose between a stable snapshot and a fresh check based on the intended semantics.

**Useful check** · Use the alias that was narrowed. Capture a property value before a potentially mutating call when a snapshot is intended, or check it again when fresh state matters.

**Matcher design** · Look for a guarded alias followed by a read through the original path, or a property read after an intervening call. Exclude nested scopes and check for shadowing. Inspect control-flow types with the checker and review any intervening function call or await that may mutate shared state. Test the mutation path where the type checker retains the old refinement.

**Limits** · TypeScript may keep a property refinement across an arbitrary call even when that call mutates the property at runtime.

- **Rule types** · Relational primary · Atomic, Composite supporting · Utility N/A
- **Lint** · No · Search only
- **Edits** · Manual review · `rewrite` no · `transform` no · `transform.rewrite` no · `fix` no

**Review**

````
if (state.job) { reset(state)
return state.job.id }
````

**Preferred**

````
const job = state.job
if (job) { reset(state)
return job.id }
````

**Edge case** · If reset intentionally updates state.job, read and narrow the new property after the call.

<details>
<summary>Supporting guidance and routing (2)</summary>

- L36 · Search only · [TS-034.01](partial.md#ts-034-01) · Aliasing can prevent TypeScript from narrowing types. If you create an alias for a variable, use it consistently.
- L37 · Search only · [TS-034.02](partial.md#ts-034-02) · Be aware of how function calls can invalidate type refinements on properties. Trust refinements on local variables more than on properties.

</details>

[Typed linting](https://typescript-eslint.io/getting-started/typed-linting/) · [Narrowing](https://www.typescriptlang.org/docs/handbook/2/narrowing.html)

<a id="ts-034-01"></a>

## TS-034.01 · Narrowed alias followed by property read

**Subrule of** [TS-034](partial.md#ts-034) Be Consistent in Your Use of Aliases · Medium confidence

**Useful check** · Find a simple aliased null check whose success branch returns the original property.

**Matcher design** · Anchor an if_statement on if ($ALIAS != null) { $$$BODY }. In ordered all, use follows for an immediately preceding const $ALIAS = $OBJ.$KEY and has in the consequence for return $OBJ.$KEY, excluding nested functions.

**Limits** · Spelling does not establish binding identity or prove stable property reads. Other guards and branch shapes need review.

- **Rule types** · Relational primary · Atomic, Composite supporting · Utility N/A
- **Lint** · No · Search only
- **Edits** · Manual review · `rewrite` no · `transform` no · `transform.rewrite` no · `fix` no

**Review**

````
const job = state.job
if (job != null) { return state.job }
````

**Preferred**

````
const job = state.job
if (job != null) { return job }
````

**Edge case** · A getter may intentionally be called again for fresh data.

[Typed linting](https://typescript-eslint.io/getting-started/typed-linting/) · [Narrowing](https://www.typescriptlang.org/docs/handbook/2/narrowing.html) · [Relational traversal](https://ast-grep.github.io/guide/rule-config/relational-rule)

<a id="ts-034-02"></a>

## TS-034.02 · Refined property read after a call

**Subrule of** [TS-034](partial.md#ts-034) Be Consistent in Your Use of Aliases · Medium confidence

**Useful check** · Review repeated optional property reads when a call between the guard and the read could mutate the owner.

**Matcher design** · Anchor an if_statement with a truthiness guard on $OBJ.$PROP. In its consequence block use ordered sibling relations to find a direct call receiving $OBJ before a later use of $OBJ.$PROP. Limit matching to simple identifiers and direct statements.

**Limits** · TypeScript can retain a property refinement across a call that mutates it. Syntax cannot establish effects through closures, callbacks, getters or aliases.

- **Rule types** · Relational primary · Atomic supporting · Composite, Utility N/A
- **Lint** · No · Search only
- **Edits** · Manual review · `rewrite` no · `transform` no · `transform.rewrite` no · `fix` no

**Review** · ` if (state.user) { refresh(state); use(state.user.id) } `

**Preferred**

````
const user = state.user
if (user) { refresh(state); use(user.id) } when the snapshot is intended.
````

**Edge case** · If the update should change which user is used, re-read and narrow after refresh.

[Typed linting](https://typescript-eslint.io/getting-started/typed-linting/) · [Narrowing](https://www.typescriptlang.org/docs/handbook/2/narrowing.html) · [Relational traversal](https://ast-grep.github.io/guide/rule-config/relational-rule)

<a id="ts-043"></a>

## TS-043 · Understand Evolving Types

**Partial AST-Grep → Partial AST-Grep** · Medium confidence · Sol A (Needs SKILL) · Sol B (Poor AST-Grep)

**Assessed separately**

- [TS-043.01](partial.md#ts-043-01) Untyped empty local initializers · Partial AST-Grep

**Decision** · Keep the Partial rating because scoped empty initializers identify where to inspect evolving locals and decide whether annotations would catch accidental widening. The compiler shows if evolution occurs under the actual declaration form, settings, and writes.

**Useful check** · Use configured TypeScript to inspect locals initialized with empty arrays, null or undefined. Annotate the intended type when later writes could silently widen the result.

**Matcher design** · Find unannotated empty arrays and mutable nullish initializers for inspection. Inspect types at each read and any exported boundary after writes. Compare against the intended element or nullable type under the real strictness flags.

**Limits** · Evolution varies with declaration kind, initializer, flow and compiler settings. An untyped array may accumulate writes into a union rather than report the wrong arrival.

- **Rule types** · Composite primary · Atomic, Relational supporting · Utility N/A
- **Lint** · No · Search only
- **Edits** · Manual review · `rewrite` no · `transform` no · `transform.rewrite` no · `fix` no

**Review**

````
const ids = []
ids.push("first")
ids.push(7)  // unintended numeric ID
````

**Preferred**

````
const ids: string[] = []
ids.push("first")
````

**Edge case** · A simple local result assembled through well-understood branches can benefit from controlled evolution.

<details>
<summary>Supporting guidance and routing (3)</summary>

- L45 · Search only · [TS-043.01](partial.md#ts-043-01) · While TypeScript types typically only refine, the types of values initialized to null, undefined, or [] are allowed to evolve.
- L46 · External check · Recognize and understand this construct where it occurs, and use it to reduce the need for type annotations in your own code.
- L47 · Search only · [TS-043.01](partial.md#ts-043-01) · For better error checking, consider providing an explicit type annotation instead of using evolving types.

</details>

[TypeScript compiler options](https://www.typescriptlang.org/docs/handbook/compiler-options.html) · [Narrowing](https://www.typescriptlang.org/docs/handbook/2/narrowing.html)

<a id="ts-043-01"></a>

## TS-043.01 · Untyped empty local initializers

**Subrule of** [TS-043](partial.md#ts-043) Understand Evolving Types · Medium confidence

**Useful check** · Inventory untyped empty locals for review when their intended value or element contract is unclear.

**Matcher design** · Match function-body variable_declarator nodes with no type annotation. Use any for null, undefined, or [] initializer patterns in let or var declarations, and [] in const declarations.

**Limits** · The matcher says nothing about later writes, use sites, declaration options, or an identifier named undefined that is shadowed.

- **Rule types** · Composite primary · Atomic, Relational supporting · Utility N/A
- **Lint** · No · Search only
- **Edits** · Manual review · `rewrite` no · `transform` no · `transform.rewrite` no · `fix` no

**Review**

````
const jobs = []
jobs.push(readJob())
````

**Preferred**

````
const jobs: Job[] = []
jobs.push(readJob())
````

**Edge case** · A short, local accumulator can be intentionally inferred from its writes.

[TypeScript compiler options](https://www.typescriptlang.org/docs/handbook/compiler-options.html) · [Narrowing](https://www.typescriptlang.org/docs/handbook/2/narrowing.html) · [Rule objects](https://ast-grep.github.io/reference/rule.html)

<a id="ts-048"></a>

## TS-048 · Use Functional Constructs and Libraries to Help Types Flow

**Partial AST-Grep → Partial AST-Grep** · Medium confidence · Sol A (Needs SKILL) · Sol B (Needs SKILL)

**Assessed separately**

- [TS-048.01](partial.md#ts-048-01) Append-only mapping loops · Partial AST-Grep

**Decision** · Keep the Partial rating because a single-push loop filling an adjacent empty accumulator is a specific candidate for map. Verify array semantics, result identity, and callback behavior before changing it.

**Useful check** · Choose a native collection operation or an existing typed helper when it expresses the input-output relationship directly.

**Matcher design** · Look for an array accumulator followed by a simple for-of loop with a single push. Check the inferred element, key and result types, plus iteration order, sparse entries, short-circuiting and allocation before replacing a loop.

**Limits** · Syntax gives no evidence that a loop and library call have equivalent effects. A native operation often preserves inference without adding a Worker dependency.

- **Rule types** · Relational primary · Atomic supporting · Composite, Utility N/A
- **Lint** · No · Search only
- **Edits** · Manual review · `rewrite` no · `transform` no · `transform.rewrite` no · `fix` no

**Review** · Fill an annotated array of record IDs by pushing the selected field for each input record.

**Preferred** · ` const ids = records.map(record => record.id) `

**Edge case** · A loop with early exit, batching or awaited backpressure may express the operation better.

<details>
<summary>Supporting guidance and routing (1)</summary>

- L50 · Search only · [TS-048.01](partial.md#ts-048-01) · Use built-in functional constructs and those in utility libraries like Lodash instead of hand-rolled constructs to improve type flow, increase legibility, and reduce the need for explicit type annotations.

</details>

[ast-grep rule cheat sheet](https://ast-grep.github.io/cheatsheet/rule)

<a id="ts-048-01"></a>

## TS-048.01 · Append-only mapping loops

**Subrule of** [TS-048](partial.md#ts-048) Use Functional Constructs and Libraries to Help Types Flow · Medium confidence

**Useful check** · Find simple loops that populate a result with exactly one push per input as review candidates for map.

**Matcher design** · Anchor a for-of statement with a const identifier and one push in its body. Use follows with neighbor and ordered captures to link its receiver to a preceding local initialized with []. Allow an optional explicit result annotation in the same rule.

**Limits** · Require a dense array and verify result identity, mutation and callback semantics before editing. The AST cannot establish the input type. An iterator or custom array can behave differently.

- **Rule types** · Relational primary · Atomic supporting · Composite, Utility N/A
- **Lint** · No · Search only
- **Edits** · Manual review · `rewrite` no · `transform` no · `transform.rewrite` no · `fix` no

**Review**

````
const ids = []
for (const record of records) { ids.push(record.id) }
````

**Preferred** · ` const ids = records.map(record => record.id) for a dense array of records. `

**Edge case** · For-of visits holes as undefined while native array map preserves holes.

[Relational traversal](https://ast-grep.github.io/guide/rule-config/relational-rule)

<a id="ts-051"></a>

## TS-051 · Use async Functions Instead of Callbacks to Improve Type Flow

**Partial AST-Grep → Partial AST-Grep** · Medium confidence · Sol A (Needs SKILL) · Sol B (Needs SKILL)

**Assessed separately**

- [TS-051.01](partial.md#ts-051-01) Fulfillment-only then chains · Partial AST-Grep
- [TS-051.02](strong.md#ts-051-02) Explicit Promise return on a plain function · Strong AST-Grep

**Decision** · Keep the Partial rating because a simple returned fulfillment chain and an explicitly Promise-typed non-async function each offer a focused review. Preserve cancellation, scheduling, synchronous throws, and Promise identity before changing an existing API.

**Useful check** · Prefer a Promise-facing API for one completed async result and use async functions when the API should settle through a Promise.

**Matcher design** · Inspect simple fulfillment-only then chains and plain functions that explicitly return Promise&lt;T&gt;. Review who owns cancellation, duplicate callbacks and lifetime. Compare synchronous throws, Promise identity and execution ordering when converting an existing function. Use Worker execution context for background work with the required lifetime.

**Limits** · Callback syntax does not identify which contract the callback serves. Async wrapping can change identity and convert a synchronous throw to rejection.

- **Rule types** · Relational primary · Atomic, Composite supporting · Utility N/A
- **Lint** · No · Search only
- **Edits** · Manual review · `rewrite` no · `transform` no · `transform.rewrite` no · `fix` no

**Review** · A one-shot storage client passes its result across three nested error-first callbacks in a fetch handler.

**Preferred** · Expose a Promise adapter at the storage boundary and await it in the handler while preserving error propagation.

**Edge case** · A subscription that repeatedly emits results needs an event or stream API.

<details>
<summary>Supporting guidance and routing (3)</summary>

- L53 · SKILL only · Prefer Promises to callbacks for better composability and type flow.
- L54 · Search only · [TS-051.01](partial.md#ts-051-01) · Prefer async and await to raw Promises when possible. They produce more concise, straightforward code and eliminate whole classes of errors.
- L55 · Warning · [TS-051.02](strong.md#ts-051-02) · If a function returns a Promise, declare it async.

</details>

[Functions and generics](https://www.typescriptlang.org/docs/handbook/2/functions.html) · [Promise-returning functions](https://typescript-eslint.io/rules/promise-function-async/)

<a id="ts-051-01"></a>

## TS-051.01 · Fulfillment-only then chains

**Subrule of** [TS-051](partial.md#ts-051) Use async Functions Instead of Callbacks to Improve Type Flow · Medium confidence

**Useful check** · Identify simple fulfillment-only chains in async bodies as opportunities to express sequencing with await.

**Matcher design** · Match return $SOURCE.then($CALLBACK) in an async function or method body, with a single-parameter expression arrow as the sole argument. Require the return to belong to the nearest function-like ancestor.

**Limits** · The syntax does not prove native Promise behavior, thenable semantics or equal error timing. Preserve any deliberately returned chain or rejection boundary.

- **Rule types** · Relational primary · Atomic supporting · Composite, Utility N/A
- **Lint** · No · Search only
- **Edits** · Manual review · `rewrite` no · `transform` no · `transform.rewrite` no · `fix` no

**Review** · ` async function run() { return load().then(value => encode(value)) } `

**Preferred** · ` async function run() { const value = await load(); return encode(value) } `

**Edge case** · A custom thenable may implement then in a way that differs from the await protocol.

[Functions and generics](https://www.typescriptlang.org/docs/handbook/2/functions.html) · [Promise-returning functions](https://typescript-eslint.io/rules/promise-function-async/) · [Relational traversal](https://ast-grep.github.io/guide/rule-config/relational-rule)

<a id="ts-066"></a>

## TS-066 · Be Liberal in What You Accept and Strict in What You Produce

**Needs SKILL → Partial AST-Grep** · Medium confidence · Sol A (Needs SKILL) · Sol B (Needs SKILL)

**Assessed separately**

- [TS-066.01](partial.md#ts-066-01) Broad written return annotations · Partial AST-Grep
- [TS-066.02](needs-skill.md#ts-066-02) Canonical input and output forms · Needs SKILL
- [TS-066.03](partial.md#ts-066-03) Iteration-only parameters · Partial AST-Grep

**Decision** · Explicitly broad returns in known normalizers and array parameters used in direct iteration offer concrete checks, making the heading Partial. Review real output cases, caller compatibility, and iteration semantics before tightening or broadening the signature.

**Useful check** · Accept the range of input forms the API can handle and return the most useful contract it can guarantee.

**Matcher design** · Find broad return annotations on known normalizers and array parameters used in direct iteration. Review caller inputs, normalization and the consumer's first use of the result. Distinguish guaranteed fields from meaningful outcomes such as a cache miss.

**Limits** · A syntax rule cannot know what callers may supply or what the domain can promise on success.

- **Rule types** · Relational primary · Atomic, Composite supporting · Utility N/A
- **Lint** · No · Search only
- **Edits** · Manual review · `rewrite` no · `transform` no · `transform.rewrite` no · `fix` no

**Review** · A Worker option parser accepts only a populated timeout and returns a result that still marks it optional.

**Preferred** · The parser accepts an omitted timeout, applies its default, and returns a required timeout.

**Edge case** · An unsuccessful parse can expose a separate failure variant with details.

<details>
<summary>Supporting guidance and routing (4)</summary>

- L68 · SKILL only · Input types tend to be broader than output types. Optional properties and union types are more common in parameter types than return types.
- L69 · Search only · [TS-066.01](partial.md#ts-066-01) · Avoid broad return types since these will be awkward for clients to use.
- L70 · SKILL only · [TS-066.02](needs-skill.md#ts-066-02) · To reuse types between parameters and return types, introduce a canonical form (for return types) and a looser form (for parameters).
- L71 · Hint · [TS-066.03](partial.md#ts-066-03) · Use Iterable&lt;T&gt; instead of T[] if you only need to iterate over your function parameter.

</details>

[Functions and generics](https://www.typescriptlang.org/docs/handbook/2/functions.html)

<a id="ts-066-01"></a>

## TS-066.01 · Broad written return annotations

**Subrule of** [TS-066](partial.md#ts-066) Be Liberal in What You Accept and Strict in What You Produce · Medium confidence

**Useful check** · Locate written nullable or optional output types on selected normalization routines for API review.

**Matcher design** · Anchor explicit return annotations on configured parser or normalizer declarations. Inspect direct return type unions for a nullish member or direct object return types for optional properties. Limit the search to the annotation.

**Limits** · Aliases, inferred returns, and wrappers such as Promise require separate coverage. A local match cannot prove the implementation supplies the missing value.

- **Rule types** · Relational primary · Atomic supporting · Composite, Utility N/A
- **Lint** · No · Search only
- **Edits** · Manual review · `rewrite` no · `transform` no · `transform.rewrite` no · `fix` no

**Review** · ` function normalize(o: RawOptions): { timeoutMs?: number } { return { timeoutMs: o.timeoutMs ?? 500 } } `

**Preferred** · ` function normalize(o: RawOptions): { timeoutMs: number } { return { timeoutMs: o.timeoutMs ?? 500 } } `

**Edge case** · parseOptionalTimeout can legitimately return number \| undefined.

[Functions and generics](https://www.typescriptlang.org/docs/handbook/2/functions.html) · [Relational traversal](https://ast-grep.github.io/guide/rule-config/relational-rule)

<a id="ts-066-03"></a>

## TS-066.03 · Iteration-only parameters

**Subrule of** [TS-066](partial.md#ts-066) Be Liberal in What You Accept and Strict in What You Produce · Medium confidence

**Useful check** · Consider Iterable&lt;T&gt; when a function only consumes values by iteration.

**Matcher design** · Match a bodyful declaration with a simple parameter whose contextual type pattern is T[], readonly T[], Array&lt;T&gt; or ReadonlyArray&lt;T&gt;. Combine those variants and require a direct for-of over the captured parameter in the same body.

**Limits** · One loop cannot establish exclusive use. Check additional references, repeatability, array semantics and signature compatibility before changing it.

- **Rule types** · Composite primary · Atomic, Relational supporting · Utility N/A
- **Lint** · Hint · `ts-refinement-066-03` · TypeScript · Handwritten application source
- **Diagnostic** · Check all uses of this parameter and consider Iterable if it only needs one pass over the elements.
- **Edits** · Diagnostic only · `rewrite` no · `transform` no · `transform.rewrite` no · `fix` no

**Review** · ` function emit(values: readonly Entry[]) { for (const value of values) publish(value) } `

**Preferred** · ` function emit(values: Iterable<Entry>) { for (const value of values) publish(value) } `

**Edge case** · A second pass over a generator may be empty even though a second pass over an array succeeds.

[Functions and generics](https://www.typescriptlang.org/docs/handbook/2/functions.html) · [Rule objects](https://ast-grep.github.io/reference/rule.html)

<a id="ts-072"></a>

## TS-072 · Don’t Repeat Type Information in Documentation

**Partial AST-Grep → Partial AST-Grep** · Medium confidence · Sol A (Needs SKILL) · Sol B (Needs SKILL)

**Assessed separately**

- [TS-072.01](partial.md#ts-072-01) Typed JSDoc parameter tags · Partial AST-Grep
- [TS-072.02](partial.md#ts-072-02) Documented non-mutation · Partial AST-Grep
- [TS-072.03](needs-skill.md#ts-072-03) Units in names · Needs SKILL

**Decision** · Keep the Partial rating because typed JSDoc tags and nearby non-mutation promises expose two specific candidates for review. Verify attachment and intent before editing, and retain meaningful units, ranges, and behavioral guarantees.

**Useful check** · Let declarations communicate types and use documentation for behavior, constraints, or contract details the declarations cannot express.

**Matcher design** · Inspect typed JSDoc tags and nearby promises of non-mutation. Review comments and names against current signatures. Remove redundant primitive labels and preserve meaningful descriptions of range, origin, and lifetime.

**Limits** · A comment can legitimately document wire encoding or type narrowing behavior. Word similarity alone cannot establish redundancy.

- **Rule types** · Relational primary · Atomic supporting · Composite, Utility N/A
- **Lint** · No · Search only
- **Edits** · Manual review · `rewrite` no · `transform` no · `transform.rewrite` no · `fix` no

**Review** · ` /** A number. */ const retriesNumber: number = 3 `

**Preferred** · ` /** Maximum attempts per delivery. */ const maxAttempts = 3 `

**Edge case** · A branded value may still need a comment about its origin or valid range.

<details>
<summary>Supporting guidance and routing (3)</summary>

- L74 · Search only · [TS-072.01](partial.md#ts-072-01) · Avoid repeating type information in comments and variable names. In the best case it is duplicative of type declarations, and in the worst case it will lead to conflicting information.
- L75 · Search only · [TS-072.02](partial.md#ts-072-02) · Declare parameters readonly rather than saying that you don’t mutate them.
- L76 · SKILL only · [TS-072.03](needs-skill.md#ts-072-03) · Consider including units in variable names if they aren’t clear from the type (e.g., timeMs or temperatureC).

</details>

[ast-grep rule cheat sheet](https://ast-grep.github.io/cheatsheet/rule)

<a id="ts-072-01"></a>

## TS-072.01 · Typed JSDoc parameter tags

**Subrule of** [TS-072](partial.md#ts-072) Don’t Repeat Type Information in Documentation · Medium confidence

**Useful check** · Find candidates where a JSDoc parameter tag includes a type already represented in a TypeScript declaration.

**Matcher design** · Find comment nodes with a JSDoc @param {…} tag adjacent to a bodyful function or export with typed parameters. Verify the documented parameter and compare the tag with the declaration manually.

**Limits** · Comment regex cannot parse nested JSDoc type expressions or resolve type aliases, and adjacency does not prove attachment. Preserve descriptive text and tooling metadata.

- **Rule types** · Relational primary · Atomic, Composite, Utility supporting
- **Utilities** · [`typed-doc-tag`](utilities.md#typed-doc-tag)
- **Lint** · No · Search only
- **Edits** · Manual review · `rewrite` no · `transform` no · `transform.rewrite` no · `fix` no

**Review** · ` /** @param {number} limit Maximum entries per page. */ attaches to function list(limit: number) {} `

**Preferred** · ` /** @param limit Maximum entries per page. */ attaches to function list(limit: number) {} `

**Edge case** · A destructured parameter may document nested fields and may require a separate check for tooling expectations.

[Relational traversal](https://ast-grep.github.io/guide/rule-config/relational-rule)

<a id="ts-072-02"></a>

## TS-072.02 · Documented non-mutation

**Subrule of** [TS-072](partial.md#ts-072) Don’t Repeat Type Information in Documentation · Medium confidence

**Useful check** · Look for array parameters documented as read-only and consider expressing that contract in TypeScript.

**Matcher design** · Find a comment containing a phrase such as 'does not mutate' immediately before a bodyful function with a written Array&lt;T&gt; or T[] parameter. Review which parameter the phrase describes.

**Limits** · The comment may describe nested values or give a runtime guarantee. A readonly array type is shallow and may be incompatible with the implementation, overloads or callback assignment.

- **Rule types** · Relational primary · Atomic supporting · Composite, Utility N/A
- **Lint** · No · Search only
- **Edits** · Manual review · `rewrite` no · `transform` no · `transform.rewrite` no · `fix` no

**Review** · ` /** Does not mutate records. */ function summarize(records: RecordRow[]) {} `

**Preferred** · ` function summarize(records: readonly RecordRow[]) {} `

**Edge case** · The function may guarantee that each record is unchanged even though readonly RecordRow[] only protects array operations through that reference.

[Relational traversal](https://ast-grep.github.io/guide/rule-config/relational-rule)

<a id="ts-077"></a>

## TS-077 · Avoid Including null or undefined in Type Aliases

**Strong AST-Grep → Partial AST-Grep** · Medium confidence · Sol A (Partial AST-Grep) · Sol B (Needs SKILL)

**Assessed separately**

- [TS-077.01](strong.md#ts-077-01) Explicit outer nullable alias · Strong AST-Grep

**Decision** · Written outer nullish members support a strong scoped rule. The full heading is Partial because aliases and type computations can introduce absence indirectly, and a named absence contract can be intentional.

**Useful check** · Review aliases that make potentially absent values look like always-present domain values.

**Matcher design** · Inventory explicit nullable alias definitions using the `explicit-nullish-type` utility, then resolve aliases and generic instantiations with the TypeScript checker and review the public contract.

**Limits** · The structural inventory sees written syntax. Resolved type inspection is needed for re-exported aliases, conditional types, and instantiated type arguments. An explicit nullable alias may itself document a meaningful contract.

- **Rule types** · Relational primary · Atomic, Composite, Utility supporting
- **Utilities** · [`explicit-nullish-type`](utilities.md#explicit-nullish-type)
- **Lint** · No · Search only
- **Edits** · Manual review · `rewrite` no · `transform` no · `transform.rewrite` no · `fix` no

**Review** · ` type SessionResult = Session | null `

**Preferred**

````
type SessionResult = Session
declare function lookup(): SessionResult | null
````

**Edge case** · type Lookup&lt;T&gt; = T \| undefined may intentionally represent a reusable contract.

<details>
<summary>Supporting guidance and routing (1)</summary>

- L79 · Warning · [TS-077.01](strong.md#ts-077-01) · Avoid defining type aliases that include null or undefined.

</details>

[Relational traversal](https://ast-grep.github.io/guide/rule-config/relational-rule)

<a id="ts-085"></a>

## TS-085 · Prefer Unions of Interfaces to Interfaces with Unions

**Partial AST-Grep → Partial AST-Grep** · Medium confidence · Sol A (Needs SKILL) · Sol B (Needs SKILL)

**Assessed separately**

- [TS-085.01](partial.md#ts-085-01) Parallel property unions · Partial AST-Grep
- [TS-085.02](partial.md#ts-085-02) Co-occurring optional fields · Partial AST-Grep

**Decision** · Keep the Partial rating because sibling union properties and sibling optional properties expose separate opportunities to review the model. Use a tagged union or an optional group when the values are correlated, and preserve independent variation.

**Useful check** · Model correlated values as variants with a discriminant. Group optional properties when they are present or absent together.

**Matcher design** · Find sibling union fields or clusters of optional fields within a single interface. Group results by declaration. Write one shape per meaningful case. Use a shared literal tag and check access after narrowing. If only an optional group varies, put its required members under one optional object.

**Limits** · A lone interface may be accurate when its unions and optionals vary independently. TypeScript structural assignability permits extra properties in some assignments.

- **Rule types** · Relational primary · Atomic, Composite supporting · Utility N/A
- **Lint** · No · Search only
- **Edits** · Manual review · `rewrite` no · `transform` no · `transform.rewrite` no · `fix` no

**Review** · ` interface Result { status: 'ok' | 'error', payload: Data | Error } `

**Preferred** · ` type Result = { status: 'ok', payload: Data } | { status: 'error', payload: Error } `

**Edge case** · If retry count and output format vary independently, a union with every combination adds maintenance.

<details>
<summary>Supporting guidance and routing (4)</summary>

- L87 · Hint · [TS-085.01](partial.md#ts-085-01) · Interfaces with multiple properties that are union types are often a mistake because they obscure the relationships between these properties.
- L88 · SKILL only · Unions of interfaces are more precise and can be understood by TypeScript.
- L89 · SKILL only · Use tagged unions to facilitate control flow analysis. Because they are so well supported, this pattern is ubiquitous in TypeScript code.
- L90 · Search only · [TS-085.02](partial.md#ts-085-02) · Consider whether multiple optional properties could be grouped to more accurately model your data.

</details>

[Narrowing](https://www.typescriptlang.org/docs/handbook/2/narrowing.html)

<a id="ts-085-01"></a>

## TS-085.01 · Parallel property unions

**Subrule of** [TS-085](partial.md#ts-085) Prefer Unions of Interfaces to Interfaces with Unions · Medium confidence

**Useful check** · Inspect interfaces with multiple directly union-typed fields for hidden dependencies.

**Matcher design** · Match a direct interface member satisfying `union-property`, then require another matching sibling with precedes and stopBy end. The utility detects a written outer union in a property signature without descending into nested payloads.

**Limits** · Multiple unions can be valid independent choices. Aliases, inherited members and runtime constraints require separate review.

- **Rule types** · Relational primary · Atomic, Composite, Utility supporting
- **Utilities** · [`union-property`](utilities.md#union-property)
- **Lint** · Hint · `ts-refinement-085-01` · TypeScript · Handwritten application source
- **Diagnostic** · Check whether these fields vary together. Use a tagged union when the tag determines another field.
- **Edits** · Diagnostic only · `rewrite` no · `transform` no · `transform.rewrite` no · `fix` no

**Review** · ` interface Result { kind: 'ok' | 'error'; value: Item | string } `

**Preferred** · ` type Result = { kind: 'ok', value: Item } | { kind: 'error', value: string } `

**Edge case** · interface Style { align: 'left' \| 'right'; tone: 'light' \| 'dark' } may be valid as written.

[Narrowing](https://www.typescriptlang.org/docs/handbook/2/narrowing.html) · [Relational traversal](https://ast-grep.github.io/guide/rule-config/relational-rule)

<a id="ts-085-02"></a>

## TS-085.02 · Co-occurring optional fields

**Subrule of** [TS-085](partial.md#ts-085) Prefer Unions of Interfaces to Interfaces with Unions · Medium confidence

**Useful check** · Review optional siblings that may describe one optional group.

**Matcher design** · Match direct interface members using an `optional-property` utility that recognizes the property_signature question-mark token. Use precedes with stopBy end to find a second matching sibling.

**Limits** · Syntax cannot establish that all properties must be present together. Inherited or mapped optional members do not appear as direct siblings.

- **Rule types** · Relational primary · Atomic, Composite, Utility supporting
- **Utilities** · [`optional-property`](utilities.md#optional-property)
- **Lint** · No · Search only
- **Edits** · Manual review · `rewrite` no · `transform` no · `transform.rewrite` no · `fix` no

**Review** · ` interface Metadata { width?: number; height?: number } when dimensions come together `

**Preferred** · ` interface Metadata { dimensions?: { width: number, height: number } } `

**Edge case** · Independent query filters such as owner and after should stay independently optional.

[Narrowing](https://www.typescriptlang.org/docs/handbook/2/narrowing.html) · [Relational traversal](https://ast-grep.github.io/guide/rule-config/relational-rule)

<a id="ts-091"></a>

## TS-091 · Prefer More Precise Alternatives to String Types

**Partial AST-Grep → Partial AST-Grep** · Medium confidence · Sol A (Needs SKILL) · Sol B (Needs SKILL)

**Assessed separately**

- [TS-091.01](partial.md#ts-091-01) Closed options compared with literals · Partial AST-Grep
- [TS-091.02](partial.md#ts-091-02) Parameters used as object keys · Partial AST-Grep

**Decision** · Keep the Partial rating because a string parameter dispatched on literal cases and a string parameter used as an object key offer distinct review targets. Confirm the domain is closed before choosing a literal union or keyof.

**Useful check** · Match a value’s accepted vocabulary or identity to its domain type.

**Matcher design** · Find string parameters dispatched on literal switch cases or used as subscript keys. Keep the search within the declaring function. Review whether the value is free text, a closed set, an object key, or a validated identifier. Keep raw request strings broad until a decoder confirms their meaning.

**Limits** · Some vocabularies are deliberately open, including forward-compatible wire protocols and user-provided strings.

- **Rule types** · Composite primary · Atomic, Relational supporting · Utility N/A
- **Lint** · No · Search only
- **Edits** · Manual review · `rewrite` no · `transform` no · `transform.rewrite` no · `fix` no

**Review** · Pass an arbitrary string for a validated storage region throughout internal code.

**Preferred** · Decode the raw region string to a Region union at the boundary.

**Edge case** · A free-text search query should remain a string.

<details>
<summary>Supporting guidance and routing (3)</summary>

- L93 · SKILL only · Avoid “stringly typed” code. Prefer more appropriate types where not every string is a possibility.
- L94 · Search only · [TS-091.01](partial.md#ts-091-01) · Prefer a union of string literal types to string if that more accurately describes the domain of a variable. You’ll get stricter type checking and improve the development experience.
- L95 · Hint · [TS-091.02](partial.md#ts-091-02) · Prefer keyof T to string for function parameters that are expected to be properties of an object.

</details>

[ast-grep rule cheat sheet](https://ast-grep.github.io/cheatsheet/rule)

<a id="ts-091-01"></a>

## TS-091.01 · Closed options compared with literals

**Subrule of** [TS-091](partial.md#ts-091) Prefer More Precise Alternatives to String Types · Medium confidence

**Useful check** · Review explicitly string-typed parameters dispatched on a fixed set of literal values.

**Matcher design** · Capture a named parameter with a written string annotation. Within its owning function body, look for a switch discriminant with the same captured identifier and string-literal case labels. Constrain tree traversal to exclude nested function scopes.

**Limits** · Same spelling does not prove symbol identity. A default case may intentionally accept unknown inputs, and lookup-table dispatch is outside the matcher.

- **Rule types** · Composite primary · Atomic, Relational, Utility supporting
- **Utilities** · [`literal-switch-parameter`](utilities.md#literal-switch-parameter)
- **Lint** · No · Search only
- **Edits** · Manual review · `rewrite` no · `transform` no · `transform.rewrite` no · `fix` no

**Review** · ` format(mode: string) branches on 'json' and 'text' after callers have already validated mode. `

**Preferred** · ` format(mode: 'json' | 'text') exposes the supported modes to callers. `

**Edge case** · A request decoder may switch on strings and reject unsupported values in the default branch.

[Rule objects](https://ast-grep.github.io/reference/rule.html)

<a id="ts-091-02"></a>

## TS-091.02 · Parameters used as object keys

**Subrule of** [TS-091](partial.md#ts-091) Prefer More Precise Alternatives to String Types · Medium confidence

**Useful check** · Review string parameters used as keys of typed objects and use keyof where the key set is closed.

**Matcher design** · Match a subscript_expression whose object and index are simple identifiers. Relate both names to parameters on the owning declaration with ordered captures, and require a written string annotation on the index parameter. Exclude nested function scopes.

**Limits** · Binding identity, index signatures and prior control-flow narrowing need type-aware review. Narrowing the argument can change callers and overload contracts.

- **Rule types** · Composite primary · Atomic, Relational supporting · Utility N/A
- **Lint** · Hint · `ts-refinement-091-02` · TypeScript · Handwritten application source
- **Diagnostic** · Check whether the key is restricted to this object’s properties and declare that relationship with keyof.
- **Edits** · Diagnostic only · `rewrite` no · `transform` no · `transform.rewrite` no · `fix` no

**Review** · ` function get(o: RecordInfo, k: string) { return o[k] } `

**Preferred** · ` function get<K extends keyof RecordInfo>(o: RecordInfo, k: K): RecordInfo[K] { return o[k] } `

**Edge case** · A Record&lt;string, unknown&gt; intentionally permits dynamic string keys.

[Rule objects](https://ast-grep.github.io/reference/rule.html)

<a id="ts-096"></a>

## TS-096 · Use a Distinct Type for Special Values

**Partial AST-Grep → Partial AST-Grep** · Medium confidence · Sol A (Needs SKILL) · Sol B (Needs SKILL)

**Assessed separately**

- [TS-096.01](partial.md#ts-096-01) Scalar sentinel returns · Partial AST-Grep
- [TS-096.02](needs-skill.md#ts-096-02) Named result cases · Needs SKILL

**Decision** · Keep the Partial rating because conventional sentinel returns in designated lookup or parsing functions make useful review targets. Check whether the value is valid data or a wire requirement, and use distinct outcome tags when callers need different responses.

**Useful check** · Represent absence or a special outcome so that callers can distinguish it from any valid value.

**Matcher design** · Look for sentinel returns in designated lookup or parsing functions. Review the complete regular result domain and write a typed consumer example for the separate case. Inspect protocol adapters when a wire format assigns special meanings to ordinary values.

**Limits** · A protocol may mandate a same-type sentinel on the wire. Convert it at the adapter when its meaning is well defined.

- **Rule types** · Composite primary · Atomic, Relational supporting · Utility N/A
- **Lint** · No · Search only
- **Edits** · Manual review · `rewrite` no · `transform` no · `transform.rewrite` no · `fix` no

**Review** · Reuse -1 as a missing reading in an API where negative readings are valid.

**Preferred** · Return number \| null and reserve null for no observation.

**Edge case** · A storage format can reserve -1 while internal callers use an explicit absence case.

<details>
<summary>Supporting guidance and routing (3)</summary>

- L98 · SKILL only · Avoid special values that are assignable to regular values in a type. They will reduce TypeScript’s ability to find bugs in your code.
- L99 · Search only · [TS-096.01](partial.md#ts-096-01) · Prefer null or undefined as a special value instead of 0, -1, or "".
- L100 · SKILL only · [TS-096.02](needs-skill.md#ts-096-02) · Consider using a tagged union rather than null or undefined if the meaning of those values isn’t clear.

</details>

[ast-grep rule cheat sheet](https://ast-grep.github.io/cheatsheet/rule)

<a id="ts-096-01"></a>

## TS-096.01 · Scalar sentinel returns

**Subrule of** [TS-096](partial.md#ts-096) Use a Distinct Type for Special Values · Medium confidence

**Useful check** · Inspect conventional literal sentinels in designated parse or lookup functions.

**Matcher design** · Anchor return_statement in the owning configured declaration. Combine alternatives pairing 0 or -1 with a written number return and empty string with a written string return. Limit body traversal to the same function.

**Limits** · A matched literal may be valid data. Aliases such as NOT_FOUND, inferred results and call-site sentinel checks are outside the matcher.

- **Rule types** · Composite primary · Atomic, Relational supporting · Utility N/A
- **Lint** · No · Search only
- **Edits** · Manual review · `rewrite` no · `transform` no · `transform.rewrite` no · `fix` no

**Review** · A parseCount routine returns -1 for invalid input in an otherwise numeric result.

**Preferred** · parseCount returns number \| undefined and uses undefined for invalid input.

**Edge case** · Returning 0 for an empty valid collection is ordinary data.

[Rule objects](https://ast-grep.github.io/reference/rule.html)

<a id="ts-101"></a>

## TS-101 · Limit the Use of Optional Properties

**Partial AST-Grep → Partial AST-Grep** · Medium confidence · Sol A (Needs SKILL) · Sol B (Needs SKILL)

**Assessed separately**

- [TS-101.01](needs-skill.md#ts-101-01) Normalize optional boundary input · Needs SKILL
- [TS-101.02](partial.md#ts-101-02) Clusters of optional properties · Partial AST-Grep

**Decision** · Keep the Partial rating because a scoped cluster of optional fields identifies contracts to review for invalid combinations. Normalize boundary inputs where defaults are part of the contract, and preserve omission where it carries meaning.

**Useful check** · Make commonly required fields explicit and reserve optional fields for real variation.

**Matcher design** · Use an optional-field count as a project-specific search filter where linked fields merit review. For each optional field, identify the writer and readers, decide what omission means, and model linked options as cases or grouped objects. Validate the resulting states at the boundary.

**Limits** · Patch inputs and independently configurable options naturally contain optional properties. Requiring a value can erase a meaningful distinction between omission and an explicit setting.

- **Rule types** · Composite primary · Atomic, Relational supporting · Utility N/A
- **Lint** · No · Search only
- **Edits** · Manual review · `rewrite` no · `transform` no · `transform.rewrite` no · `fix` no

**Review** · Internal retry options repeatedly supply defaults for retries and backoffMs.

**Preferred** · Normalize once into a contract with required retries and backoffMs. Give retry-disabled its own case when it uses neither.

**Edge case** · A PATCH payload uses omitted fields to mean leave the existing values unchanged.

<details>
<summary>Supporting guidance and routing (4)</summary>

- L103 · SKILL only · Optional properties can prevent the type checker from finding bugs and can lead to repeated and possibly inconsistent code for filling in default values.
- L104 · SKILL only · Think twice before adding an optional property to an interface. Consider whether you could make it required instead.
- L105 · SKILL only · [TS-101.01](needs-skill.md#ts-101-01) · Consider creating distinct types for un-normalized input data and normalized data for use in your code.
- L106 · Search only · [TS-101.02](partial.md#ts-101-02) · Avoid a combinatorial explosion of options.

</details>

[Optional property semantics](https://www.typescriptlang.org/tsconfig/exactOptionalPropertyTypes.html)

<a id="ts-101-02"></a>

## TS-101.02 · Clusters of optional properties

**Subrule of** [TS-101](partial.md#ts-101) Limit the Use of Optional Properties · Medium confidence

**Useful check** · Find declarations with several optional fields and review which combinations the domain supports.

**Matcher design** · Anchor an interface body's property signature with a written question token and use nthChild with ofRule to select the third optional sibling. Use three as an adjustable inventory cutoff.

**Limits** · The check sees written optional markers only. Independent options, inherited members and mapped types need manual review.

- **Rule types** · Composite primary · Atomic, Relational, Utility supporting
- **Utilities** · [`optional-property`](utilities.md#optional-property)
- **Lint** · No · Search only
- **Edits** · Manual review · `rewrite` no · `transform` no · `transform.rewrite` no · `fix` no

**Review** · An auth object allows optional token, user and password even though token auth and password auth are mutually exclusive.

**Preferred** · A tagged auth union requires token in one branch and user and password in the other.

**Edge case** · A search query can have several independently optional filters without invalid combinations.

[Optional property semantics](https://www.typescriptlang.org/tsconfig/exactOptionalPropertyTypes.html) · [Rule objects](https://ast-grep.github.io/reference/rule.html)

<a id="ts-107"></a>

## TS-107 · Avoid Repeated Parameters of the Same Type

**Partial AST-Grep → Partial AST-Grep** · Medium confidence · Sol A (Needs SKILL) · Sol B (Needs SKILL)

**Assessed separately**

- [TS-107.01](strong.md#ts-107-01) Adjacent parameters with identical annotations · Strong AST-Grep

**Decision** · Identical written annotations on adjacent parameters offer a precise review cue for transposed arguments. Alias equivalence needs the type checker, and fixed or symmetric signatures can justify the repetition.

**Useful check** · Review positional APIs for arguments callers can accidentally swap. Use named options or domain types when the distinction matters.

**Matcher design** · Compare consecutive written parameter annotations while skipping punctuation and stopping at the next parameter. Read representative calls and identify which same-shaped inputs have distinct roles. If redesigning the signature, migrate callers and verify argument meaning.

**Limits** · Repeated types can be intentional when a pair is symmetric or follows a familiar coordinate convention. A signature edit can change a public contract.

- **Rule types** · Relational primary · Atomic, Composite supporting · Utility N/A
- **Lint** · No · Search only
- **Edits** · Manual review · `rewrite` no · `transform` no · `transform.rewrite` no · `fix` no

**Review** · ` transfer(fromId: string, toId: string) `

**Preferred** · ` transfer({ fromId, toId }: TransferOptions) `

**Edge case** · distance(a: Point, b: Point) is symmetric.

<details>
<summary>Supporting guidance and routing (2)</summary>

- L109 · Warning · [TS-107.01](strong.md#ts-107-01) · Avoid writing functions that take consecutive parameters with the same TypeScript type.
- L110 · SKILL only · Refactor functions that take many parameters to take fewer parameters with distinct types, or a single object parameter.

</details>

[Functions and generics](https://www.typescriptlang.org/docs/handbook/2/functions.html)

<a id="ts-123"></a>

## TS-123 · Name Types Using the Language of Your Problem Domain

**Needs SKILL → Partial AST-Grep** · Medium confidence · Sol A (Needs SKILL) · Sol B (Needs SKILL)

**Assessed separately**

- [TS-123.01](partial.md#ts-123-01) Vague standalone declaration names · Partial AST-Grep

**Decision** · Exact standalone names such as Info and Entity can prompt a review under an adopted naming convention. Domain terminology and consistent use across APIs still require a glossary and call-site review.

**Useful check** · Use the same domain term for the same concept. Choose a different name when the distinction matters to callers.

**Matcher design** · Flag standalone names such as Info and Entity where the team has agreed that they are ambiguous. Compare type names with the domain glossary and adjacent APIs. Ask authors to describe what a value represents, then verify that the name retains distinctions such as draft versus persisted.

**Limits** · The domain meaning of a name and synonymy across services require context.

- **Rule types** · Composite primary · Atomic supporting · Relational, Utility N/A
- **Lint** · No · Search only
- **Edits** · Manual review · `rewrite` no · `transform` no · `transform.rewrite` no · `fix` no

**Review** · The same persisted record is called Customer in storage and Client in application code.

**Preferred** · Use Customer for the shared concept and CustomerDraft for the pre-persistence state.

**Edge case** · Client may correctly mean the API transport while Customer names the business entity.

<details>
<summary>Supporting guidance and routing (3)</summary>

- L125 · SKILL only · Reuse names from the domain of your problem where possible to increase the readability and level of abstraction of your code. Make sure you use domain terms accurately.
- L126 · SKILL only · Avoid using different names for the same thing: make distinctions in names meaningful.
- L127 · Hint · [TS-123.01](partial.md#ts-123-01) · Avoid vague names like “Info” or “Entity.” Name types for what they are, rather than for their shape.

</details>

[ast-grep rule cheat sheet](https://ast-grep.github.io/cheatsheet/rule)

<a id="ts-123-01"></a>

## TS-123.01 · Vague standalone declaration names

**Subrule of** [TS-123](partial.md#ts-123) Name Types Using the Language of Your Problem Domain · Medium confidence

**Useful check** · If adopted, use a short list of vague standalone names to prompt a more specific domain name.

**Matcher design** · Use any over contextual type_alias_declaration and interface_declaration patterns capturing the declared name. Constrain the captured identifier with an anchored regex for Info or Entity.

**Limits** · A name match provides a review cue. These can be established domain terms, and suffix matching would also catch useful names such as InvoiceInfo. Renaming requires symbol resolution.

- **Rule types** · Composite primary · Atomic supporting · Relational, Utility N/A
- **Lint** · Hint · `ts-refinement-123-01` · TypeScript · Handwritten application source
- **Diagnostic** · Give this declaration a domain-specific name if the current term leaves its role unclear.
- **Edits** · Diagnostic only · `rewrite` no · `transform` no · `transform.rewrite` no · `fix` no

**Review** · ` type Info = { invoiceId: string, dueAt: Date } `

**Preferred** · ` type InvoiceReminder = { invoiceId: string, dueAt: Date } `

**Edge case** · Entity can be a defined term in a game or an entity-component system.

[Rule objects](https://ast-grep.github.io/reference/rule.html)

<a id="ts-133"></a>

## TS-133 · Use the Narrowest Possible Scope for any Types

**Partial AST-Grep → Partial AST-Grep** · Medium confidence · Sol A (Needs SKILL) · Sol B (Needs SKILL)

**Assessed separately**

- [TS-133.01](strong.md#ts-133-01) Explicit bare any returns · Strong AST-Grep
- [TS-133.02](poor.md#ts-133-02) Inferred any returns · Poor AST-Grep
- [TS-133.03](partial.md#ts-133-03) Whole-object cast for a property read · Partial AST-Grep

**Decision** · Bare any return annotations give a direct check, and immediate cast receivers give a narrower review target. The compiler is needed for inferred and aliased any, and a cast can move to a property only when the original receiver type permits that access.

**Useful check** · Keep any confined to the operation that needs unchecked typing.

**Matcher design** · Identify explicit any returns and assertions applied to an entire receiver before a property read. Trace the unknown value from ingress to its consumers. Keep unrelated properties and outputs typed, and check whether narrowing or a boolean predicate can establish the missing facts.

**Limits** · Scope depends on inference, aliases, method calls and propagation through containers.

- **Rule types** · Composite primary · Atomic, Relational supporting · Utility N/A
- **Lint** · No · Search only
- **Edits** · Manual review · `rewrite` no · `transform` no · `transform.rewrite` no · `fix` no

**Review** · Read unrelated properties through an any-typed configuration object.

**Preferred** · Keep the configuration typed and isolate an unchecked plugin field at its boundary.

**Edge case** · A local any can escape through a returned object without an explicit any annotation.

<details>
<summary>Supporting guidance and routing (3)</summary>

- L135 · SKILL only · Make your uses of any as narrowly scoped as possible to avoid undesired loss of type safety elsewhere in your code.
- L136 · Error · [TS-133.01](strong.md#ts-133-01) · Never return an any type from a function. This will silently lead to the loss of type safety for code that calls the function.
- L137 · Warning · [TS-133.03](partial.md#ts-133-03) · Use as any on individual properties of a larger object instead of the whole object.

</details>

[Typed linting](https://typescript-eslint.io/getting-started/typed-linting/)

<a id="ts-133-03"></a>

## TS-133.03 · Whole-object cast for a property read

**Subrule of** [TS-133](partial.md#ts-133) Use the Narrowest Possible Scope for any Types · Medium confidence

**Useful check** · Flag an explicit any cast of the receiver of a value read and suggest narrowing the cast when the property is already available on the receiver type.

**Matcher design** · Match dot or bracket reads whose immediate receiver is cast to bare any. Use `untyped-receiver-access` with supported grouping and assertion forms. Exclude writes and method calls.

**Limits** · The member may be missing from the static receiver type. Whole-object values that flow through a local alias are missed.

- **Rule types** · Relational primary · Atomic, Composite, Utility supporting
- **Utilities** · [`untyped-receiver-access`](utilities.md#untyped-receiver-access)
- **Lint** · Warning · `ts-refinement-133-03` · TypeScript · Handwritten application source
- **Diagnostic** · Narrow the receiver or confine this unchecked cast to the property value.
- **Edits** · Diagnostic only · `rewrite` no · `transform` no · `transform.rewrite` no · `fix` no

**Review** · ` const key = (settings as any).tag `

**Preferred** · ` const key = settings.tag as any `

**Edge case** · If settings: unknown, narrow the object or use a validated projection before reading tag.

[Typed linting](https://typescript-eslint.io/getting-started/typed-linting/) · [Relational traversal](https://ast-grep.github.io/guide/rule-config/relational-rule)

<a id="ts-138"></a>

## TS-138 · Prefer More Precise Variants of any to Plain any

**Partial AST-Grep → Partial AST-Grep** · Medium confidence · Sol A (Needs SKILL) · Sol B (Needs SKILL)

**Assessed separately**

- [TS-138.01](partial.md#ts-138-01) Bare any in a parameter annotation · Partial AST-Grep

**Decision** · Bare any in a named parameter offers a focused prompt to examine the expected outer shape. The same syntax may require different replacements for arrays, dictionaries and callable values.

**Useful check** · Keep the structural facts you already know when some values must remain any.

**Matcher design** · Check direct any parameter annotations where the input has a known shape. Check whether the value is known to be an array, a keyed object, or a callable. Add that outer shape and use unknown for opaque contents when callers can narrow them.

**Limits** · The use of array methods or property access does not establish what external data can contain. The collection or callable shape should come from its contract or validation.

- **Rule types** · Relational primary · Atomic supporting · Composite, Utility N/A
- **Lint** · No · Search only
- **Edits** · Manual review · `rewrite` no · `transform` no · `transform.rewrite` no · `fix` no

**Review** · ` function forwardBatch(items: any) { return transport.forward(items) } `

**Preferred** · ` function forwardBatch(items: any[]) { return transport.forward(items) } `

**Edge case** · If transport can accept opaque contents, use unknown[]. Validate the array shape at the input boundary.

<details>
<summary>Supporting guidance and routing (2)</summary>

- L140 · Hint · [TS-138.01](partial.md#ts-138-01) · When you use any, think about whether any JavaScript value is truly permissible.
- L141 · Hint · [TS-138.01](partial.md#ts-138-01) · Prefer more precise forms of any such as any[] or {[id: string]: any} or () =&gt; any if they more accurately model your data.

</details>

[Typed linting](https://typescript-eslint.io/getting-started/typed-linting/)

<a id="ts-138-01"></a>

## TS-138.01 · Bare any in a parameter annotation

**Subrule of** [TS-138](partial.md#ts-138) Prefer More Precise Variants of any to Plain any · Medium confidence

**Useful check** · Use a narrowly scoped review of bare any on named function parameters where the consumer expects a structured value.

**Matcher design** · In enrolled API files or functions expecting structured input, select predefined_type with exact text any. Require it to be the direct annotation type on a named required or optional parameter. Skip rest parameters. The illustrated readonly array contract assumes callers pass arrays.

**Limits** · The direct annotation is visible. An array, dictionary or callback contract has to come from real inputs. Check whether narrowing unknown serves the callers.

- **Rule types** · Relational primary · Atomic supporting · Composite, Utility N/A
- **Lint** · Hint · `ts-refinement-138-01` · TypeScript · Handwritten application source
- **Diagnostic** · Describe the known input shape or narrow an unknown value before use.
- **Edits** · Diagnostic only · `rewrite` no · `transform` no · `transform.rewrite` no · `fix` no

**Review** · ` function count(items: any) { return items.length } `

**Preferred** · ` function count(items: readonly unknown[]) { return items.length } `

**Edge case** · An array-like value might only promise a length. Requiring every array operation would overstate its API.

[Typed linting](https://typescript-eslint.io/getting-started/typed-linting/) · [Relational traversal](https://ast-grep.github.io/guide/rule-config/relational-rule)

<a id="ts-142"></a>

## TS-142 · Hide Unsafe Type Assertions in Well-Typed Functions

**Partial AST-Grep → Partial AST-Grep** · Medium confidence · Sol A (Needs SKILL) · Sol B (Needs SKILL)

**Assessed separately**

- [TS-142.01](partial.md#ts-142-01) Unchecked double assertion in an exported initializer · Partial AST-Grep
- [TS-142.02](needs-skill.md#ts-142-02) Assertion rationale and behavioral tests · Needs SKILL

**Decision** · A direct double assertion in an exported initializer gives reviewers a concrete case to route through a typed boundary. Validation, the assertion rationale, and tests establish whether the helper’s advertised result is sound.

**Useful check** · When a cast is justified, confine it to a function whose public signature accurately describes checked inputs and outputs.

**Matcher design** · Inspect double assertions in exported initializers that bypass a checked adapter. Identify which runtime fact makes the assertion valid and where it is established. Review the function's callers and inferred types to ensure the assertion does not weaken the contract.

**Limits** · An annotation gives callers an apparent guarantee. Only the implementation and the preceding validation can justify that guarantee.

- **Rule types** · Composite primary · Atomic, Relational supporting · Utility N/A
- **Lint** · No · Search only
- **Edits** · Manual review · `rewrite` no · `transform` no · `transform.rewrite` no · `fix` no

**Review** · ` function readTenant(raw: any): any { return raw.tenant } `

**Preferred**

````
function readTenant(raw: unknown): Tenant {
  if (!legacyTenantValidator(raw)) throw new Error('Invalid tenant')
  return raw as Tenant
}
````

**Edge case** · The legacy validator needs to check every invariant required by Tenant. A boolean return type alone supplies no proof.

<details>
<summary>Supporting guidance and routing (3)</summary>

- L144 · SKILL only · Sometimes unsafe type assertions and any types are necessary or expedient. When you need to use one, hide it inside a function with a correct signature.
- L145 · SKILL only · Don’t compromise a function’s type signature to fix type errors in the implementation.
- L146 · SKILL only · [TS-142.02](needs-skill.md#ts-142-02) · Make sure you explain why your type assertions are valid, and unit test your code thoroughly.

</details>

[Typed linting](https://typescript-eslint.io/getting-started/typed-linting/)

<a id="ts-142-01"></a>

## TS-142.01 · Unchecked double assertion in an exported initializer

**Subrule of** [TS-142](partial.md#ts-142) Hide Unsafe Type Assertions in Well-Typed Functions · Medium confidence

**Useful check** · Surface direct unknown or any bridges in exported value initializers for review of the boundary.

**Matcher design** · Anchor the outer as_expression or angle assertion as the initializer of an exported variable declarator. Match a direct inner assertion to unknown or any, accounting for parentheses in the same predicate. Do not descend into wrapper bodies.

**Limits** · This is a proxy for an unchecked exported value. It misses indirect flows and single assertions, and cannot prove the underlying invariant.

- **Rule types** · Composite primary · Atomic, Relational supporting · Utility N/A
- **Lint** · Warning · `ts-refinement-142-01` · TypeScript · Handwritten application source
- **Diagnostic** · Move this assertion into a checked boundary helper and document the invariant it relies on.
- **Edits** · Diagnostic only · `rewrite` no · `transform` no · `transform.rewrite` no · `fix` no

**Review** · ` export const event = payload as unknown as Event `

**Preferred** · ` export const event = decodeEvent(payload) `

**Edge case** · A precise declaration is sometimes backed by a separately validated payload. The syntax still warrants checking that evidence.

[Typed linting](https://typescript-eslint.io/getting-started/typed-linting/) · [Rule objects](https://ast-grep.github.io/reference/rule.html)

<a id="ts-147"></a>

## TS-147 · Use unknown Instead of any for Values with an Unknown Type

**Partial AST-Grep → Partial AST-Grep** · Medium confidence · Sol A (Needs SKILL) · Sol B (Needs SKILL)

**Assessed separately**

- [TS-147.01](strong.md#ts-147-01) Explicit any catch binding · Strong AST-Grep
- [TS-147.02](partial.md#ts-147-02) Explicit any on a JSON body boundary · Partial AST-Grep
- [TS-147.03](poor.md#ts-147-03) Return-only generic parameters · Poor AST-Grep
- [TS-147.04](needs-skill.md#ts-147-04) Meaning of unknown, object and the empty object type · Needs SKILL

**Decision** · Catch bindings and unvalidated request JSON give two concrete places to narrow an explicit any to unknown. The catch edit is safe for a sole rethrow, and a JSON annotation edit requires confirming the request API and checking its consumers.

**Useful check** · Give an unverified value the type unknown so callers have to narrow or validate it before using its members.

**Matcher design** · Inspect directly annotated any bindings at selected inputs and catch clauses. Mark ingress values unknown and narrow with typeof, discriminants or a schema decoder. Use an assertion only where another step has already established its invariant.

**Limits** · The decision depends on what data and contract the implementation already has. A blanket token replacement risks breaking deliberate unchecked interoperability.

- **Rule types** · Relational primary · Atomic supporting · Composite, Utility N/A
- **Lint** · No · Search only
- **Edits** · Manual review · `rewrite` no · `transform` no · `transform.rewrite` no · `fix` no

**Review** · ` const payload: any = JSON.parse(body) `

**Preferred** · ` const payload: unknown = JSON.parse(body) `

**Edge case** · A schema decoder can return the exact verified type after successful validation.

<details>
<summary>Supporting guidance and routing (4)</summary>

- L149 · Hint · [TS-147.02](partial.md#ts-147-02) · The unknown type is a type-safe alternative to any. Use it when you know you have a value but do not know or do not care what its type is.
- L150 · Hint · [TS-147.02](partial.md#ts-147-02) · Use unknown to force your users to use a type assertion or other form of narrowing.
- L151 · External check · [TS-147.03](poor.md#ts-147-03) · Avoid return-only type parameters, which can create a false sense of security.
- L152 · SKILL only · [TS-147.04](needs-skill.md#ts-147-04) · Understand the difference between {}, object, and unknown.

</details>

[Typed linting](https://typescript-eslint.io/getting-started/typed-linting/) · [Narrowing](https://www.typescriptlang.org/docs/handbook/2/narrowing.html)

<a id="ts-147-02"></a>

## TS-147.02 · Explicit any on a JSON body boundary

**Subrule of** [TS-147](partial.md#ts-147) Use unknown Instead of any for Values with an Unknown Type · Medium confidence

**Useful check** · If adopted, flag local const bindings that annotate the awaited result of request.json() as any and reserve unknown for unvalidated payloads.

**Matcher design** · Use const $BODY: any = await $REQUEST.json() inside configured request adapter files. A scoped CLI rewrite or YAML fix can retain the receiver and initializer and replace the annotation.

**Limits** · Confirm the receiver is the request API and payload is unvalidated. Apply an annotation-only edit when consumers already narrow independently, and type-check them afterward. The pattern misses inferred any and wrappers.

- **Rule types** · Atomic primary · Relational, Composite, Utility N/A
- **Lint** · Hint · `ts-refinement-147-02` · TypeScript · Handwritten application source
- **Diagnostic** · Use unknown for an unvalidated request body and narrow it before use.
- **Edits** · Review-required suggestion · `rewrite` conditional · `transform` no · `transform.rewrite` no · `fix` conditional

**Edit conditions** · Retain the value-producing expression and change only the binding annotation. The body and its consumers must already accept unknown.

**Review**

````
const body: any = await request.json()
const command = parseCommand(body)
````

**Preferred**

````
const body: unknown = await request.json()
const command = parseCommand(body)
````

**Edge case** · A same-named json() method with a trustworthy typed result should generally retain its actual result type.

[Typed linting](https://typescript-eslint.io/getting-started/typed-linting/) · [Narrowing](https://www.typescriptlang.org/docs/handbook/2/narrowing.html) · [Rule objects](https://ast-grep.github.io/reference/rule.html) · [Fix ranges and templates](https://ast-grep.github.io/reference/yaml/fix.html)

<a id="ts-153"></a>

## TS-153 · Prefer Type-Safe Approaches to Monkey Patching

**Partial AST-Grep → Partial AST-Grep** · Medium confidence · Sol A (Needs SKILL) · Sol B (Needs SKILL)

**Assessed separately**

- [TS-153.01](partial.md#ts-153-01) Built-in property write through any · Partial AST-Grep
- [TS-153.02](partial.md#ts-153-02) Direct global data storage · Partial AST-Grep
- [TS-153.03](poor.md#ts-153-03) Augmentation scope and absent values · Poor AST-Grep

**Decision** · Direct global writes expose possible cross-request state, and writes through an any cast highlight untyped platform extensions. Compiler scope and runtime initialization checks establish whether augmented fields can be absent.

**Useful check** · Prefer explicit dependencies or request-scoped data. If platform state must be extended, type the extension with a scoped interface or augmentation.

**Matcher design** · Look for assignments to global objects and writes through an asserted built-in receiver. Review where state is written, who reads it, and whether its lifetime matches a request, isolate or host object. Choose local typed assertions for local ownership and augmentations where a shared declaration is justified.

**Limits** · Syntax cannot establish host ownership, initialization order or whether globals are shared across unrelated requests.

- **Rule types** · Composite primary · Atomic, Relational supporting · Utility N/A
- **Lint** · No · Search only
- **Edits** · Manual review · `rewrite` no · `transform` no · `transform.rewrite` no · `fix` no

**Review** · Store the active request's correlation ID on globalThis.

**Preferred** · Create a per-request context and pass it to the handlers that need the ID.

**Edge case** · A host-driven optional hook used by several consumers may justify a typed extension.

<details>
<summary>Supporting guidance and routing (3)</summary>

- L155 · Search only · [TS-153.02](partial.md#ts-153-02) · Prefer structured code to storing data in globals or on the DOM.
- L156 · SKILL only · If you must store data on built-in types, use one of the type-safe approaches (augmentation or asserting a custom interface).
- L157 · External check · [TS-153.03](poor.md#ts-153-03) · Understand the scoping issues of augmentations. Include undefined if that’s a possibility at runtime.

</details>

[Declaration merging](https://www.typescriptlang.org/docs/handbook/declaration-merging.html)

<a id="ts-153-01"></a>

## TS-153.01 · Built-in property write through any

**Subrule of** [TS-153](partial.md#ts-153) Prefer Type-Safe Approaches to Monkey Patching · Medium confidence

**Useful check** · Flag assignment to a statically named property of a built-in root through an explicit cast to any.

**Matcher design** · Reuse `untyped-receiver-access` to identify the cast and property access, then combine a globalThis, self or window receiver with the direct assignment target relationship. Include supported cast spellings in the utility.

**Limits** · These are syntactic names and can be shadowed. This misses aliases, Object.assign and unmodeled platform objects. A type declaration cannot verify that the extension is appropriate.

- **Rule types** · Composite primary · Atomic, Relational, Utility supporting
- **Utilities** · [`untyped-receiver-access`](utilities.md#untyped-receiver-access)
- **Lint** · Warning · `ts-refinement-153-01` · TypeScript · Handwritten application source
- **Diagnostic** · Pass this state explicitly or give the required platform extension a checked type.
- **Edits** · Diagnostic only · `rewrite` no · `transform` no · `transform.rewrite` no · `fix` no

**Review** · ` (globalThis as any).debugHook = hook `

**Preferred** · ` const host = globalThis as typeof globalThis & { debugHook?: DebugHook }; host.debugHook = hook `

**Edge case** · A test fixture can use a local value called window. The matcher alone cannot identify it.

[Declaration merging](https://www.typescriptlang.org/docs/handbook/declaration-merging.html) · [Rule objects](https://ast-grep.github.io/reference/rule.html)

<a id="ts-153-02"></a>

## TS-153.02 · Direct global data storage

**Subrule of** [TS-153](partial.md#ts-153) Prefer Type-Safe Approaches to Monkey Patching · Medium confidence

**Useful check** · Inventory direct writes to globalThis where request-specific state should travel in local values.

**Matcher design** · Anchor an assignment_expression and match its left field against any of globalThis.$KEY or globalThis[$KEY]. Restrict the search to handwritten application files and review the source and lifetime of the stored value.

**Limits** · An isolate-wide cache initialized intentionally may be legitimate. Review payload lifetime and concurrency before moving a value. Aliased receivers and indirect setters escape a spelling-based search.

- **Rule types** · Relational primary · Atomic, Composite supporting · Utility N/A
- **Lint** · No · Search only
- **Edits** · Manual review · `rewrite` no · `transform` no · `transform.rewrite` no · `fix` no

**Review** · ` globalThis.currentRequestId = request.headers.get('x-request-id') `

**Preferred**

````
const requestId = request.headers.get('x-request-id')
await processRequest(request, { requestId })
````

**Edge case** · A module-level read-only lookup table can intentionally serve every request in the isolate.

[Declaration merging](https://www.typescriptlang.org/docs/handbook/declaration-merging.html) · [Relational traversal](https://ast-grep.github.io/guide/rule-config/relational-rule)

<a id="ts-158"></a>

## TS-158 · Avoid Soundness Traps

**Partial AST-Grep → Partial AST-Grep** · Medium confidence · Sol A (Needs SKILL) · Sol B (Poor AST-Grep)

**Assessed separately**

- [TS-158.01](strong.md#ts-158-01) Explicit any type · Strong AST-Grep
- [TS-158.02](partial.md#ts-158-02) Double assertions · Partial AST-Grep
- [TS-158.03](partial.md#ts-158-03) Direct parameter property mutation · Partial AST-Grep
- [TS-158.04](poor.md#ts-158-04) Unchecked indexed reads · Poor AST-Grep
- [TS-158.05](poor.md#ts-158-05) Override compatibility · Poor AST-Grep
- [TS-158.06](poor.md#ts-158-06) Optional property semantics · Poor AST-Grep

**Decision** · Explicit any, double assertions, and direct parameter writes give actionable review targets for common soundness traps. Indexed reads, overrides, optional properties, and inaccurate declarations still need compiler checks or runtime evidence.

**Useful check** · Check that runtime values agree with their types at trust boundaries and after narrowing.

**Matcher design** · Inspect explicit escape hatches and direct assignments through named parameters. Use type-aware unsafe-flow checks and validate untrusted Worker payloads at runtime. Enable noUncheckedIndexedAccess selectively and test missing keys. Exercise third-party declarations against representative runtime inputs.

**Limits** · Valid TypeScript can still encode a false predicate, bad ambient declaration, out-of-range lookup, or unchecked assertion. A syntax match cannot show a runtime mismatch.

- **Rule types** · Atomic primary · Relational, Composite supporting · Utility N/A
- **Lint** · No · Search only
- **Edits** · Manual review · `rewrite` no · `transform` no · `transform.rewrite` no · `fix` no

**Review** · ` const region = regions[id]; return region.toUpperCase() `

**Preferred** · ` const region = regions[id]; return region?.toUpperCase() ?? 'unknown' `

**Edge case** · A Workers binding declared in Env may still differ from the active deployment configuration.

<details>
<summary>Supporting guidance and routing (5)</summary>

- L160 · External check · “Unsoundness” is when a symbol’s value at runtime diverges from its static type. It can lead to crashes and other bad behavior without type errors.
- L161 · Warning, External check · [TS-158.01](strong.md#ts-158-01) · [TS-158.02](partial.md#ts-158-02) · [TS-158.04](poor.md#ts-158-04) · Be aware of some of the common ways that unsoundness can arise: any types, type assertions (as, is), object and array lookups, and inaccurate type definitions.
- L162 · Warning · [TS-158.03](partial.md#ts-158-03) · Avoid mutating function parameters as this can lead to unsoundness. Mark them as read-only if you don’t intend to mutate them.
- L163 · External check · [TS-158.05](poor.md#ts-158-05) · Make sure child classes match their parent’s method declarations.
- L164 · External check · [TS-158.06](poor.md#ts-158-06) · Be aware of how optional properties can lead to unsound types.

</details>

[Typed linting](https://typescript-eslint.io/getting-started/typed-linting/) · [TypeScript compiler options](https://www.typescriptlang.org/docs/handbook/compiler-options.html) · [Optional property semantics](https://www.typescriptlang.org/tsconfig/exactOptionalPropertyTypes.html)

<a id="ts-158-02"></a>

## TS-158.02 · Double assertions

**Subrule of** [TS-158](partial.md#ts-158) Avoid Soundness Traps · Medium confidence

**Useful check** · Flag explicit bridges through unknown or any for review in application code.

**Matcher design** · Match contextual assertion expressions with an inner assertion to unknown or any. Combine as and angle-bracket variants in any, with angle brackets available only in TS. Keep the outer assertion as the reported node.

**Limits** · A double assertion can be deliberate in an adapter. Single assertions and user-defined predicates can also lie, so the check covers one recognizable escape hatch.

- **Rule types** · Composite primary · Atomic supporting · Relational, Utility N/A
- **Lint** · Warning · `ts-refinement-158-02` · TypeScript · Handwritten application source
- **Diagnostic** · Validate this value before treating it as the asserted type, or document the verified adapter contract.
- **Edits** · Diagnostic only · `rewrite` no · `transform` no · `transform.rewrite` no · `fix` no

**Review** · ` const event = payload as unknown as QueueEvent `

**Preferred** · ` const event = parseQueueEvent(payload) `

**Edge case** · An adapter may compensate for an incorrect external declaration after probing the runtime value.

[Typed linting](https://typescript-eslint.io/getting-started/typed-linting/) · [TypeScript compiler options](https://www.typescriptlang.org/docs/handbook/compiler-options.html) · [Optional property semantics](https://www.typescriptlang.org/tsconfig/exactOptionalPropertyTypes.html) · [Rule objects](https://ast-grep.github.io/reference/rule.html)

<a id="ts-158-03"></a>

## TS-158.03 · Direct parameter property mutation

**Subrule of** [TS-158](partial.md#ts-158) Avoid Soundness Traps · Medium confidence

**Useful check** · Review property writes on parameters and use readonly input types for functions that only consume them.

**Matcher design** · Capture a simple parameter name on a named function declaration. Relate it to a write target rooted at the same identifier in that declaration's body. Cover assignment, update, and delete spellings with any. Bound traversal at nested function scopes.

**Limits** · Spelling equality cannot prove binding identity. Aliases, destructuring, mutations through calls and intentional in-place APIs require separate assessment. Readonly views are shallow unless modeled otherwise.

- **Rule types** · Relational primary · Atomic, Composite supporting · Utility N/A
- **Lint** · Warning · `ts-refinement-158-03` · TypeScript · Handwritten application source
- **Diagnostic** · Review this mutation of an input and make ownership explicit. Return a changed value if the caller should retain its input.
- **Edits** · Diagnostic only · `rewrite` no · `transform` no · `transform.rewrite` no · `fix` no

**Review** · ` function next(job: Job) { job.attempts++ } `

**Preferred** · ` function next(job: Readonly<Job>) { return { ...job, attempts: job.attempts + 1 } } `

**Edge case** · A mutable alias can write the same field with no write syntax on the original parameter.

[Typed linting](https://typescript-eslint.io/getting-started/typed-linting/) · [TypeScript compiler options](https://www.typescriptlang.org/docs/handbook/compiler-options.html) · [Optional property semantics](https://www.typescriptlang.org/tsconfig/exactOptionalPropertyTypes.html) · [Relational traversal](https://ast-grep.github.io/guide/rule-config/relational-rule)

<a id="ts-170-01"></a>

## TS-170.01 · Type parameter names and documentation

**Subrule of** [TS-170](needs-skill.md#ts-170) Think of Generics as Functions Between Types · Medium confidence

**Useful check** · Choose names that communicate distinct roles, and document constraints or relationships worth explaining. If the API adopts @typeParam tags, identify generic declarations with missing tags.

**Matcher design** · Anchor the export statement with a direct generic declaration. Exclude exports whose immediately preceding JSDoc sibling has an @typeParam tag. Match the tag at a JSDoc line start, including the opening line.

**Limits** · Tag presence gives no information about name quality, description quality or whether every parameter has a matching tag. Re-exported APIs need separate review.

- **Rule types** · Relational primary · Atomic, Composite supporting · Utility N/A
- **Lint** · Info · `ts-refinement-170-01` · TypeScript · Handwritten application source
- **Diagnostic** · Document the role of the type parameters in this exported generic.
- **Edits** · Diagnostic only · `rewrite` no · `transform` no · `transform.rewrite` no · `fix` no

**Review** · ` export type Decoder<T, U> = (input: T) => U `

**Preferred**

````
/** @typeParam Input - Input accepted by the decoder.
 * @typeParam Value - Parsed value returned to the caller.
 */
export type Decoder<Input, Value> = (input: Input) => Value
````

**Edge case** · A one-letter K is familiar and readable in a small keyof relationship.

[Functions and generics](https://www.typescriptlang.org/docs/handbook/2/functions.html) · [Relational traversal](https://ast-grep.github.io/guide/rule-config/relational-rule)

<a id="ts-176"></a>

## TS-176 · Avoid Unnecessary Type Parameters

**Partial AST-Grep → Partial AST-Grep** · Medium confidence · Sol A (Poor AST-Grep) · Sol B (Poor AST-Grep)

**Assessed separately**

- [TS-176.01](partial.md#ts-176-01) Bare return-only generic · Partial AST-Grep

**Decision** · A no-input declaration that exposes its sole type parameter directly as the result is a focused candidate for review. Inference can express real relationships with few written references, so the broader check needs compiler types.

**Useful check** · Keep type parameters that express a caller-visible relationship, including relationships in inferred return types.

**Matcher design** · Find simple generic signatures whose only explicit type parameter appears solely in the return. Use the type-aware @typescript-eslint/no-unnecessary-type-parameters rule as a starting point and compare inferred signatures before simplifying. Use unknown where the body only needs an opaque value.

**Limits** · Counting written references misses inference and can overcount repeated occurrences that establish no useful relationship. Classes can relate input and output across instance members.

- **Rule types** · Composite primary · Atomic supporting · Relational, Utility N/A
- **Lint** · No · Search only
- **Edits** · Manual review · `rewrite` no · `transform` no · `transform.rewrite` no · `fix` no

**Review** · ` function note<T>(value: T) { console.log(value) } `

**Preferred** · ` function note(value: unknown) { console.log(value) } `

**Edge case** · function keep&lt;T&gt;(value: T) { return value } has only one written reference outside the declaration and still preserves T in its inferred return.

<details>
<summary>Supporting guidance and routing (5)</summary>

- L178 · External check · Avoid adding type parameters to functions and classes that don’t need them.
- L179 · External check · Since type parameters relate types, every type parameter must appear two or more times to establish a relationship.
- L180 · External check · Remember that a type parameter may appear in an inferred type.
- L181 · Search only · [TS-176.01](partial.md#ts-176-01) · Avoid “return-only generics.”
- L182 · SKILL only · Unneeded type parameters can often be replaced with the unknown type.

</details>

[Typed linting](https://typescript-eslint.io/getting-started/typed-linting/) · [Functions and generics](https://www.typescriptlang.org/docs/handbook/2/functions.html) · [Redundant generic parameters](https://typescript-eslint.io/rules/no-unnecessary-type-parameters/)

<a id="ts-176-01"></a>

## TS-176.01 · Bare return-only generic

**Subrule of** [TS-176](partial.md#ts-176) Avoid Unnecessary Type Parameters · Medium confidence

**Useful check** · Inventory declarations that let the caller select an arbitrary return type without giving the implementation evidence.

**Matcher design** · Use contextual patterns for function declarations and function signatures with one unbounded non-defaulted type parameter, no value parameters and the same bare type as the return annotation. Group spelling variants in any.

**Limits** · This intentionally narrow scan misses return types wrapped in Promise or linked to contextual callbacks. Throwing helpers and typed test doubles can be deliberate.

- **Rule types** · Composite primary · Atomic supporting · Relational, Utility N/A
- **Lint** · No · Search only
- **Edits** · Manual review · `rewrite` no · `transform` no · `transform.rewrite` no · `fix` no

**Review** · ` declare function getEvent<T>(): T `

**Preferred** · ` declare function getEvent(): unknown `

**Edge case** · declare function fail&lt;T&gt;(): T can accurately describe an implementation that always throws, though never expresses that directly.

[Typed linting](https://typescript-eslint.io/getting-started/typed-linting/) · [Functions and generics](https://www.typescriptlang.org/docs/handbook/2/functions.html) · [Redundant generic parameters](https://typescript-eslint.io/rules/no-unnecessary-type-parameters/) · [Rule objects](https://ast-grep.github.io/reference/rule.html)

<a id="ts-183"></a>

## TS-183 · Prefer Conditional Types to Overload Signatures

**Partial AST-Grep → Partial AST-Grep** · Medium confidence · Sol A (Needs SKILL) · Sol B (Needs SKILL)

**Assessed separately**

- [TS-183.01](partial.md#ts-183-01) Overload sets for union review · Partial AST-Grep
- [TS-183.02](needs-skill.md#ts-183-02) Single public overload with implementation · Needs SKILL

**Decision** · An overload inventory locates candidates, but a matrix of ordinary and union calls determines whether a conditional type preserves the intended API. When using a single public conditional overload, test how each implementation branch satisfies its promised result.

**Useful check** · Use a conditional result for related call shapes when callers plausibly pass their union. Consider separately named functions for independent operations.

**Matcher design** · Look for multiple adjacent signatures of the same name, then inspect correlations between arguments and results. Build a call matrix for both branches and an actual union argument. Compare inferred results, contextual typing and call ergonomics before choosing an API.

**Limits** · Overloads can express differences in arity, callback context and argument correlation that a simple conditional result cannot preserve.

- **Rule types** · Relational primary · Atomic, Composite supporting · Utility N/A
- **Lint** · No · Search only
- **Edits** · Manual review · `rewrite` no · `transform` no · `transform.rewrite` no · `fix` no

**Review** · Two parse overloads accept either string or Uint8Array, leaving parse(chunk) rejected when chunk has their union.

**Preferred** · Use a generic source parameter and a distributive result when both branches genuinely return their corresponding result types.

**Edge case** · Competing shapes whose arguments and callbacks are correlated may be clearer as overloads or separately named functions.

<details>
<summary>Supporting guidance and routing (3)</summary>

- L185 · Search only · [TS-183.01](partial.md#ts-183-01) · Prefer conditional types to overloaded type signatures. By distributing over unions, conditional types allow your declarations to support union types without additional overloads.
- L186 · SKILL only · If the union case is implausible, consider whether your function would be clearer as two or more functions with different names.
- L187 · SKILL only · [TS-183.02](needs-skill.md#ts-183-02) · Consider using the single overload strategy for implementing functions declared with conditional types.

</details>

[Functions and generics](https://www.typescriptlang.org/docs/handbook/2/functions.html) · [Conditional types](https://www.typescriptlang.org/docs/handbook/2/conditional-types.html#distributive-conditional-types)

<a id="ts-183-01"></a>

## TS-183.01 · Overload sets for union review

**Subrule of** [TS-183](partial.md#ts-183) Prefer Conditional Types to Overload Signatures · Medium confidence

**Useful check** · Inventory local overload sets as candidates for reviewing whether callers need union inputs.

**Matcher design** · Anchor a function_signature and use precedes or follows to match another same-name function_signature sibling. Match named signatures in the same parent and account for export wrappers in the candidate scope.

**Limits** · A matched pair says nothing about semantic equivalence. It misses method overloads, merged declarations and signatures separated across files.

- **Rule types** · Relational primary · Atomic, Composite supporting · Utility N/A
- **Lint** · No · Search only
- **Edits** · Manual review · `rewrite` no · `transform` no · `transform.rewrite` no · `fix` no

**Review**

````
function code(x: 'a'): 1;
function code(x: 'b'): 2;
````

**Preferred** · ` declare function code<T extends 'a' | 'b'>(x: T): T extends 'a' ? 1 : 2 `

**Edge case** · A later same-name signature in a different declaration container is outside the sibling scope.

[Functions and generics](https://www.typescriptlang.org/docs/handbook/2/functions.html) · [Conditional types](https://www.typescriptlang.org/docs/handbook/2/conditional-types.html#distributive-conditional-types) · [Relational traversal](https://ast-grep.github.io/guide/rule-config/relational-rule)

<a id="ts-188"></a>

## TS-188 · Know How to Control the Distribution of Unions over Conditional Types

**Partial AST-Grep → Partial AST-Grep** · Medium confidence · Sol A (Needs SKILL) · Sol B (Needs SKILL)

**Assessed separately**

- [TS-188.01](strong.md#ts-188-01) Naked type-parameter checks · Strong AST-Grep

**Decision** · A naked checked parameter in a simple conditional alias is a precise syntactic marker for distribution. Tuple wrapping changes the result for unions and never, so apply it only to aliases already selected for whole-union semantics and verify their changed results.

**Useful check** · Decide whether the check applies to each union member or to the whole union. Exercise boolean and never explicitly when either can reach the alias.

**Matcher design** · Distinguish a naked checked parameter from a tuple-wrapped one in a directly declared conditional type. Use a naked checked type parameter for distribution. To suppress it, wrap both operands in one-element tuples. Check results with the compiler for a single member, a mixed union, boolean and never.

**Limits** · boolean can distribute over true and false. A distributive conditional applied to never has no members to evaluate.

- **Rule types** · Atomic primary · Relational, Composite, Utility N/A
- **Lint** · No · Search only
- **Edits** · Manual review · `rewrite` no · `transform` no · `transform.rewrite` no · `fix` no

**Review** · ` type AllText<T> = T extends string ? true : false `

**Preferred** · ` type AllText<T> = [T] extends [string] ? true : false `

**Edge case** · A filter such as Extract&lt;T, U&gt; depends on distribution to retain matching members.

<details>
<summary>Supporting guidance and routing (3)</summary>

- L190 · SKILL only · Think about whether you want unions to distribute over your conditional types.
- L191 · Search only · [TS-188.01](strong.md#ts-188-01) · Know how to enable or disable distribution by adding conditions or by wrapping conditions in one-tuples.
- L192 · External check · Be aware of the surprising behavior of boolean and never types when they distribute over unions.

</details>

[Type tests](https://vitest.dev/guide/testing-types.html) · [Conditional types](https://www.typescriptlang.org/docs/handbook/2/conditional-types.html#distributive-conditional-types)

<a id="ts-210"></a>

## TS-210 · Prefer Tail-Recursive Generic Types

**Partial AST-Grep → Partial AST-Grep** · Medium confidence · Sol A (Needs SKILL) · Sol B (Needs SKILL)

**Assessed separately**

- [TS-210.01](partial.md#ts-210-01) Wrapped self-calls in conditional branches · Partial AST-Grep

**Decision** · A direct self-call wrapped in a conditional branch result identifies a concrete candidate for an accumulator. Check that the new form preserves outputs and improves behavior on representative long inputs under the supported compiler.

**Useful check** · Convert expensive recursive types to accumulator-based tail recursion where the recursive call can be the complete branch result.

**Matcher design** · Inspect direct self-references wrapped in another operation in a conditional branch. Type-check equal outputs on normal and edge inputs. Exercise representative long inputs with the pinned compiler to see whether instantiation limits or check times improve.

**Limits** · Tail-recursive optimization applies to eligible conditional types and still has compiler limits. Nested or mutually recursive structures may need a different design.

- **Rule types** · Relational primary · Atomic, Composite supporting · Utility N/A
- **Lint** · No · Search only
- **Edits** · Manual review · `rewrite` no · `transform` no · `transform.rewrite` no · `fix` no

**Review** · A character-union utility applies a union after every recursive result and hits the compiler's depth limit on long inputs.

**Preferred** · Carry the union as an accumulator and return it at the base case, then verify equivalent results.

**Edge case** · A recursive discriminated-union definition can be correct and readable without being an expensive recursive conditional computation.

<details>
<summary>Supporting guidance and routing (2)</summary>

- L212 · Search only · [TS-210.01](partial.md#ts-210-01) · Aim to make your recursive generic types tail recursive. They’re more efficient and have greater depth limits.
- L213 · Search only · [TS-210.01](partial.md#ts-210-01) · Recursive type aliases can often be made tail recursive by rewriting them to use an accumulator.

</details>

[Type tests](https://vitest.dev/guide/testing-types.html) · [Conditional types](https://www.typescriptlang.org/docs/handbook/2/conditional-types.html#distributive-conditional-types)

<a id="ts-210-01"></a>

## TS-210.01 · Wrapped self-calls in conditional branches

**Subrule of** [TS-210](partial.md#ts-210) Prefer Tail-Recursive Generic Types · Medium confidence

**Useful check** · Find direct self-calls under a union, intersection or tuple in a conditional alias branch as performance review candidates.

**Matcher design** · Capture the alias name first in type_alias_declaration. Relate the conditional branch wrapper to a same-name generic_type reference in the branch. Limit search to the alias's own conditional and use one matcher for wrapper variants.

**Limits** · Matching names misses mutually recursive and re-exported aliases and can be confused by shadowing. Some candidates are cheap or cannot be converted without changing order or inference.

- **Rule types** · Relational primary · Atomic, Composite supporting · Utility N/A
- **Lint** · No · Search only
- **Edits** · Manual review · `rewrite` no · `transform` no · `transform.rewrite` no · `fix` no

**Review** · `` type Chars<S> = S extends `${infer H}${infer R}` ? H | Chars<R> : never ``

**Preferred**

````
type Chars<S> = CharsAcc<S>
type CharsAcc<S, Acc = never> = S extends `${infer H}${infer R}` ? CharsAcc<R, Acc | H> : Acc
````

**Edge case** · A conditional tail call can still consume substantial compiler resources for wide distributed unions.

[Type tests](https://vitest.dev/guide/testing-types.html) · [Conditional types](https://www.typescriptlang.org/docs/handbook/2/conditional-types.html#distributive-conditional-types) · [Relational traversal](https://ast-grep.github.io/guide/rule-config/relational-rule)

<a id="ts-220"></a>

## TS-220 · Use Never Types to Perform Exhaustiveness Checking

**Partial AST-Grep → Partial AST-Grep** · Medium confidence · Sol A (Poor AST-Grep) · Sol B (Poor AST-Grep)

**Assessed separately**

- [TS-220.01](partial.md#ts-220-01) Exhaustiveness marker in a designated switch · Partial AST-Grep
- [TS-220.02](partial.md#ts-220-02) Throw-only switch default · Partial AST-Grep
- [TS-220.03](partial.md#ts-220-03) Explicit branch return type · Partial AST-Grep
- [TS-220.04](poor.md#ts-220-04) Check combinations with template literal types · Poor AST-Grep

**Decision** · A throw-only default can prompt a never check in designated closed-union dispatch code, and a missing branch return annotation can prompt a separate review. The compiler establishes exhaustiveness and coverage of finite combinations.

**Useful check** · Use an explicit never assignment or never-accepting assertion when a closed union requires a decision for each member.

**Matcher design** · Search designated switches for a missing never check. Type-check a newly introduced variant to establish actual coverage. Type-check the narrowed value at the fallback and compile a fixture that adds an unhandled union member.

**Limits** · The compiler establishes reachability and narrowing. An as never assertion bypasses that proof.

- **Rule types** · Composite primary · Atomic, Relational supporting · Utility N/A
- **Lint** · No · Search only
- **Edits** · Manual review · `rewrite` no · `transform` no · `transform.rewrite` no · `fix` no

**Review** · Handle one Kind variant and use a generic fallback for all others in a closed-union renderer.

**Preferred** · In the final branch write const unhandled: never = kind and then throw.

**Edge case** · An open string union or unvalidated payload needs an explicit unknown-input path.

<details>
<summary>Supporting guidance and routing (3)</summary>

- L222 · Info · [TS-220.01](partial.md#ts-220-01) · Use an assignment to the never type to ensure that all possible values of a type are handled (an “exhaustiveness check”).
- L223 · Hint · [TS-220.03](partial.md#ts-220-03) · Add a return type annotation to functions that return from multiple branches. You may still want an explicit exhaustiveness check, however.
- L224 · External check · [TS-220.04](poor.md#ts-220-04) · Consider using template literal types to ensure that every combination of two or more types is handled.

</details>

[Narrowing](https://www.typescriptlang.org/docs/handbook/2/narrowing.html) · [Exhaustive switches](https://typescript-eslint.io/rules/switch-exhaustiveness-check/)

<a id="ts-220-01"></a>

## TS-220.01 · Exhaustiveness marker in a designated switch

**Subrule of** [TS-220](partial.md#ts-220) Use Never Types to Perform Exhaustiveness Checking · Medium confidence

**Useful check** · For switches over a designated discriminant, surface missing exhaustiveness markers for review.

**Matcher design** · Select switch_statement by its parenthesized value field for the chosen discriminant. Inspect the direct default body or next sibling statement in the same block for a never assignment, satisfies never expression or configured helper on the matching subject. For job.kind, check the narrowed job. Stop at nested switches and functions.

**Limits** · The spelling cannot establish that the checked expression is the narrowed discriminator or that a helper accepts only never. Check that a new union member produces a compiler error.

- **Rule types** · Composite primary · Atomic, Relational supporting · Utility N/A
- **Lint** · Info · `ts-refinement-220-01` · TypeScript · Handwritten application source
- **Diagnostic** · Check whether this switch should reject unhandled variants at compile time.
- **Edits** · Diagnostic only · `rewrite` no · `transform` no · `transform.rewrite` no · `fix` no

**Review** · switch (job.kind) { case "run": return run(job) }

**Preferred**

````
switch (job.kind) { case "run": return run(job)
default: return assertNever(job) }
````

**Edge case** · The example assumes run is the only current variant. An exhaustive switch with a typed return and no fallthrough can be correct without a marker.

[Narrowing](https://www.typescriptlang.org/docs/handbook/2/narrowing.html) · [Exhaustive switches](https://typescript-eslint.io/rules/switch-exhaustiveness-check/) · [Rule objects](https://ast-grep.github.io/reference/rule.html)

<a id="ts-220-02"></a>

## TS-220.02 · Throw-only switch default

**Subrule of** [TS-220](partial.md#ts-220) Use Never Types to Perform Exhaustiveness Checking · Medium confidence

**Useful check** · Review a throw-only default in switches that dispatch a known closed union.

**Matcher design** · Find switch_default with a sole direct throw_statement child inside a switch_statement on a property access in designated dispatch code.

**Limits** · A default that throws may already pass its argument through a never-typed helper. Open sets and unvalidated inputs often need a runtime fallback. Keep this a search in designated closed-union dispatch code.

- **Rule types** · Relational primary · Atomic supporting · Composite, Utility N/A
- **Lint** · No · Search only
- **Edits** · Manual review · `rewrite` no · `transform` no · `transform.rewrite` no · `fix` no

**Review** · ` default: throw new Error('unknown job') `

**Preferred** · ` default: { const missing: never = job; throw new Error(String(missing)) } `

**Edge case** · default: throw unexpected(job) may already enforce never through the helper's parameter type.

[Narrowing](https://www.typescriptlang.org/docs/handbook/2/narrowing.html) · [Exhaustive switches](https://typescript-eslint.io/rules/switch-exhaustiveness-check/) · [Relational traversal](https://ast-grep.github.io/guide/rule-config/relational-rule)

<a id="ts-220-03"></a>

## TS-220.03 · Explicit branch return type

**Subrule of** [TS-220](partial.md#ts-220) Use Never Types to Perform Exhaustiveness Checking · Medium confidence

**Useful check** · When branch return annotations are a team convention, review simple exported declarations with two value-return paths and no annotation.

**Matcher design** · Match an exported function_declaration whose body has the direct shape if ($COND) { return $A } return $B and negate its immediate return_type field.

**Limits** · This shape misses other branching forms and cannot infer the intended return type. An annotation alone may permit an exhaustive-looking fallback.

- **Rule types** · Composite primary · Atomic, Relational supporting · Utility N/A
- **Lint** · Hint · `ts-refinement-220-03` · TypeScript · Handwritten application source
- **Diagnostic** · Add the declared return type for these branches.
- **Edits** · Diagnostic only · `rewrite` no · `transform` no · `transform.rewrite` no · `fix` no

**Review** · ` export function status(ok: boolean) { if (ok) { return 200 } return 503 } `

**Preferred** · ` export function status(ok: boolean): 200 | 503 { if (ok) { return 200 } return 503 } `

**Edge case** · Contextually typed callbacks can already have a return contract.

[Narrowing](https://www.typescriptlang.org/docs/handbook/2/narrowing.html) · [Exhaustive switches](https://typescript-eslint.io/rules/switch-exhaustiveness-check/) · [Rule objects](https://ast-grep.github.io/reference/rule.html)

<a id="ts-225"></a>

## TS-225 · Know How to Iterate Over Objects

**Partial AST-Grep → Partial AST-Grep** · Medium confidence · Sol A (Needs SKILL) · Sol B (Needs SKILL)

**Assessed separately**

- [TS-225.01](partial.md#ts-225-01) Review loops that pair keys with values · Partial AST-Grep
- [TS-225.02](partial.md#ts-225-02) Repeated indexed reads · Partial AST-Grep
- [TS-225.03](needs-skill.md#ts-225-03) Limit key assertions to closed objects · Needs SKILL
- [TS-225.04](needs-skill.md#ts-225-04) Consider Map for dynamic collections · Needs SKILL

**Decision** · Loops over Object.keys or for-in that read the matching value give actionable places to consider Object.entries. Inherited keys, getters, and loop-time mutations can change behavior, so reserve the proposed edit for reviewed, stable plain records.

**Useful check** · Treat object parameters as open to extra enumerable string keys and use Object.entries when consuming each actual key and value.

**Matcher design** · Inspect key loops that immediately read a value from the same receiver. Review whether iteration means observed runtime keys or the keys of a closed domain. Select explicit known keys for the latter.

**Limits** · A structural object type permits extra keys and Object.entries omits inherited, non-enumerable and symbol properties.

- **Rule types** · Relational primary · Atomic, Composite supporting · Utility N/A
- **Lint** · No · Search only
- **Edits** · Manual review · `rewrite` no · `transform` no · `transform.rewrite` no · `fix` no

**Review** · Treat every runtime key of a { region: string } parameter as a known setting.

**Preferred** · Read Object.entries(input) and narrow the key when applying setting-specific behavior.

**Edge case** · A symbol-keyed registry needs another iteration mechanism.

<details>
<summary>Supporting guidance and routing (4)</summary>

- L227 · SKILL only · Be aware that any objects your function receives as parameters might have additional keys.
- L228 · Info · [TS-225.01](partial.md#ts-225-01) · Use Object.entries to iterate over the keys and values of any object.
- L229 · SKILL only · [TS-225.03](needs-skill.md#ts-225-03) · Use a for-in loop with an explicit type assertion to iterate objects when you know exactly what the keys will be.
- L230 · SKILL only · [TS-225.04](needs-skill.md#ts-225-04) · Consider Map as an alternative to objects since it’s easier to iterate over.

</details>

[ast-grep rule cheat sheet](https://ast-grep.github.io/cheatsheet/rule)

<a id="ts-225-01"></a>

## TS-225.01 · Review loops that pair keys with values

**Subrule of** [TS-225](partial.md#ts-225) Know How to Iterate Over Objects · Medium confidence

**Useful check** · Consider Object.entries when a loop needs both a key and its value from a plain object's own enumerable string properties.

**Matcher design** · Bind the loop key and receiver in an in form of for_in_statement, then look in its body for a same-spelling receiver[key] subscript expression. Keep of and nested functions outside the match.

**Limits** · for...in can see inherited keys and reads values as the body runs. Object.entries reads values before iteration. Matching names cannot prove either binding.

- **Rule types** · Relational primary · Atomic, Composite supporting · Utility N/A
- **Lint** · Info · `ts-refinement-225-01` · TypeScript · Handwritten application source
- **Diagnostic** · Consider Object.entries if you only need own enumerable keys and can read all values before the loop.
- **Edits** · Diagnostic only · `rewrite` no · `transform` no · `transform.rewrite` no · `fix` no

**Review** · ` for (const k in settings) { report(k, settings[k]) } `

**Preferred** · ` for (const [k, value] of Object.entries(settings)) { report(k, value) } `

**Edge case** · A getter or mutation changes a later value during iteration.

[Relational traversal](https://ast-grep.github.io/guide/rule-config/relational-rule)

<a id="ts-225-02"></a>

## TS-225.02 · Repeated indexed reads

**Subrule of** [TS-225](partial.md#ts-225) Know How to Iterate Over Objects · Medium confidence

**Useful check** · Consider Object.entries where a loop over Object.keys immediately reads each matching value.

**Matcher design** · Capture one loop with repeated $OBJ and $KEY in for (const $KEY of Object.keys($OBJ)) { const $VAL = $OBJ[$KEY]; $$$TAIL } and reuse the tail unchanged.

**Limits** · Apply only to stable plain records with ordinary data properties and the built-in Object methods. Reject getters, proxies and mutation. Verify eager reads, preserved comments, scoping and the inferred value type before accepting an edit.

- **Rule types** · Atomic primary · Relational, Composite, Utility N/A
- **Lint** · No · Search only
- **Edits** · Review-required suggestion · `rewrite` conditional · `transform` no · `transform.rewrite` no · `fix` conditional

**Edit conditions** · Only a stable receiver supports the illustrated entries conversion. Reuse the existing key, value, receiver and loop tail after checking eager reads.

**Review** · ` for (const key of Object.keys(config)) { const value = config[key]; emit(key, value) } `

**Preferred** · ` for (const [key, value] of Object.entries(config)) { emit(key, value) } `

**Edge case** · If emit changes later entries, Object.entries changes when those values are read.

[Rule objects](https://ast-grep.github.io/reference/rule.html) · [Fix ranges and templates](https://ast-grep.github.io/reference/yaml/fix.html)

<a id="ts-231"></a>

## TS-231 · Use Record Types to Keep Values in Sync

**Partial AST-Grep → Partial AST-Grep** · Medium confidence · Sol A (Poor AST-Grep) · Sol B (Poor AST-Grep)

**Assessed separately**

- [TS-231.01](strong.md#ts-231-01) Explicit contract on a named registry · Strong AST-Grep
- [TS-231.02](needs-skill.md#ts-231-02) Missing-value behavior · Needs SKILL

**Decision** · A designated registry can require a visible Record contract. Only TypeScript can resolve its finite key set and reject omissions when that set grows.

**Useful check** · Require an explicit value for each member of a finite key set when omissions need a deliberate decision.

**Matcher design** · Check designated registry literals for a written Record contract. Check the mapping with satisfies Record&lt;KeyUnion, Value&gt; or Record&lt;keyof Settings, Policy&gt; so both literals and new interface properties participate in compilation.

**Limits** · Record syntax alone does not establish which keys must be synchronized. An open index signature defeats finite completeness.

- **Rule types** · Composite primary · Atomic, Relational supporting · Utility N/A
- **Lint** · No · Search only
- **Edits** · Manual review · `rewrite` no · `transform` no · `transform.rewrite` no · `fix` no

**Review** · ` const visible: Partial<Record<keyof Settings, boolean>> = { region: true } `

**Preferred** · ` const visible = { region: true, plan: false } satisfies Record<keyof Settings, boolean> `

**Edge case** · An optional Settings property still needs a policy value when it participates in keyof Settings.

<details>
<summary>Supporting guidance and routing (3)</summary>

- L233 · SKILL only · [TS-231.02](needs-skill.md#ts-231-02) · Recognize the fail open versus fail closed dilemma.
- L234 · Warning · [TS-231.01](strong.md#ts-231-01) · Use Record types to keep related values and types synchronized.
- L235 · Warning · [TS-231.01](strong.md#ts-231-01) · Consider using Record types to force choices when adding new properties to an interface.

</details>

[Type tests](https://vitest.dev/guide/testing-types.html)

<a id="ts-236"></a>

## TS-236 · Use Rest Parameters and Tuple Types to Model Variadic Functions

**Partial AST-Grep → Partial AST-Grep** · Medium confidence · Sol A (Needs SKILL) · Sol B (Poor AST-Grep)

**Assessed separately**

- [TS-236.01](poor.md#ts-236-01) Derive argument lists with conditional types · Poor AST-Grep
- [TS-236.02](strong.md#ts-236-02) Label inline rest tuple elements · Strong AST-Grep

**Decision** · Labels on inline rest tuples give a scoped syntax check for signature readability where the convention is adopted. Compiler fixtures verify the accepted call forms, including whether a union-typed discriminator remains correlated with the remaining arguments.

**Useful check** · Use a union of rest tuples when argument forms have different arity or value types.

**Matcher design** · Look for omitted labels in directly written rest tuples. Compile valid and invalid calls against the exported signature and check narrowing in the implementation.

**Limits** · Recognizing a rest annotation cannot establish which combinations the API permits. Overloads may express the same contract.

- **Rule types** · Relational primary · Atomic, Composite supporting · Utility N/A
- **Lint** · No · Search only
- **Edits** · Manual review · `rewrite` no · `transform` no · `transform.rewrite` no · `fix` no

**Review** · ` function set(kind: 'flag' | 'quota', value: boolean | number) {} `

**Preferred** · ` function set(...args: [kind: 'flag', value: boolean] | [kind: 'quota', value: number]) {} `

**Edge case** · If different argument forms also change the return type, overloads can present the relationship more directly.

<details>
<summary>Supporting guidance and routing (3)</summary>

- L238 · SKILL only · Use rest parameters and tuple types to model functions whose signature depends on the type of an argument.
- L239 · External check · [TS-236.01](poor.md#ts-236-01) · Use conditional types to model relationships between the type of one parameter and the number and type of the remaining parameters.
- L240 · Hint · [TS-236.02](strong.md#ts-236-02) · Remember to label the elements of your tuple types to get meaningful parameter names at call sites.

</details>

[Type tests](https://vitest.dev/guide/testing-types.html) · [Functions and generics](https://www.typescriptlang.org/docs/handbook/2/functions.html) · [Conditional types](https://www.typescriptlang.org/docs/handbook/2/conditional-types.html#distributive-conditional-types)

<a id="ts-252"></a>

## TS-252 · Put TypeScript and @types in devDependencies

**Strong AST-Grep → Partial AST-Grep** · Medium confidence · Sol A (Poor AST-Grep) · Sol B (Poor AST-Grep)

**Assessed separately**

- [TS-252.01](strong.md#ts-252-01) Check manifest placement for build-only packages · Strong AST-Grep
- [TS-252.02](poor.md#ts-252-02) Use the project compiler in commands · Poor AST-Grep

**Decision** · Literal compiler and declaration package placements are checkable in build-only manifests. Clean locked installs verify compiler resolution, and shipping declarations or using the compiler at runtime can justify a production dependency.

**Useful check** · Make installation scope reflect which packages are required by production or consumers and which are build tools.

**Matcher design** · Inspect runtime dependency entries in Worker application manifests. Review production installation, local package scripts and the shipped declaration graph together. Use a parsed manifest check for placement and a clean install for resolution.

**Limits** · Manifest keys cannot show every runtime import, emitted declaration reference or shell command actually used.

- **Rule types** · Relational primary · Atomic supporting · Composite, Utility N/A
- **Lint** · No · Search only
- **Edits** · Manual review · `rewrite` no · `transform` no · `transform.rewrite` no · `fix` no

**Review** · A deployed Worker installation pulls in compiler tooling that is needed only while building.

**Preferred** · The build installs compiler tools from devDependencies and production consumes the already built Worker.

**Edge case** · A package uses the TypeScript compiler API at runtime and needs the compiler package in its runtime dependency graph.

<details>
<summary>Supporting guidance and routing (3)</summary>

- L254 · SKILL only · Understand the difference between dependencies and devDependencies in package.json.
- L255 · Warning, External check · [TS-252.01](strong.md#ts-252-01) · [TS-252.02](poor.md#ts-252-02) · Put TypeScript in your project’s devDependencies. Don’t install TypeScript system-wide.
- L256 · Warning · [TS-252.01](strong.md#ts-252-01) · Put @types dependencies in devDependencies, not dependencies.

</details>

[Workers types](https://developers.cloudflare.com/workers/languages/typescript/) · [Publishing declarations](https://www.typescriptlang.org/docs/handbook/declaration-files/publishing.html)

<a id="ts-263"></a>

## TS-263 · Export All Types That Appear in Public APIs

**Poor AST-Grep → Partial AST-Grep** · Medium confidence · Sol A (Poor AST-Grep) · Sol B (Poor AST-Grep)

**Assessed separately**

- [TS-263.01](partial.md#ts-263-01) Local named signature types · Partial AST-Grep

**Decision** · A same-file signature that directly references an unexported local declaration gives a focused candidate for review. Emitted declarations, export maps, and consumer imports establish whether a type is publicly nameable.

**Useful check** · Export named types that callers encounter in public methods so callers can import those types from a supported package entry point.

**Matcher design** · Find same-file type names in directly exported signatures, then inspect actual entry-point reachability. Inspect emitted declarations from public entry points. Use API Extractor's forgotten-export check where applicable and compile a consumer import from the packed artifact.

**Limits** · Aliases, nested type references, re-exports and package export conditions require resolution. External and platform types may already have their own public entry points.

- **Rule types** · Relational primary · Atomic, Composite supporting · Utility N/A
- **Lint** · No · Search only
- **Edits** · Manual review · `rewrite` no · `transform` no · `transform.rewrite` no · `fix` no

**Review** · A public package function returns local PublishResult and callers have to use ReturnType&lt;typeof publish&gt; to name it.

**Preferred** · The package entry point exports PublishResult alongside publish, and a consumer imports it by name.

**Edge case** · Exporting a type from an internal module alone may leave it inaccessible through the package's export map.

<details>
<summary>Supporting guidance and routing (1)</summary>

- L265 · External check · Export types that appear in any form in any public method. Your users will be able to extract them anyway, so you may as well make it easy for them.

</details>

[Publishing declarations](https://www.typescriptlang.org/docs/handbook/declaration-files/publishing.html) · [Export reachability](https://api-extractor.com/pages/messages/ae-forgotten-export/)

<a id="ts-263-01"></a>

## TS-263.01 · Local named signature types

**Subrule of** [TS-263](partial.md#ts-263) Export All Types That Appear in Public APIs · Medium confidence

**Useful check** · Review a local interface used directly by a same-file exported function.

**Matcher design** · Capture the name on a top-level interface or type alias without an export modifier. Use precedes or follows with stopBy end to find a sibling exported function whose direct parameter or return annotation repeats that name. Check export lists separately.

**Limits** · This finds a textual pairing. Export lists, barrel exports and declaration merging can make the type public. Indirect references and imported types need declaration analysis.

- **Rule types** · Relational primary · Atomic, Composite, Utility supporting
- **Utilities** · [`direct-export`](utilities.md#direct-export)
- **Lint** · No · Search only
- **Edits** · Manual review · `rewrite` no · `transform` no · `transform.rewrite` no · `fix` no

**Review** · ` interface Query { key: string } export function find(q: Query) { return q.key } `

**Preferred** · ` export interface Query { key: string } export function find(q: Query) { return q.key } `

**Edge case** · export type { Query } exposes the same type while leaving its declaration unchanged.

[Publishing declarations](https://www.typescriptlang.org/docs/handbook/declaration-files/publishing.html) · [Export reachability](https://api-extractor.com/pages/messages/ae-forgotten-export/) · [Relational traversal](https://ast-grep.github.io/guide/rule-config/relational-rule)

<a id="ts-266"></a>

## TS-266 · Use TSDoc for API Comments

**Partial AST-Grep → Partial AST-Grep** · Medium confidence · Sol A (Needs SKILL) · Sol B (Needs SKILL)

**Assessed separately**

- [TS-266.01](partial.md#ts-266-01) Missing docs on direct exports · Partial AST-Grep
- [TS-266.02](partial.md#ts-266-02) Type syntax in documentation tags · Partial AST-Grep
- [TS-266.03](needs-skill.md#ts-266-03) Deprecated API labels · Needs SKILL

**Decision** · An adjacent documentation block on a direct public export and brace-style types in authored doc tags are useful structural checks. TSDoc parsing and editor review still establish which documentation reaches consumers and whether it explains behavior and deprecation.

**Useful check** · Document public functions, classes and types where editors can surface their contract. Use Markdown and meaningful @param and @returns sections for behavior and usage.

**Matcher design** · Anchor on a direct export and check its immediate documentation comment and typed tags. Review the published exports and their editor hover text. Parse docs with TSDoc tooling for tag syntax and check that prose describes expected inputs, outputs and side effects.

**Limits** · Syntax checks cannot establish that a description tells callers what they need to know. A re-export can inherit useful documentation from its source declaration.

- **Rule types** · Relational primary · Atomic, Composite supporting · Utility N/A
- **Lint** · No · Search only
- **Edits** · Manual review · `rewrite` no · `transform` no · `transform.rewrite` no · `fix` no

**Review**

````
/** Returns a Response. */
export function accept(request: Request): Response { /* ... */ }
````

**Preferred**

````
/** Queues the request for processing.
 * @param request - Request with a JSON body.
 * @returns HTTP 202 after the queue accepts the message.
 */
export function accept(request: Request): Response { /* ... */ }
````

**Edge case** · An exported type alias may only need a short summary.

<details>
<summary>Supporting guidance and routing (4)</summary>

- L268 · Info · [TS-266.01](partial.md#ts-266-01) · Use JSDoc-/TSDoc-formatted comments to document exported functions, classes, and types. This helps editors surface information for your users when it’s most relevant.
- L269 · SKILL only · Use @param, @returns, and Markdown for formatting.
- L270 · Info · [TS-266.02](partial.md#ts-266-02) · Avoid including type information in documentation (see Item 31).
- L271 · SKILL only · [TS-266.03](needs-skill.md#ts-266-03) · Mark deprecated APIs with @deprecated.

</details>

[ast-grep rule cheat sheet](https://ast-grep.github.io/cheatsheet/rule)

<a id="ts-266-01"></a>

## TS-266.01 · Missing docs on direct exports

**Subrule of** [TS-266](partial.md#ts-266) Use TSDoc for API Comments · Medium confidence

**Useful check** · In selected public API files, flag directly exported named declarations without an adjacent documentation comment.

**Matcher design** · Anchor an export_statement directly containing a function, class, interface or type alias. Negate immediate-sibling follows on a comment whose text starts with /\*\*.

**Limits** · Use neighbor to keep the check on the immediately preceding sibling. Overloads, re-exports and default exports need separate attachment handling. Adjacent comments can still be detached by documentation tooling.

- **Rule types** · Relational primary · Atomic, Composite, Utility supporting
- **Utilities** · [`direct-export`](utilities.md#direct-export)
- **Lint** · Info · `ts-refinement-266-01` · TypeScript · Source-owned declarations and public API modules
- **Diagnostic** · Add a documentation comment to this public declaration or confirm it inherits public API docs.
- **Edits** · Diagnostic only · `rewrite` no · `transform` no · `transform.rewrite` no · `fix` no

**Review** · ` export function readCache() {} `

**Preferred**

````
/** Read the currently cached response. */
export function readCache() {}
````

**Edge case** · A public function re-exported from a barrel can carry its docs on the original declaration.

[Relational traversal](https://ast-grep.github.io/guide/rule-config/relational-rule)

<a id="ts-266-02"></a>

## TS-266.02 · Type syntax in documentation tags

**Subrule of** [TS-266](partial.md#ts-266) Use TSDoc for API Comments · Medium confidence

**Useful check** · In authored TypeScript API docs, find common JSDoc brace type syntax on @param and @returns when the signature already carries the types.

**Matcher design** · Match comment nodes with a multiline regex for lines beginning with @param or @returns followed immediately by a brace type, after the optional doc-comment prefix.

**Limits** · This detects conventional line spellings. A fenced example can produce a match. JavaScript files that rely on JSDoc types need separate handling.

- **Rule types** · Atomic primary · Composite, Utility supporting · Relational N/A
- **Utilities** · [`typed-doc-tag`](utilities.md#typed-doc-tag)
- **Lint** · Info · `ts-refinement-266-02` · TypeScript · Source-owned declarations and public API modules
- **Diagnostic** · Keep the type in the TypeScript signature and document the parameter's behavior here.
- **Edits** · Diagnostic only · `rewrite` no · `transform` no · `transform.rewrite` no · `fix` no

**Review** · ` /** @param {number} ttl - Lifetime in seconds. */ `

**Preferred** · ` /** @param ttl - Lifetime in seconds. */ `

**Edge case** · A multiline @example may intentionally demonstrate a parameter tag with a brace type.

[Rule objects](https://ast-grep.github.io/reference/rule.html)

<a id="ts-272"></a>

## TS-272 · Provide a Type for this in Callbacks if It’s Part of Their API

**Partial AST-Grep → Partial AST-Grep** · Medium confidence · Sol A (Needs SKILL) · Sol B (Needs SKILL)

**Assessed separately**

- [TS-272.01](partial.md#ts-272-01) Declared receiver for known callback types · Partial AST-Grep

**Decision** · A documented receiver-bound callback alias gives a precise place to check for an explicit first this parameter. The invocation still determines whether the receiver is supplied, and new callbacks can use an explicit context argument.

**Useful check** · Use explicit arguments or lexical capture in new callback APIs. Where an existing contract supplies a receiver, keep the runtime invocation and declaration in agreement.

**Matcher design** · Check the first parameter of a designated receiver-bound callback signature for an explicit this declaration. Trace how the callback is invoked and test receiver-dependent behavior with ordinary and arrow functions. An arrow captures the surrounding this.

**Limits** · The TypeScript this parameter is erased. A declaration alone cannot make a plain callback call supply a receiver.

- **Rule types** · Relational primary · Atomic, Composite supporting · Utility N/A
- **Lint** · No · Search only
- **Edits** · Manual review · `rewrite` no · `transform` no · `transform.rewrite` no · `fix` no

**Review** · A new API invokes its visitor directly while expecting visitor code to read a dynamic this.

**Preferred** · The API calls visit(record, context) and callers read the explicit context.

**Edge case** · A legacy JavaScript callback can intentionally receive state via Function.call.

<details>
<summary>Supporting guidance and routing (3)</summary>

- L274 · SKILL only · Understand how this binding works.
- L275 · Info · [TS-272.01](partial.md#ts-272-01) · Provide a type for this in callbacks if it’s part of your API.
- L276 · SKILL only · Avoid dynamic this binding in new APIs.

</details>

[Functions and generics](https://www.typescriptlang.org/docs/handbook/2/functions.html)

<a id="ts-272-01"></a>

## TS-272.01 · Declared receiver for known callback types

**Subrule of** [TS-272](partial.md#ts-272) Provide a Type for this in Callbacks if It’s Part of Their API · Medium confidence

**Useful check** · Look for callback type declarations without a this parameter when the documented API always supplies a receiver.

**Matcher design** · In known receiver-based callback aliases, anchor a function_type and check its own formal_parameters for a first this parameter with a type annotation. Use direct field relationships so nested function types cannot satisfy it.

**Limits** · The callback list must come from confirmed API contracts. Contextual typing can already supply a this type to implementation expressions.

- **Rule types** · Relational primary · Atomic, Composite supporting · Utility N/A
- **Lint** · Info · `ts-refinement-272-01` · TypeScript · Source-owned declarations and public API modules
- **Diagnostic** · Declare the receiver type in this callback signature and confirm callers receive it at runtime.
- **Edits** · Diagnostic only · `rewrite` no · `transform` no · `transform.rewrite` no · `fix` no

**Review** · ` type Visitor = (record: RecordValue) => void `

**Preferred** · ` type Visitor = (this: VisitContext, record: RecordValue) => void `

**Edge case** · A callback with an explicit context argument can deliberately declare this: void.

[Functions and generics](https://www.typescriptlang.org/docs/handbook/2/functions.html) · [Relational traversal](https://ast-grep.github.io/guide/rule-config/relational-rule)

<a id="ts-288"></a>

## TS-288 · Prefer Type Annotations to Type Assertions

**Partial AST-Grep → Partial AST-Grep** · Medium confidence · Sol A (Needs SKILL) · Sol B (Needs SKILL)

**Assessed separately**

- [TS-288.01](partial.md#ts-288-01) Assertions used as simple initializers · Partial AST-Grep
- [TS-288.02](needs-skill.md#ts-288-02) Arrow return annotation · Needs SKILL
- [TS-288.03](partial.md#ts-288-03) Written rationale for assertions · Partial AST-Grep

**Decision** · A direct asserted initializer on an untyped binding is an actionable annotation candidate, and a statement comment check can prompt an explanation under an adopted convention. Validate assignment, inference and comment preservation before applying an edit.

**Useful check** · Prefer compiler-checked annotations when defining a value's intended type. Use assertions for specific knowledge the checker lacks.

**Matcher design** · Inspect direct asserted initializers and statements containing assertions without an adjacent rationale. Attempt an annotation or a `satisfies` check for initializer validation. Add a guard or decoder where correctness depends on an external value.

**Limits** · An annotation can change contextual typing or fail because an assertion was masking a mismatch. Literal preservation and intentional assertion functions are separate cases.

- **Rule types** · Composite primary · Atomic, Relational supporting · Utility N/A
- **Lint** · No · Search only
- **Edits** · Manual review · `rewrite` no · `transform` no · `transform.rewrite` no · `fix` no

**Review** · Assign an unchecked cache payload with `raw as CacheRecord`.

**Preferred** · Decode the raw payload, then bind the decoded result to `record: CacheRecord`.

**Edge case** · `as const` preserves literal information and has no general annotation equivalent.

<details>
<summary>Supporting guidance and routing (4)</summary>

- L290 · SKILL only · Prefer type annotations (: Type) to type assertions (as Type).
- L291 · SKILL only · [TS-288.02](needs-skill.md#ts-288-02) · Know how to annotate the return type of an arrow function.
- L292 · Info · [TS-288.03](partial.md#ts-288-03) · Use type assertions and non-null assertions only when you know something about types that TypeScript does not.
- L293 · Info · [TS-288.03](partial.md#ts-288-03) · When you use a type assertion, include a comment explaining why it’s valid.

</details>

[Typed linting](https://typescript-eslint.io/getting-started/typed-linting/)

<a id="ts-288-01"></a>

## TS-288.01 · Assertions used as simple initializers

**Subrule of** [TS-288](partial.md#ts-288) Prefer Type Annotations to Type Assertions · Medium confidence

**Useful check** · Suggest an annotation when an untyped simple declaration uses an asserted initializer only to set its apparent type.

**Matcher design** · Use all and any alternatives on variable_declarator for a directly initialized as_expression or angle-bracket type_assertion. Capture the name, type and expression. Omit as const and use TS-only scope for angle brackets.

**Limits** · Offer YAML fix on reviewed simple identifier declarators only. Confirm the initializer satisfies the target, the type and diagnostics stay appropriate, and comments survive. Leave destructuring and chained assertions for review.

- **Rule types** · Composite primary · Atomic, Relational, Utility supporting
- **Utilities** · [`unadorned-object-assertion`](utilities.md#unadorned-object-assertion)
- **Lint** · Hint · `ts-refinement-288-01` · TypeScript · Handwritten application source
- **Diagnostic** · Try annotating the binding and verify the initializer meets the declared type.
- **Edits** · Review-required suggestion · `rewrite` no · `transform` no · `transform.rewrite` no · `fix` conditional

**Edit conditions** · Move the written type to the binding only after checking the expression against that type and comparing the inferred public surface.

**Review** · ` const response = { status: 200 } as Reply `

**Preferred** · ` const response: Reply = { status: 200 } `

**Edge case** · `const msg = untrusted as Message` may need validation. An annotation is not a direct replacement.

[Typed linting](https://typescript-eslint.io/getting-started/typed-linting/) · [Rule objects](https://ast-grep.github.io/reference/rule.html) · [Fix ranges and templates](https://ast-grep.github.io/reference/yaml/fix.html)

<a id="ts-288-03"></a>

## TS-288.03 · Written rationale for assertions

**Subrule of** [TS-288](partial.md#ts-288) Prefer Type Annotations to Type Assertions · Medium confidence

**Useful check** · Look for a rationale on exceptional type assertions and non-null assertions.

**Matcher design** · If the project adopts leading statement comments, match statements containing as_expression, type_assertion or non_null_expression before crossing a nested function or statement boundary. Exclude const assertions and check for a preceding comment sibling.

**Limits** · Comment presence establishes neither correctness nor relevance. A guard or inline comment can supply a rationale a leading-comment rule misses.

- **Rule types** · Composite primary · Atomic, Relational supporting · Utility N/A
- **Lint** · Info · `ts-refinement-288-03` · TypeScript · Handwritten application source
- **Diagnostic** · Explain the invariant that makes this assertion safe.
- **Edits** · Diagnostic only · `rewrite` no · `transform` no · `transform.rewrite` no · `fix` no

**Review** · ` const target = registry.get(id)! `

**Preferred**

````
// Startup registers this ID before requests are accepted.
const target = registry.get(id)!
````

**Edge case** · A non-null assertion used inside a callback may require documentation in the callback itself.

[Typed linting](https://typescript-eslint.io/getting-started/typed-linting/) · [Rule objects](https://ast-grep.github.io/reference/rule.html)

<a id="ts-294"></a>

## TS-294 · Avoid Object Wrapper Types (String, Number, Boolean, Symbol, BigInt)

**Strong AST-Grep → Partial AST-Grep** · Medium confidence · Sol A (Partial AST-Grep) · Sol B (Poor AST-Grep)

**Assessed separately**

- [TS-294.01](strong.md#ts-294-01) Wrapper spellings in type references · Strong AST-Grep

**Decision** · Bare wrapper type spellings and direct boxing constructors are visible in source, which supports a partial check. Shadowing, aliases and other boxing expressions require symbol or runtime review, and a constructor replacement can change truthiness or identity.

**Useful check** · Use primitive types and avoid boxing primitive values. Preserve ordinary conversion calls and the Symbol and BigInt factory APIs.

**Matcher design** · As a runtime-use check, match new_expression with a direct constructor field naming String, Number or Boolean. Check bare wrapper spellings in type positions with a separate rule.

**Limits** · Constructor text cannot resolve shadowing or aliases. Removing boxing can change truthiness, identity and downstream behavior.

- **Rule types** · Relational primary · Atomic supporting · Composite, Utility N/A
- **Lint** · Warning · `ts-refinement-294` · TypeScript · Handwritten application source
- **Diagnostic** · Use a primitive value here unless the code explicitly needs a boxed object.
- **Edits** · Diagnostic only · `rewrite` no · `transform` no · `transform.rewrite` no · `fix` no

**Review** · ` const enabled = new Boolean(flag) `

**Preferred** · ` const enabled = Boolean(flag) `

**Edge case** · Number(raw) returns a primitive. Object(Symbol('id')) still boxes a symbol and bypasses the constructor check.

<details>
<summary>Supporting guidance and routing (2)</summary>

- L296 · Warning · [TS-294.01](strong.md#ts-294-01) · Avoid TypeScript object wrapper types. Use the primitive types instead: string instead of String, number instead of Number, boolean instead of Boolean, symbol instead of Symbol, and bigint instead of BigInt.
- L297 · SKILL only · Understand how object wrapper types are used to provide methods on primitive values. Avoid instantiating them or using them directly, with the exception of Symbol and BigInt.

</details>

[Wrapper types](https://typescript-eslint.io/rules/no-wrapper-object-types/) · [Relational traversal](https://ast-grep.github.io/guide/rule-config/relational-rule)

<a id="ts-304"></a>

## TS-304 · Apply Types to Entire Function Expressions When Possible

**Partial AST-Grep → Partial AST-Grep** · Medium confidence · Sol A (Needs SKILL) · Sol B (Needs SKILL)

**Assessed separately**

- [TS-304.01](partial.md#ts-304-01) Inline signature candidates · Partial AST-Grep
- [TS-304.02](needs-skill.md#ts-304-02) Reusable library callback types · Needs SKILL
- [TS-304.03](needs-skill.md#ts-304-03) Types derived from an existing signature · Needs SKILL

**Decision** · An arrow with both an inline parameter annotation and return annotation on an otherwise untyped binding is a concrete candidate for a whole-function type. The compiler and API review still establish whether a shared callback type or signature extraction preserves contextual typing, overloads and the receiver.

**Useful check** · Apply an existing function type to the whole expression where it expresses the contract. Name and publish common callback types when consumers need them.

**Matcher design** · Locate arrow functions whose parameters and return carry annotations while the enclosing binding has no type. Compare contextual parameter and result types with the explicit signature. Look for an existing contract from the owning API before adding a duplicate and check any overload or generic inference the expression relies on.

**Limits** · Typed argument positions often provide the whole signature through contextual typing. A stand-alone expression can intentionally infer a narrower result.

- **Rule types** · Relational primary · Atomic, Composite supporting · Utility N/A
- **Lint** · No · Search only
- **Edits** · Manual review · `rewrite` no · `transform` no · `transform.rewrite` no · `fix` no

**Review** · Several exported handlers restate (request: Request, env: Env): Response independently.

**Preferred** · ` export const status: StatusHandler = (request, env) => respond(request, env) `

**Edge case** · An inline callback passed to an already typed API can rely on its contextual type.

<details>
<summary>Supporting guidance and routing (4)</summary>

- L306 · SKILL only · Consider applying type annotations to entire function expressions, rather than to their parameters and return type.
- L307 · SKILL only · If you’re writing the same type signature repeatedly, factor out a function type or look for an existing one.
- L308 · SKILL only · [TS-304.02](needs-skill.md#ts-304-02) · If you’re a library author, provide types for common callbacks.
- L309 · SKILL only · [TS-304.03](needs-skill.md#ts-304-03) · Use typeof fn to match the signature of another function, or Parameters and a rest parameter if you need to change the return type.

</details>

[Functions and generics](https://www.typescriptlang.org/docs/handbook/2/functions.html)

<a id="ts-304-01"></a>

## TS-304.01 · Inline signature candidates

**Subrule of** [TS-304](partial.md#ts-304) Apply Types to Entire Function Expressions When Possible · Medium confidence

**Useful check** · Find local arrow-function declarations whose explicitly typed parameters and return type might be lifted into an existing whole-function type.

**Matcher design** · Anchor variable_declarator with no type_annotation and an arrow_function in its value field. Check that arrow's own parameter list and return-type field for annotations.

**Limits** · Contextual parameter types and overloads can change under a proposed replacement. The search cannot know whether a useful shared type exists.

- **Rule types** · Relational primary · Atomic, Composite supporting · Utility N/A
- **Lint** · No · Search only
- **Edits** · Manual review · `rewrite` no · `transform` no · `transform.rewrite` no · `fix` no

**Review** · ` const relay = (request: Request): Promise<Response> => relayRequest(request) `

**Preferred** · ` const relay: RequestHandler = request => relayRequest(request) `

**Edge case** · A one-off overloaded wrapper may need a different representation or keep its local signature.

[Functions and generics](https://www.typescriptlang.org/docs/handbook/2/functions.html) · [Relational traversal](https://ast-grep.github.io/guide/rule-config/relational-rule)

<a id="ts-310"></a>

## TS-310 · For projects without an established style, prefer interface to type for object types.

**Strong AST-Grep → Partial AST-Grep** · Medium confidence · Sol A (Needs SKILL) · Sol B (Needs SKILL)

**Assessed separately**

- [TS-310.01](strong.md#ts-310-01) Plain object aliases under an interface convention · Strong AST-Grep

**Decision** · The preference depends on project style, so a standalone source scan is insufficient for a strong rating of the whole heading. A direct nonmapped object alias is an actionable match once interface-first style applies, with any conversion reviewed for assignability and merging.

**Useful check** · Follow established project style. In a project choosing a default, prefer interfaces for plain object contracts where interface behavior fits.

**Matcher design** · Once interface-first style is adopted, inspect aliases whose direct value is a plain object literal. Review package conventions and inspect whether the declaration needs merging, a mapped type, a union, or alias-specific assignability behavior.

**Limits** · The preference depends on the project and the declaration's public contract.

- **Rule types** · Composite primary · Atomic, Relational supporting · Utility N/A
- **Lint** · No · Search only
- **Edits** · Manual review · `rewrite` no · `transform` no · `transform.rewrite` no · `fix` no

**Review** · A new package uses type and interface interchangeably for request options with no convention.

**Preferred** · The package adopts interfaces for plain options contracts and consistently uses interface RequestOptions.

**Edge case** · A union of success and failure results needs a type alias.

[Declaration merging](https://www.typescriptlang.org/docs/handbook/declaration-merging.html)

<a id="ts-312"></a>

## TS-312 · Use readonly to Avoid Errors Associated with Mutation

**Poor AST-Grep → Partial AST-Grep** · Medium confidence · Sol A (Needs SKILL) · Sol B (Needs SKILL)

**Assessed separately**

- [TS-312.01](partial.md#ts-312-01) Mutable array parameter candidate · Partial AST-Grep

**Decision** · Explicit mutable array parameters on exported functions offer a useful prompt to consider a read-only contract. The function and its callees still need review because alias writes and intentional mutation determine whether a readonly parameter is appropriate.

**Useful check** · Expose a readonly parameter when the function and the code it calls only need to read it.

**Matcher design** · Inspect explicitly mutable array parameters on exported functions. Review the function’s writes and callees, then type-check with readonly arrays or tuples and Readonly&lt;T&gt; for object properties. const protects only the binding.

**Limits** · Readonly&lt;T&gt; is shallow and leaves methods callable. Aliases can still mutate the object.

- **Rule types** · Composite primary · Atomic, Relational supporting · Utility N/A
- **Lint** · No · Search only
- **Edits** · Manual review · `rewrite` no · `transform` no · `transform.rewrite` no · `fix` no

**Review** · ` const items = [1]; items.push(2) `

**Preferred** · ` function count(items: readonly number[]) { return items.length } `

**Edge case** · Readonly&lt;{ items: number[] }&gt; still permits value.items.push(2).

<details>
<summary>Supporting guidance and routing (4)</summary>

- L314 · Hint · [TS-312.01](partial.md#ts-312-01) · If your function does not modify its parameters, declare them readonly (arrays) or Readonly (object types). This makes the function’s contract clearer and prevents inadvertent mutations in its implementation.
- L315 · External check · Understand that readonly and Readonly are shallow, and that Readonly only affects properties, not methods.
- L316 · Hint · [TS-312.01](partial.md#ts-312-01) · Use readonly to prevent errors with mutation and to find the places in your code where mutations occur.
- L317 · SKILL only · Understand the difference between const and readonly: the former prevents reassignment, the latter prevents mutation.

</details>

[Typed linting](https://typescript-eslint.io/getting-started/typed-linting/)

<a id="ts-312-01"></a>

## TS-312.01 · Mutable array parameter candidate

**Subrule of** [TS-312](partial.md#ts-312) Use readonly to Avoid Errors Associated with Mutation · Medium confidence

**Useful check** · Review explicitly mutable array parameters on exported functions when a readonly contract is possible.

**Matcher design** · Within an exported function, inspect each non-rest parameter’s direct annotation. Match array_type or the explicit Array&lt;T&gt; generic. Exclude readonly array syntax and arrays nested inside callbacks or object types.

**Limits** · A matcher cannot establish whether the array is mutated through a callee or alias. Some exported functions intentionally mutate inputs.

- **Rule types** · Composite primary · Atomic, Relational supporting · Utility N/A
- **Lint** · Hint · `ts-refinement-312-01` · TypeScript · Handwritten application source
- **Diagnostic** · Consider a readonly parameter if this function and its callees only read the array.
- **Edits** · Diagnostic only · `rewrite` no · `transform` no · `transform.rewrite` no · `fix` no

**Review** · ` export function count(ids: string[]) { return ids.length } `

**Preferred** · ` export function count(ids: readonly string[]) { return ids.length } `

**Edge case** · export function sort(ids: string[]) { ids.sort() } requires a mutable array.

[Typed linting](https://typescript-eslint.io/getting-started/typed-linting/) · [Rule objects](https://ast-grep.github.io/reference/rule.html)

<a id="ts-318"></a>

## TS-318 · Use Type Operations and Generic Types to Avoid Repeating Yourself

**Needs SKILL → Partial AST-Grep** · Medium confidence · Sol A (Needs SKILL) · Sol B (Needs SKILL)

**Assessed separately**

- [TS-318.01](partial.md#ts-318-01) Repeated inline types · Partial AST-Grep

**Decision** · Repeated inline object types among sibling properties offer a concrete place to review a shared type. Extract one only when those properties represent the same contract and should evolve together.

**Useful check** · Derive types when they describe the same contract and should evolve together. Keep equivalent shapes independent if their meanings or owners can diverge.

**Matcher design** · Search sibling properties for the same inline object type. Use `typeof` for value-derived types, `keyof` and indexed access for keys and fields, `Pick` for subsets, `Partial` for patches and `ReturnType` for function outputs. Introduce a generic or mapped type when the same type-level operation recurs.

**Limits** · A structural match cannot establish shared ownership or decide what should change together. `ReturnType` over overloaded declarations reflects the last signature.

- **Rule types** · Relational primary · Atomic, Composite supporting · Utility N/A
- **Lint** · No · Search only
- **Edits** · Manual review · `rewrite` no · `transform` no · `transform.rewrite` no · `fix` no

**Review** · A manually copied result shape drifts from the function that creates it.

**Preferred** · `type DispatchResult = ReturnType<typeof buildDispatch>` when consumers track that function's output.

**Edge case** · Inbound and persisted records may share a shape today while following independent compatibility rules.

<details>
<summary>Supporting guidance and routing (6)</summary>

- L320 · SKILL only · The DRY (don’t repeat yourself) principle applies to types as much as it applies to logic.
- L321 · Search only · [TS-318.01](partial.md#ts-318-01) · Name types rather than repeating them. Use extends to avoid repeating fields in interfaces.
- L322 · SKILL only · Build an understanding of the tools provided by TypeScript to map between types. These include keyof, typeof, indexing, and mapped types.
- L323 · SKILL only · Generic types are the equivalent of functions for types. Use them to map between types instead of repeating type-level operations.
- L324 · SKILL only · Familiarize yourself with generic types defined in the standard library, such as Pick, Partial, and ReturnType.
- L325 · SKILL only · Avoid over-application of DRY: make sure the properties and types you’re sharing are really the same thing.

</details>

[ast-grep rule cheat sheet](https://ast-grep.github.io/cheatsheet/rule)

<a id="ts-318-01"></a>

## TS-318.01 · Repeated inline types

**Subrule of** [TS-318](partial.md#ts-318) Use Type Operations and Generic Types to Avoid Repeating Yourself · Medium confidence

**Useful check** · Look for repeated inline object types to review for a named alias or a shared base interface.

**Matcher design** · Anchor a property_signature with a direct object type. In ordered all, bind the inline object first, then use follows on a sibling property_signature with the same captured type within the same list. Treat identical syntax as a review candidate.

**Limits** · This search catches a narrow same-scope spelling. Renamed, reordered or inherited equivalents can be missed, and textual matches may describe unrelated concepts.

- **Rule types** · Relational primary · Atomic, Composite supporting · Utility N/A
- **Lint** · No · Search only
- **Edits** · Manual review · `rewrite` no · `transform` no · `transform.rewrite` no · `fix` no

**Review** · `type Pair = { first: { id: string }, second: { id: string } }`

**Preferred** · `type Entry = { id: string }; type Pair = { first: Entry, second: Entry }` when both positions hold entries.

**Edge case** · A source and destination can have distinct semantics despite identical nested fields.

[Relational traversal](https://ast-grep.github.io/guide/rule-config/relational-rule)

<a id="ts-326"></a>

## TS-326 · Prefer More Precise Alternatives to Index Signatures

**Partial AST-Grep → Partial AST-Grep** · Medium confidence · Sol A (Needs SKILL) · Sol B (Needs SKILL)

**Assessed separately**

- [TS-326.01](partial.md#ts-326-01) Unconstrained string index signatures · Partial AST-Grep

**Decision** · An unconstrained string index signature is a useful candidate for key-space review. The actual contract determines whether to use named fields, a finite or patterned key set, or an open dictionary with explicit missing-value handling.

**Useful check** · Choose a representation based on the key space and lookup behavior. Use interfaces for known fields, `Record` or mapped types for finite keys and `Map` when its runtime semantics fit.

**Matcher design** · Identify explicit broad string keys in index signatures. Review whether keys are finite, patterned or open. Model the possibility of a missing value for open lookup and use `noUncheckedIndexedAccess` where appropriate.

**Limits** · Index signatures can blur declared names and missing values. Open dictionaries are sometimes the actual contract, and `Record<string, T>` alone does not make arbitrary lookups present.

- **Rule types** · Relational primary · Atomic supporting · Composite, Utility N/A
- **Lint** · No · Search only
- **Edits** · Manual review · `rewrite` no · `transform` no · `transform.rewrite` no · `fix` no

**Review** · `interface Limits { [tier: string]: number }` for three required subscription tiers.

**Preferred** · `type Limits = Record<'trial' | 'basic' | 'pro', number>`

**Edge case** · Extension metadata may have legitimately open keys and should model absence on lookup.

<details>
<summary>Supporting guidance and routing (2)</summary>

- L328 · Search only · [TS-326.01](partial.md#ts-326-01) · Understand the drawbacks of index signatures: much like any, they erode type safety and reduce the value of language services.
- L329 · Search only · [TS-326.01](partial.md#ts-326-01) · Prefer more precise types to index signatures when possible: interfaces, Map, Records, mapped types, or index signatures with a constrained key space.

</details>

[ast-grep rule cheat sheet](https://ast-grep.github.io/cheatsheet/rule)

<a id="ts-326-01"></a>

## TS-326.01 · Unconstrained string index signatures

**Subrule of** [TS-326](partial.md#ts-326) Prefer More Precise Alternatives to Index Signatures · Medium confidence

**Useful check** · Inventory open string index signatures for key-space review.

**Matcher design** · Anchor index_signature. Use has with the immediate index_type field and match predefined_type with exact text string. This includes readonly signatures and excludes mapped clauses, pattern keys and aliased keys.

**Limits** · Aliases to string and mapped types can express the same key space. Some dictionaries need arbitrary keys.

- **Rule types** · Relational primary · Atomic, Composite, Utility supporting
- **Utilities** · [`simple-index-key`](utilities.md#simple-index-key)
- **Lint** · No · Search only
- **Edits** · Manual review · `rewrite` no · `transform` no · `transform.rewrite` no · `fix` no

**Review** · ` type Headers = { [key: string]: string } for two fixed application headers `

**Preferred** · ` type Headers = Record<'x-tenant' | 'x-region', string> `

**Edge case** · A capture of third-party header names has open keys.

[Relational traversal](https://ast-grep.github.io/guide/rule-config/relational-rule)

<a id="ts-335"></a>

## TS-335 · Prefer ECMAScript Features to TypeScript Features

**Partial AST-Grep → Partial AST-Grep** · Medium confidence · Sol A (Needs SKILL) · Sol B (Poor AST-Grep)

**Assessed separately**

- [TS-335.01](strong.md#ts-335-01) Enum declarations · Strong AST-Grep
- [TS-335.02](strong.md#ts-335-02) Constructor parameter properties · Strong AST-Grep
- [TS-335.03](strong.md#ts-335-03) Triple-slash reference directives · Strong AST-Grep
- [TS-335.04](strong.md#ts-335-04) Class member accessibility modifiers · Strong AST-Grep
- [TS-335.05](poor.md#ts-335-05) Legacy decorator mode · Poor AST-Grep

**Decision** · Enum declarations and constructor parameter properties give structural checks a useful scope, and leading directives and class modifiers can be inventoried separately. The compiler and Worker build determine erasure behavior and decorator mode.

**Useful check** · Check which TypeScript syntax requires transformation or changes module and tooling behavior before choosing a more portable construct.

**Matcher design** · Check enums and constructor parameter properties, then review reference directives and access modifiers separately. Use the compiler’s erasableSyntaxOnly setting where erasure is required. Review triple-slash directives, access modifiers and decorator configuration separately, then build with the actual Worker toolchain.

**Limits** · A full syntax inventory cannot establish toolchain compatibility or safe semantic equivalence. Access modifiers can erase cleanly, and decorator spelling alone does not identify legacy semantics.

- **Rule types** · Composite primary · Atomic, Relational supporting · Utility N/A
- **Lint** · No · Search only
- **Edits** · Manual review · `rewrite` no · `transform` no · `transform.rewrite` no · `fix` no

**Review** · Worker source uses parameter properties with a toolchain configured for syntax erasure only.

**Preferred** · Worker builds use ordinary fields plus explicit constructor assignment.

**Edge case** · A standard decorator can be valid in the target while the same spelling with legacy configuration has different semantics.

<details>
<summary>Supporting guidance and routing (3)</summary>

- L337 · SKILL only · By and large, you can convert TypeScript to JavaScript by removing all the types from your code.
- L338 · Search only, External check · [TS-335.03](strong.md#ts-335-03) · [TS-335.04](strong.md#ts-335-04) · [TS-335.05](poor.md#ts-335-05) · Enums, parameter properties, triple-slash imports, experimental decorators, and member visibility modifiers are historical exceptions to this rule.
- L339 · Search only, External check · [TS-335.03](strong.md#ts-335-03) · [TS-335.04](strong.md#ts-335-04) · [TS-335.05](poor.md#ts-335-05) · To keep TypeScript’s role in your codebase as clear as possible and to avoid future compatibility issues, avoid nonstandard features.

</details>

[TypeScript compiler options](https://www.typescriptlang.org/docs/handbook/compiler-options.html)

<a id="ts-346"></a>

## TS-346 · Know How to Reconstruct Types at Runtime

**Needs SKILL → Partial AST-Grep** · Medium confidence · Sol A (Needs SKILL) · Sol B (Needs SKILL)

**Assessed separately**

- [TS-346.01](partial.md#ts-346-01) Direct assertions on request JSON · Partial AST-Grep
- [TS-346.02](needs-skill.md#ts-346-02) Existing schema as authority · Needs SKILL
- [TS-346.03](needs-skill.md#ts-346-03) External TypeScript types · Needs SKILL

**Decision** · A direct assertion on freshly parsed Worker request JSON is a useful indication that a type may be standing in for runtime validation. Choosing the contract authority and checking generated validators still require inspecting the schema, the generator and actual input behavior.

**Useful check** · Choose a runtime representation or validation step where code needs information erased from TypeScript. Prefer a single authority for the contract.

**Matcher design** · Look for direct assertions on decoded request data before deciding how the runtime schema should be produced. Use a runtime schema library such as Zod with inferred types, generate TypeScript from existing schemas, or generate runtime representations from supported TypeScript definitions. Weigh the build and dependency cost against drift and boundary safety.

**Limits** · Declaring or asserting a type changes static checking. Runtime validation requires an actual representation and an executed check.

- **Rule types** · Composite primary · Atomic, Relational supporting · Utility N/A
- **Lint** · No · Search only
- **Edits** · Manual review · `rewrite` no · `transform` no · `transform.rewrite` no · `fix` no

**Review** · `const event = JSON.parse(body) as EventRecord` followed by use of required fields.

**Preferred** · `const event = EventSchema.parse(JSON.parse(body))` with `EventRecord` inferred from the schema.

**Edge case** · Already validated internal values can retain static types without parsing at each function call.

<details>
<summary>Supporting guidance and routing (5)</summary>

- L348 · Warning · [TS-346.01](partial.md#ts-346-01) · TypeScript types are erased before your code is run. You can’t access them at runtime without additional tooling.
- L349 · Warning · [TS-346.01](partial.md#ts-346-01) · Know your options for runtime types: using a distinct runtime type system (such as Zod), generating TypeScript types from values (json-schema-to-typescript), and generating values from your TypeScript types (typescript-json-schema).
- L350 · SKILL only · [TS-346.02](needs-skill.md#ts-346-02) · If you have another specification for your types (e.g., a schema), use that as the source of truth.
- L351 · SKILL only · [TS-346.03](needs-skill.md#ts-346-03) · If you need to reference external TypeScript types, use typescript-json-schema or an equivalent.
- L352 · SKILL only · Otherwise, weigh whether you prefer another build step or another system for specifying types.

</details>

[Zod parsing](https://zod.dev/basics)

<a id="ts-346-01"></a>

## TS-346.01 · Direct assertions on request JSON

**Subrule of** [TS-346](partial.md#ts-346) Know How to Reconstruct Types at Runtime · Medium confidence

**Useful check** · Review assertions on raw JSON at Worker ingress and validate against the runtime contract there.

**Matcher design** · Match an assertion on a direct awaited request.json() call, allowing grouping around the operand. Compare the receiver spelling with the fetch parameter using an ordered capture. Stop at nested functions and account for TypeScript-only angle assertions. Exempt intentional assertions to unknown.

**Limits** · Textual name equality cannot establish binding, prior body verification or trusted provenance. Intermediate variables and helper wrappers are outside this pattern.

- **Rule types** · Composite primary · Atomic, Relational, Utility supporting
- **Utilities** · [`decoded-request-assertion`](utilities.md#decoded-request-assertion)
- **Lint** · Warning · `ts-refinement-346-01` · TypeScript · Handwritten application source
- **Diagnostic** · Validate the request body against a runtime schema before using it as this type.
- **Edits** · Diagnostic only · `rewrite` no · `transform` no · `transform.rewrite` no · `fix` no

**Review** · ` const job = (await request.json()) as Job `

**Preferred** · ` const job = JobSchema.parse(await request.json()) `

**Edge case** · A checked fixture can use the same assertion, and another handler can assert from an intermediate raw variable.

[Zod parsing](https://zod.dev/basics) · [Rule objects](https://ast-grep.github.io/reference/rule.html)

<a id="ts-353"></a>

## TS-353 · Understand the DOM Hierarchy

**Needs SKILL → Partial AST-Grep** · Medium confidence · Sol A (Needs SKILL) · Sol B (Needs SKILL)

**Assessed separately**

- [TS-353.01](partial.md#ts-353-01) Assertions on event targets · Partial AST-Grep
- [TS-353.02](partial.md#ts-353-02) DOM selector result assertions · Partial AST-Grep

**Decision** · Browser-scoped checks can identify direct assertions on event targets and nullable selector results that bypass useful narrowing. Event propagation, element types and event-map inference still require the browser API context.

**Useful check** · Use the narrowest DOM type justified by the element or event, and prefer inference from the API’s typed context.

**Matcher design** · In browser source, inspect assertions on event targets and query results for missing checks. Compare Node, Element, HTMLElement and EventTarget based on their API surface. Infer event types from concrete targets and event names, and narrow an event target or selector result before subtype-specific access.

**Limits** · Selection can return null and SVG elements are not HTMLElements. Event propagation can make an event’s target differ from the listener’s element.

- **Rule types** · Composite primary · Atomic, Relational supporting · Utility N/A
- **Lint** · No · Search only
- **Edits** · Manual review · `rewrite` no · `transform` no · `transform.rewrite` no · `fix` no

**Review** · A document-level listener treats every EventTarget as an HTMLButtonElement.

**Preferred** · Check event.target instanceof HTMLButtonElement before reading button-specific properties.

**Edge case** · A selector can match SVGElement and a mouse listener can see a child element as its target.

<details>
<summary>Supporting guidance and routing (3)</summary>

- L355 · SKILL only · The DOM has a type hierarchy that you can usually ignore while writing JavaScript. But these types become more important in TypeScript. Understanding them will help you write TypeScript for the browser.
- L356 · SKILL only · Know the differences between Node, Element, HTMLElement, and EventTarget, as well as those between Event and MouseEvent.
- L357 · Hint · [TS-353.02](partial.md#ts-353-02) · Either use a specific enough type for DOM elements and Events in your code or give TypeScript the context to infer it.

</details>

[ast-grep rule cheat sheet](https://ast-grep.github.io/cheatsheet/rule)

<a id="ts-353-01"></a>

## TS-353.01 · Assertions on event targets

**Subrule of** [TS-353](partial.md#ts-353) Understand the DOM Hierarchy · Medium confidence

**Useful check** · Review direct assertions that give an event target a specific DOM subtype.

**Matcher design** · In browser source scope, anchor an `as_expression` or TypeScript-only angle-bracket assertion around `$EVENT.target`. Constrain the asserted type to the explicit DOM element names the rule intends to cover and group the assertion spellings in one matcher.

**Limits** · The receiver and asserted type may be shadowed or custom. Earlier narrowing and aliases are outside this local check.

- **Rule types** · Composite primary · Atomic supporting · Relational, Utility N/A
- **Lint** · Info · `ts-refinement-353-01` · TypeScript · Authored browser modules only
- **Diagnostic** · Use an element guard or a known listener element before using subtype-specific APIs.
- **Edits** · Diagnostic only · `rewrite` no · `transform` no · `transform.rewrite` no · `fix` no

**Review** · `const button = event.target as HTMLButtonElement`

**Preferred** · `if (event.target instanceof HTMLButtonElement) event.target.disabled = true`

**Edge case** · A delegated event might originate from a `<span>` inside the button. Find the intended ancestor when necessary.

[Rule objects](https://ast-grep.github.io/reference/rule.html)

<a id="ts-353-02"></a>

## TS-353.02 · DOM selector result assertions

**Subrule of** [TS-353](partial.md#ts-353) Understand the DOM Hierarchy · Medium confidence

**Useful check** · Review unchecked casts from DOM querySelector results to specific element subtypes in browser code.

**Matcher design** · Anchor on as_expression with an operand call of document.querySelector or a parenthesized spelling. Constrain the asserted type to explicit HTML or SVG subtype identifiers and scope to browser sources.

**Limits** · A cast can be justified by an external template invariant. Aliased receivers and typed querySelector generics can express the same assumption outside this check.

- **Rule types** · Composite primary · Atomic, Relational supporting · Utility N/A
- **Lint** · Hint · `ts-refinement-353-02` · TypeScript · Authored browser modules only
- **Diagnostic** · Keep the selector’s nullable result and narrow the element before using subtype-specific properties.
- **Edits** · Diagnostic only · `rewrite` no · `transform` no · `transform.rewrite` no · `fix` no

**Review** · ` const input = document.querySelector('#email') as HTMLInputElement `

**Preferred** · ` const input = document.querySelector('#email'); if (input instanceof HTMLInputElement) update(input.value) `

**Edge case** · document.querySelector('input') infers HTMLInputElement \| null without needing a cast.

[Rule objects](https://ast-grep.github.io/reference/rule.html)

<a id="ts-370-05"></a>

## TS-370.05 · Find named intersections for review

**Subrule of** [TS-370](poor.md#ts-370) Pay Attention to Compiler Performance · Medium confidence

**Useful check** · In declarations implicated by a compiler trace, inspect aliases that intersect two named object types for possible interface extension.

**Matcher design** · Use the TypeScript contextual pattern `type $NAME = $L & $R` and constrain each operand to `type_identifier`. Inspect resolved declarations before proposing an edit.

**Limits** · Two identifiers can refer to unions, branded primitives, or types with incompatible fields. Interface extension can also affect declaration merging and public behavior.

- **Rule types** · Atomic primary · Relational, Composite, Utility N/A
- **Lint** · No · Search only
- **Edits** · Manual review · `rewrite` no · `transform` no · `transform.rewrite` no · `fix` no

**Review** · ` type Options = CoreOptions & QueueOptions `

**Preferred** · ` interface Options extends CoreOptions, QueueOptions {} `

**Edge case** · type OwnerId = RawId &amp; OwnerBrand may deliberately create a brand.

[TypeScript compiler options](https://www.typescriptlang.org/docs/handbook/compiler-options.html) · [Rule objects](https://ast-grep.github.io/reference/rule.html)

<a id="ts-378"></a>

## TS-378 · Write Modern JavaScript

**Partial AST-Grep → Partial AST-Grep** · Medium confidence · Sol A (Needs SKILL) · Sol B (Needs SKILL)

**Assessed separately**

- [TS-378.01](partial.md#ts-378-01) Find CommonJS in ESM migration scope · Partial AST-Grep

**Decision** · Top-level CommonJS forms give a concrete search for an ES module migration. Feature selection, class adoption, emitted syntax and runtime support still need review in the target Worker.

**Useful check** · Adopt modern syntax when it makes intent clearer and matches the project's target, Worker runtime APIs, and compatibility configuration.

**Matcher design** · Limit legacy syntax searches to the chosen ESM migration scope. Use TC39 proposals and TypeScript release notes to understand features. Inspect the emitted Worker bundle and test new runtime APIs in the intended Workers configuration.

**Limits** · Downlevel syntax emission and runtime API availability are separate. Choosing classes, destructuring, or async functions depends on the design.

- **Rule types** · Composite primary · Atomic, Relational supporting · Utility N/A
- **Lint** · No · Search only
- **Edits** · Manual review · `rewrite` no · `transform` no · `transform.rewrite` no · `fix` no

**Review** · Use a new built-in in a Worker because TypeScript accepted its declarations.

**Preferred** · Use supported async functions for asynchronous I/O and verify any newly adopted built-in in the target Worker.

**Edge case** · A compatibility declaration can make an API type-check while the deployed runtime lacks it.

<details>
<summary>Supporting guidance and routing (4)</summary>

- L380 · SKILL only · TypeScript lets you write modern JavaScript whatever your runtime environment. Take advantage of this by using the language features it enables. In addition to improving your codebase, this will help TypeScript understand your code.
- L381 · Search only · [TS-378.01](partial.md#ts-378-01) · Adopt ES modules (import/export) and classes to facilitate your migration to TypeScript.
- L382 · SKILL only · Use TypeScript to learn about language features like classes, destructuring, and async/await.
- L383 · SKILL only · Check the TC39 GitHub repo and TypeScript release notes to learn about all the latest language features.

</details>

[ast-grep rule cheat sheet](https://ast-grep.github.io/cheatsheet/rule)

<a id="ts-378-01"></a>

## TS-378.01 · Find CommonJS in ESM migration scope

**Subrule of** [TS-378](partial.md#ts-378) Write Modern JavaScript · Medium confidence

**Useful check** · Inventory direct CommonJS imports and exports in files selected for TypeScript and ES module migration. Review class adoption case by case for objects with instance state.

**Matcher design** · Combine top-level patterns for const $NAME = require($SPEC), module.exports = $VALUE, and exports.$NAME = $VALUE. Scope via file globs and constrain the declaration or assignment to the program body.

**Limits** · A local require can shadow CommonJS. Package format, interop, side effects, live exports, and consumers need review before editing.

- **Rule types** · Composite primary · Atomic, Relational supporting · Utility N/A
- **Lint** · No · Search only
- **Edits** · Manual review · `rewrite` no · `transform` no · `transform.rewrite` no · `fix` no

**Review** · ` module.exports = handler `

**Preferred** · ` export default handler `

**Edge case** · A legacy build script may deliberately remain CommonJS even when application code uses modules.

[Rule objects](https://ast-grep.github.io/reference/rule.html)

<a id="ts-385"></a>

## TS-385 · Validating Data Types at Runtime with Zod

**Partial AST-Grep → Partial AST-Grep** · Medium confidence · Sol A (Poor AST-Grep) · Sol B (Poor AST-Grep)

**Assessed separately**

- [TS-385.01](partial.md#ts-385-01) Flag direct request JSON assertions · Partial AST-Grep

**Decision** · A direct cast of request JSON to a payload type flags an actionable candidate for schema validation. Boundary tests still need to verify the schema, failure handling and use of the parsed value.

**Useful check** · Validate untrusted inputs with a Zod schema before business use and handle the parsing outcome at the Worker boundary.

**Matcher design** · Check direct assertions on decoded request bodies in Worker ingress modules. Identify input entry points and verify valid and invalid payloads through their handlers, including how schema failures map to responses or queue outcomes.

**Limits** · A parse call cannot show that the checked value reaches the consumer, that the schema is sufficiently strict, or that failures are handled appropriately.

- **Rule types** · Composite primary · Atomic supporting · Relational, Utility N/A
- **Lint** · No · Search only
- **Edits** · Manual review · `rewrite` no · `transform` no · `transform.rewrite` no · `fix` no

**Review** · A handler parses input and later uses the original unchecked payload.

**Preferred** · A handler passes safeParse data to business logic and maps failures to its invalid-input response.

**Edge case** · Malformed JSON can fail in the JSON decoder before the schema receives a value.

[Workers types](https://developers.cloudflare.com/workers/languages/typescript/) · [Zod parsing](https://zod.dev/basics)

<a id="ts-385-01"></a>

## TS-385.01 · Flag direct request JSON assertions

**Subrule of** [TS-385](partial.md#ts-385) Validating Data Types at Runtime with Zod · Medium confidence

**Useful check** · If inbound handlers require validation, review direct casts from request JSON to specific payload types in those handlers.

**Matcher design** · In designated Worker ingress files, use any for contextual patterns around the direct awaited request.json() call with or without grouping. Include the angle-bracket form only in TypeScript. Exempt a deliberate cast to unknown.

**Limits** · The matcher uses the declared receiver spelling. Aliases, intermediate variables, and helper wrappers need review, and syntax cannot synthesize the intended schema or error handling.

- **Rule types** · Composite primary · Atomic, Utility supporting · Relational N/A
- **Utilities** · [`decoded-request-assertion`](utilities.md#decoded-request-assertion)
- **Lint** · Warning · `ts-refinement-385-01` · TypeScript · Worker entry points and designated boundary adapters
- **Diagnostic** · Validate request JSON with the boundary schema before treating it as a payload.
- **Edits** · Diagnostic only · `rewrite` no · `transform` no · `transform.rewrite` no · `fix` no

**Review** · ` const payload = (await request.json()) as CreateJob `

**Preferred** · ` const payload = CreateJobSchema.parse(await request.json()) `

**Edge case** · const raw = (await request.json()) as unknown preserves uncertainty for a later parser.

[Workers types](https://developers.cloudflare.com/workers/languages/typescript/) · [Zod parsing](https://zod.dev/basics) · [Rule objects](https://ast-grep.github.io/reference/rule.html)

<a id="ts-386"></a>

## TS-386 · Checking Contracts with satisfies

**Partial AST-Grep → Partial AST-Grep** · Medium confidence · Sol A (Needs SKILL) · Sol B (Needs SKILL)

**Assessed separately**

- [TS-386.01](partial.md#ts-386-01) Review assertions on authored registry literals · Partial AST-Grep
- [TS-386.02](strong.md#ts-386-02) Inline object-style Worker contract · Strong AST-Grep

**Decision** · Assertions on literals in designated registries are candidates for satisfies when callers benefit from retaining the declared keys. The change can affect contextual typing and the exported type, so verify the declaration and callers before editing.

**Useful check** · Use satisfies to check a value against a static contract while keeping the expression's resulting inferred type available to consumers.

**Matcher design** · Review object assertions in named registries and require written contracts on enrolled inline Worker exports. At object registries and configuration declarations, check the intended key contract with tsc and inspect the inferred value type callers use. An explicit annotation can be appropriate for a deliberately wider API.

**Limits** · Contextual typing from satisfies can influence inference. The operator is erased and does not validate runtime input.

- **Rule types** · Composite primary · Atomic, Relational supporting · Utility N/A
- **Lint** · No · Search only
- **Edits** · Manual review · `rewrite` no · `transform` no · `transform.rewrite` no · `fix` no

**Review** · A route map annotated as Record&lt;string, Handler&gt; loses its known key set from the value's public type.

**Preferred** · Use const routes = { health: healthHandler } satisfies Record&lt;string, Handler&gt; when callers should see the health key.

**Edge case** · A registry extended by consumers at runtime may intentionally expose a wider key type.

[Workers types](https://developers.cloudflare.com/workers/languages/typescript/)

<a id="ts-386-01"></a>

## TS-386.01 · Review assertions on authored registry literals

**Subrule of** [TS-386](partial.md#ts-386) Checking Contracts with satisfies · Medium confidence

**Useful check** · If a project identifies static registries that should retain their declared keys, review assertions on their object literals for possible satisfies usage.

**Matcher design** · Scope to registry declarations in designated paths. Use `any` for `$OBJ as $TYPE` and the TS angle-bracket assertion, with `$OBJ` constrained to an object literal. Exclude const assertions.

**Limits** · A cast may intentionally widen an exported API or use otherwise unavailable type information. A fix can change inference, so run the compiler and inspect consumers after manual edits.

- **Rule types** · Composite primary · Atomic, Utility supporting · Relational N/A
- **Utilities** · [`unadorned-object-assertion`](utilities.md#unadorned-object-assertion)
- **Lint** · Hint · `ts-refinement-386-01` · TypeScript · Authored registry modules with an explicit contract convention
- **Diagnostic** · Consider satisfies here so the registry is checked and its authored keys stay visible.
- **Edits** · Diagnostic only · `rewrite` no · `transform` no · `transform.rewrite` no · `fix` no

**Review** · ` const registry = { health: healthHandler } as Record<string, Handler> `

**Preferred** · ` const registry = { health: healthHandler } satisfies Record<string, Handler> `

**Edge case** · An object literal wrapped in another assertion may evade the direct-object constraint.

[Workers types](https://developers.cloudflare.com/workers/languages/typescript/) · [Rule objects](https://ast-grep.github.io/reference/rule.html)

<a id="ts-387"></a>

## TS-387 · Using Type Predicates

**Partial AST-Grep → Partial AST-Grep** · Medium confidence · Sol A (Needs SKILL) · Sol B (Needs SKILL)

**Assessed separately**

- [TS-387.01](partial.md#ts-387-01) Unconditional affirmative type guards · Partial AST-Grep
- [TS-387.02](partial.md#ts-387-02) Review truthiness filters used for narrowing · Partial AST-Grep

**Decision** · A truthiness filter can flag a candidate for a predicate when the intent is to remove only nullish values. Verify intent at the call site and check that the predicate's true and false branches support the declared narrowing.

**Useful check** · Use a type predicate when a reusable runtime check needs to narrow callers' values. Check what the predicate promises on both outcomes.

**Matcher design** · Review unconditional true predicates and truthiness callbacks where nullish filtering is intended. Review true and false branches with representative values. Use a compiler-inferred predicate when it captures the intended check and compile representative narrowings.

**Limits** · An explicitly declared predicate can overstate what the implementation proves. Mixed shape-and-value tests can make the false branch unsafe.

- **Rule types** · Relational primary · Atomic supporting · Composite, Utility N/A
- **Lint** · No · Search only
- **Edits** · Manual review · `rewrite` no · `transform` no · `transform.rewrite` no · `fix` no

**Review** · ` function isString(x: string | number): x is string { return typeof x === 'string' && x.length > 0 } `

**Preferred** · ` function isString(x: string | number): x is string { return typeof x === 'string' } `

**Edge case** · An empty string reaches the false branch of the first function even though the signature tells callers that branch contains numbers.

[Narrowing](https://www.typescriptlang.org/docs/handbook/2/narrowing.html)

<a id="ts-387-01"></a>

## TS-387.01 · Unconditional affirmative type guards

**Subrule of** [TS-387](partial.md#ts-387) Using Type Predicates · Medium confidence

**Useful check** · Flag an explicitly declared type predicate whose implementation returns true unconditionally.

**Matcher design** · Select a function_declaration with type_predicate_annotation in its direct return_type field. Use a contextual block pattern for a single immediate return true statement, allowing comments. Exclude bodyless signatures, inferred predicates and nested returns.

**Limits** · A guard can legitimately encode an invariant established elsewhere. Checking the actual runtime contract requires both positive and negative inputs.

- **Rule types** · Relational primary · Atomic supporting · Composite, Utility N/A
- **Lint** · Warning · `ts-refinement-387-01` · TypeScript · Handwritten application source
- **Diagnostic** · Confirm that the predicate rejects invalid input before callers rely on narrowing.
- **Edits** · Diagnostic only · `rewrite` no · `transform` no · `transform.rewrite` no · `fix` no

**Review** · ` function isText(x: unknown): x is string { return true } `

**Preferred** · ` function isText(x: unknown): x is string { return typeof x === "string" } `

**Edge case** · An implementation that always returns a helper result could be equally ineffective while evading this local shape.

[Narrowing](https://www.typescriptlang.org/docs/handbook/2/narrowing.html) · [Relational traversal](https://ast-grep.github.io/guide/rule-config/relational-rule)

<a id="ts-387-02"></a>

## TS-387.02 · Review truthiness filters used for narrowing

**Subrule of** [TS-387](partial.md#ts-387) Using Type Predicates · Medium confidence

**Useful check** · At nullable collection boundaries, review filter(Boolean) when the intent is to remove only null and undefined.

**Matcher design** · Match $VALUES.filter(Boolean) in the selected TypeScript files. Check the element types and intended falsy-value behavior before recommending a nullish predicate.

**Limits** · The receiver may define a custom filter and Boolean may be shadowed. Some callers intentionally remove all falsy values.

- **Rule types** · Atomic primary · Relational, Composite, Utility N/A
- **Lint** · Hint · `ts-refinement-387-02` · TypeScript · Handwritten application source
- **Diagnostic** · If this filter is for nullish values only, use an explicit null or undefined check that narrows the elements.
- **Edits** · Diagnostic only · `rewrite` no · `transform` no · `transform.rewrite` no · `fix` no

**Review** · Given values of type (string \| null)[], values.filter(Boolean) also discards the empty string.

**Preferred** · ` values.filter((value): value is string => value !== null) `

**Edge case** · A flag list may deliberately drop false, so nullish filtering would change behavior.

[Narrowing](https://www.typescriptlang.org/docs/handbook/2/narrowing.html) · [Rule objects](https://ast-grep.github.io/reference/rule.html)

<a id="ts-390"></a>

## TS-390 · Constraining Type Parameters

**Partial AST-Grep → Partial AST-Grep** · Medium confidence · Sol A (Needs SKILL) · Sol B (Needs SKILL)

**Assessed separately**

- [TS-390.01](strong.md#ts-390-01) Find explicit any constraints · Strong AST-Grep

**Decision** · Written extends any is a useful search for a constraint that imposes no required capability. Choosing a useful bound still depends on the operations and relationships the generic promises to callers.

**Useful check** · Constrain a type parameter to the smallest input capability its implementation needs while preserving useful input relationships.

**Matcher design** · Find type parameters written with an explicit any constraint. Check accepted and rejected call sites with TypeScript. Consider `K extends keyof T` for key access and a structural property constraint for required fields.

**Limits** · The syntax cannot show that a constraint captures the intended domain or that a generic is needed.

- **Rule types** · Atomic primary · Relational, Composite, Utility N/A
- **Lint** · No · Search only
- **Edits** · Manual review · `rewrite` no · `transform` no · `transform.rewrite` no · `fix` no

**Review** · ` function idOf<T>(item: T) { return item.id } `

**Preferred** · ` function idOf<T extends { id: string }>(item: T) { return item.id } `

**Edge case** · If only the string ID matters and the input type has no relationship to any other type position, `{ id: string }` may suffice without a generic.

[Functions and generics](https://www.typescriptlang.org/docs/handbook/2/functions.html)

<a id="ts-391"></a>

## TS-391 · Prefer Modules over Namespaces When Possible

**Strong AST-Grep → Partial AST-Grep** · Medium confidence · Sol A (Needs SKILL) · Sol B (Needs SKILL)

**Assessed separately**

- [TS-391.01](strong.md#ts-391-01) Flag authored namespace declarations · Strong AST-Grep

**Decision** · Non-ambient namespaces are precise candidates for an adopted Worker module convention. The overall guidance is partial because module conversion can change public names, initialization and declaration merging.

**Useful check** · Prefer ES modules for application organization when consumers can use explicit imports and exports.

**Matcher design** · Identify namespace declarations outside approved ambient and declaration contexts. Review namespace use for ambient declarations, declaration merging, runtime initialization, and public names. Verify the migration with the compiler, bundle, and consumers.

**Limits** · Moving namespace members can change binding visibility, runtime initialization, or a public API. The proper migration depends on consumers.

- **Rule types** · Composite primary · Atomic, Relational supporting · Utility N/A
- **Lint** · No · Search only
- **Edits** · Manual review · `rewrite` no · `transform` no · `transform.rewrite` no · `fix` no

**Review** · A new Worker groups handlers under an exported namespace to expose them to other modules.

**Preferred** · Export handlers from a module and import the individual functions where needed.

**Edge case** · A declaration augmentation or a merged public class namespace can have a legitimate role.

[Declaration merging](https://www.typescriptlang.org/docs/handbook/declaration-merging.html)

<a id="ts-392"></a>

## TS-392 · Assertion Function usage

**Partial AST-Grep → Partial AST-Grep** · Medium confidence · Sol A (Needs SKILL) · Sol B (Needs SKILL)

**Assessed separately**

- [TS-392.01](partial.md#ts-392-01) Review empty assertion functions · Partial AST-Grep

**Decision** · An assertion with an empty implementation is a concrete review candidate because the signature still narrows callers. A nonempty check can assert the wrong invariant, and an empty assertion can be harmless when it promises no additional information.

**Useful check** · Use an assertion function when successful continuation should imply a runtime-checked invariant. Use a predicate when callers should choose how to handle failure.

**Matcher design** · Find explicitly typed assertion functions with empty implementations. Review the successful exits of each assertion against its declared narrowing. At a Worker boundary, exercise invalid input as well as valid input and type-check a representative caller.

**Limits** · TypeScript trusts the assertion signature. Even a body that does validate something can check the wrong property or skip a branch.

- **Rule types** · Relational primary · Atomic supporting · Composite, Utility N/A
- **Lint** · No · Search only
- **Edits** · Manual review · `rewrite` no · `transform` no · `transform.rewrite` no · `fix` no

**Review** · An assertion of RequestBody only checks that the input is an object.

**Preferred** · assertRequestBody checks the required fields before allowing the handler to continue.

**Edge case** · A request validator that returns a 400 response on failure may be clearer as a parser returning a discriminated result.

[Narrowing](https://www.typescriptlang.org/docs/handbook/2/narrowing.html)

<a id="ts-392-01"></a>

## TS-392.01 · Review empty assertion functions

**Subrule of** [TS-392](partial.md#ts-392) Assertion Function usage · Medium confidence

**Useful check** · Review body-bearing assertion declarations with no statements.

**Matcher design** · Match a function_declaration with asserts_annotation in its return_type field and a direct statement_block body containing only braces and whitespace. Exclude comment-only bodies and bodyless declarations.

**Limits** · This detects empty bodies on function declarations. A nonempty or unrelated body may still narrow unsafely, and a trivial assertion such as asserts x is unknown can be harmless.

- **Rule types** · Relational primary · Atomic supporting · Composite, Utility N/A
- **Lint** · Hint · `ts-refinement-392-01` · TypeScript · Handwritten application source
- **Diagnostic** · Verify the assertion checks its invariant before returning, and add the missing runtime check if needed.
- **Edits** · Diagnostic only · `rewrite` no · `transform` no · `transform.rewrite` no · `fix` no

**Review** · ` function assertText(x: unknown): asserts x is string {} `

**Preferred** · ` function assertText(x: unknown): asserts x is string { if (typeof x !== 'string') throw new TypeError('Expected a string') } `

**Edge case** · An assertion implemented as an explicitly typed arrow function falls outside this matcher.

[Narrowing](https://www.typescriptlang.org/docs/handbook/2/narrowing.html) · [Relational traversal](https://ast-grep.github.io/guide/rule-config/relational-rule)

<a id="ts-393"></a>

## TS-393 · When you have the same number of arguments but different types, you should use a union type instead of function overloads

**Partial AST-Grep → Partial AST-Grep** · Medium confidence · Sol A (Poor AST-Grep) · Sol B (Poor AST-Grep)

**Assessed separately**

- [TS-393.01](partial.md#ts-393-01) Review adjacent primitive overloads · Partial AST-Grep

**Decision** · Adjacent standalone unary overloads for string and number with the same written return type are useful union candidates. Review the complete overload set before editing because a third signature or an input-to-output relationship can preserve information callers need.

**Useful check** · Prefer a union parameter when overloads differ only in accepted input types and consolidation preserves the input and return contract.

**Matcher design** · Locate adjacent unary overloads with the same function name and written return annotation. Review with the TypeScript checker or @typescript-eslint/unified-signatures. Compile a call with a union-typed argument and check that callers still receive the intended return types.

**Limits** · Equal declared arity can hide optional parameters or correlated positions. A union return can discard the precise return type promised by an overload.

- **Rule types** · Relational primary · Atomic, Composite supporting · Utility N/A
- **Lint** · No · Search only
- **Edits** · Manual review · `rewrite` no · `transform` no · `transform.rewrite` no · `fix` no

**Review** · Two size overloads accept string and Uint8Array and each returns number.

**Preferred** · A single size(value: string \| Uint8Array): number accepts either input and permits a union-typed caller.

**Edge case** · parse(text: string): Config and parse(bytes: Uint8Array): BinaryConfig preserve a useful input-to-output relationship.

[Functions and generics](https://www.typescriptlang.org/docs/handbook/2/functions.html) · [Overload consolidation](https://typescript-eslint.io/rules/unified-signatures/)

<a id="ts-393-01"></a>

## TS-393.01 · Review adjacent primitive overloads

**Subrule of** [TS-393](partial.md#ts-393) When you have the same number of arguments but different types, you should use a union type instead of function overloads · Medium confidence

**Useful check** · Surface adjacent standalone overloads with one required parameter that alternates between string and number and the same written return type.

**Matcher design** · Anchor a function_signature using a standalone overload pattern and use precedes with neighbor for a second function_signature. Bind the name and return annotation in ordered all, and use any for the string-to-number and number-to-string orders.

**Limits** · The return annotation is matched structurally. The sketch excludes exported wrappers, methods, optional parameters, generic signatures, and nonadjacent candidates. Review the full overload set before editing.

- **Rule types** · Relational primary · Atomic, Composite supporting · Utility N/A
- **Lint** · Hint · `ts-refinement-393-01` · TypeScript · Handwritten application source
- **Diagnostic** · Check whether this overload pair can share a union parameter while preserving the complete overload contract.
- **Edits** · Diagnostic only · `rewrite` no · `transform` no · `transform.rewrite` no · `fix` no

**Review**

````
function size(v: string): number
function size(v: number): number
function size(v: string | number) { return String(v).length }
````

**Preferred** · ` function size(v: string | number): number { return String(v).length } `

**Edge case** · A third literal overload for a sentinel input may affect which signature a caller receives.

[Functions and generics](https://www.typescriptlang.org/docs/handbook/2/functions.html) · [Overload consolidation](https://typescript-eslint.io/rules/unified-signatures/) · [Relational traversal](https://ast-grep.github.io/guide/rule-config/relational-rule)

<a id="ts-395"></a>

## TS-395 · Declaration Merging

**Poor AST-Grep → Partial AST-Grep** · Medium confidence · Sol A (Needs SKILL) · Sol B (Needs SKILL)

**Assessed separately**

- [TS-395.01](partial.md#ts-395-01) Same-name sibling interfaces · Partial AST-Grep
- [TS-395.02](strong.md#ts-395-02) Locate explicit global augmentations · Strong AST-Grep

**Decision** · Same-name sibling interfaces expose local merge candidates, and explicit global augmentations expose wider scope changes. These checks justify a partial rating while the compiler and runtime tests confirm the resolved symbol and any installed members.

**Useful check** · Use declaration merging when a contract has a deliberate extension point. Keep a shared contract closed when accidental additions would change its meaning.

**Matcher design** · Locate repeated sibling interface names and explicit global augmentations. Review merged interface or augmentation declarations in the TypeScript program, including their scope, module specifier, and owners. For added runtime members, verify the implementation or patch that creates them.

**Limits** · Source patterns cannot establish the merged symbol across files or prove a member added by augmentation exists at runtime.

- **Rule types** · Relational primary · Atomic, Composite supporting · Utility N/A
- **Lint** · No · Search only
- **Edits** · Manual review · `rewrite` no · `transform` no · `transform.rewrite` no · `fix` no

**Review** · Two feature areas add unrelated required fields to a shared interface whose callers expect a closed request contract.

**Preferred** · Keep the shared request type in one exported type alias. Use module augmentation for a library interface explicitly designed to accept extension.

**Edge case** · Adding overloads through merging can affect overload order and inference, even when both declarations compile.

[Declaration merging](https://www.typescriptlang.org/docs/handbook/declaration-merging.html)

<a id="ts-395-01"></a>

## TS-395.01 · Same-name sibling interfaces

**Subrule of** [TS-395](partial.md#ts-395) Declaration Merging · Medium confidence

**Useful check** · Find local repeated interface names while investigating accidental interface merging.

**Matcher design** · Anchor an unwrapped interface_declaration and capture its name using the name field. Use precedes with stopBy end to find a sibling interface_declaration that reuses the name capture. Scope the search to authored TypeScript.

**Limits** · The matcher sees local syntax. It misses cross-file merges and wrapped interface declarations, and sanctioned interface extensions can match.

- **Rule types** · Relational primary · Atomic, Composite supporting · Utility N/A
- **Lint** · No · Search only
- **Edits** · Manual review · `rewrite` no · `transform` no · `transform.rewrite` no · `fix` no

**Review**

````
interface Options { queue: Queue }
interface Options { timeoutMs: number }
````

**Preferred**

````
interface QueueOptions { queue: Queue }
interface RetryOptions { timeoutMs: number }
````

**Edge case** · A plugin registry may intentionally add members through repeated declarations.

[Declaration merging](https://www.typescriptlang.org/docs/handbook/declaration-merging.html) · [Relational traversal](https://ast-grep.github.io/guide/rule-config/relational-rule)

<a id="ts-396"></a>

## TS-396 · Typed Errors for Returns

**Partial AST-Grep → Partial AST-Grep** · Medium confidence · Sol A (Needs SKILL) · Sol B (Needs SKILL)

**Assessed separately**

- [TS-396.01](partial.md#ts-396-01) Review direct throws in Result implementations · Partial AST-Grep
- [TS-396.02](partial.md#ts-396-02) Bare Error values in result paths · Partial AST-Grep

**Decision** · Direct throws in declared result functions and bare Error values returned along designated result paths give distinct candidates for review. Tests and caller contracts determine which outcomes should use stable tags and which faults should reach the failure boundary.

**Useful check** · Return a discriminated error result for expected, recoverable outcomes when callers need to branch. Keep unexpected faults visible at the appropriate boundary.

**Matcher design** · Inspect directly returned Error instances or thrown errors in functions with a written result contract. Name expected outcomes with stable tags. Review how callers handle each tag and how the Worker maps failures to response status or retry behavior.

**Limits** · Throw syntax cannot distinguish business outcomes from unexpected faults, or determine whether a surrounding boundary handles an exception.

- **Rule types** · Relational primary · Atomic, Composite supporting · Utility N/A
- **Lint** · No · Search only
- **Edits** · Manual review · `rewrite` no · `transform` no · `transform.rewrite` no · `fix` no

**Review** · A lookup throws Error('missing') for routine absence and callers parse the message.

**Preferred** · Return { ok: false, code: 'missing' } for routine absence and handle the tag explicitly at the handler boundary.

**Edge case** · A storage outage can still throw if the service's boundary reports it and applies its intended retry policy.

[ast-grep rule cheat sheet](https://ast-grep.github.io/cheatsheet/rule)

<a id="ts-396-01"></a>

## TS-396.01 · Review direct throws in Result implementations

**Subrule of** [TS-396](partial.md#ts-396) Typed Errors for Returns · Medium confidence

**Useful check** · If the project adopts an explicit Result contract, inventory direct body-level throws for review alongside the declared error cases.

**Matcher design** · Anchor throw_statement directly inside the statement_block that is the body of a function_declaration. Use the enclosing function pattern `function $F($$$PARAMS): Result<$V, $E> { $$$BODY }` and a direct inside relation at each level.

**Limits** · A Result contract can intentionally reserve thrown exceptions for unexpected faults. A direct body search skips branches and nested callables. Confirm the behavior expected by callers before changing control flow.

- **Rule types** · Relational primary · Atomic supporting · Composite, Utility N/A
- **Lint** · No · Search only
- **Edits** · Manual review · `rewrite` no · `transform` no · `transform.rewrite` no · `fix` no

**Review** · ` function getUser(): Result<User, 'missing'> { throw new Error('missing') } `

**Preferred** · ` function getUser(): Result<User, 'missing'> { return { ok: false, code: 'missing' } } `

**Edge case** · An exception from a called storage library has no throw_statement in the lookup body.

[Relational traversal](https://ast-grep.github.io/guide/rule-config/relational-rule)

<a id="ts-396-02"></a>

## TS-396.02 · Bare Error values in result paths

**Subrule of** [TS-396](partial.md#ts-396) Typed Errors for Returns · Medium confidence

**Useful check** · Locate direct returns of built-in Error values in a review of functions intended to expose a tagged result.

**Matcher design** · In the reviewed sources, use one any rule with return_statement patterns return new Error($$$ARGS) and return Error($$$ARGS). Compare the hits with the function contract.

**Limits** · A lexical match can find a shadowed Error. It misses aliases, wrapped results and other error classes.

- **Rule types** · Composite primary · Atomic supporting · Relational, Utility N/A
- **Lint** · No · Search only
- **Edits** · Manual review · `rewrite` no · `transform` no · `transform.rewrite` no · `fix` no

**Review** · ` return new Error('Missing record') `

**Preferred** · ` return { ok: false, code: 'missing' } as const `

**Edge case** · An Error returned by a factory can be its intended success value.

[Rule objects](https://ast-grep.github.io/reference/rule.html)

<a id="ts-397"></a>

## TS-397 · the companion object pattern

**Partial AST-Grep → Partial AST-Grep** · Medium confidence · Sol A (Needs SKILL) · Sol B (Needs SKILL)

**Assessed separately**

- [TS-397.01](partial.md#ts-397-01) Repeated literal domains · Partial AST-Grep

**Decision** · A same-name literal union and const object can reveal two independently maintained copies of a domain. Check whether the domain is shared before deriving one from the other, since the type can intentionally describe values the object cannot create.

**Useful check** · Use a same-named value and type when the value is the natural runtime entry point for creating or validating values of that type.

**Matcher design** · Look for matching local type and value declarations that repeat a domain of literal values. Review the exported value and type together in an example import. Derive the type from the value when it is backed by a schema, and check that a type-only consumer can still import it.

**Limits** · Name matching cannot show that the runtime value implements the same contract, or whether grouping the two improves this API.

- **Rule types** · Relational primary · Atomic, Composite supporting · Utility N/A
- **Lint** · No · Search only
- **Edits** · Manual review · `rewrite` no · `transform` no · `transform.rewrite` no · `fix` no

**Review** · Export a Job type and an independently maintained validateJobSchema that diverges when a field changes.

**Preferred** · Export const Job = z.object({ id: z.string() }) and export type Job = z.infer&lt;typeof Job&gt;.

**Edge case** · A class already supplies a value and an instance type. An extra companion object is unnecessary for that pairing.

[Declaration merging](https://www.typescriptlang.org/docs/handbook/declaration-merging.html)

<a id="ts-397-01"></a>

## TS-397.01 · Repeated literal domains

**Subrule of** [TS-397](partial.md#ts-397) the companion object pattern · Medium confidence

**Useful check** · Review same-name type and object declarations that independently enumerate a finite set of values.

**Matcher design** · Anchor a type_alias_declaration with a written union_type in its value field and capture its name. Look for a sibling const object with as const and the captured name using precedes or follows with stopBy end.

**Limits** · The search can also find unions of aliases or object types. Check the actual domains and their consumers before deriving either declaration.

- **Rule types** · Relational primary · Atomic, Composite supporting · Utility N/A
- **Lint** · No · Search only
- **Edits** · Manual review · `rewrite` no · `transform` no · `transform.rewrite` no · `fix` no

**Review**

````
type Phase = 'queued' | 'ready'
const Phase = { Queued: 'queued', Ready: 'complete' } as const
````

**Preferred**

````
const Phase = { Queued: 'queued', Ready: 'ready' } as const
type Phase = typeof Phase[keyof typeof Phase]
````

**Edge case** · The duplicated literals can be deliberate if the type admits remote values the companion does not construct.

[Declaration merging](https://www.typescriptlang.org/docs/handbook/declaration-merging.html) · [Relational traversal](https://ast-grep.github.io/guide/rule-config/relational-rule)

<a id="ts-398"></a>

## TS-398 · The declare Keyword

**Partial AST-Grep → Partial AST-Grep** · Medium confidence · Sol A (Needs SKILL) · Sol B (Poor AST-Grep)

**Assessed separately**

- [TS-398.01](partial.md#ts-398-01) Ambient variables in runtime sources · Partial AST-Grep

**Decision** · Ambient variables in Worker implementation files provide a focused inventory for verifying runtime providers. Inspect the built Worker and exercise the configured binding or injected global to establish that the declared value exists.

**Useful check** · Use declare when describing an API or value supplied elsewhere. Check who provides each referenced runtime value in the Worker.

**Matcher design** · Look for ambient variables in runtime modules where the project expects real values to be imported or injected. Inspect the emitted bundle and run a targeted Worker boundary check with the actual binding or platform global. Use generated binding types or imported declarations when they describe the real provider.

**Limits** · A declaration produces no implementation and may compile even when the named value is absent at runtime.

- **Rule types** · Relational primary · Atomic, Composite supporting · Utility N/A
- **Lint** · No · Search only
- **Edits** · Manual review · `rewrite` no · `transform` no · `transform.rewrite` no · `fix` no

**Review** · ` declare const API_ORIGIN: string followed by fetch(API_ORIGIN) when the runtime supplies API_ORIGIN on env. `

**Preferred** · Read env.API_ORIGIN in the handler using the type generated from the configured binding.

**Edge case** · An ambient declaration can correctly describe a platform global already supplied in the configured runtime.

[Workers types](https://developers.cloudflare.com/workers/languages/typescript/) · [Declaration merging](https://www.typescriptlang.org/docs/handbook/declaration-merging.html)

<a id="ts-398-01"></a>

## TS-398.01 · Ambient variables in runtime sources

**Subrule of** [TS-398](partial.md#ts-398) The declare Keyword · Medium confidence

**Useful check** · Locate ambient variable declarations in Worker implementation files and verify each runtime provider.

**Matcher design** · Within authored runtime TypeScript paths, anchor ambient_declaration with a direct lexical_declaration or variable_declaration child. Exclude declaration and generated files through path scope.

**Limits** · The syntax identifies declared variables. The matcher cannot determine whether tooling actually supplies the value.

- **Rule types** · Relational primary · Atomic, Composite supporting · Utility N/A
- **Lint** · No · Search only
- **Edits** · Manual review · `rewrite` no · `transform` no · `transform.rewrite` no · `fix` no

**Review**

````
declare const CACHE: KVNamespace
CACHE.get('stamp')
````

**Preferred** · The fetch handler reads env.CACHE.get('stamp') from its typed Env argument.

**Edge case** · A bundler explicitly configured to inject BUILD_ID can justify an ambient const declaration.

[Workers types](https://developers.cloudflare.com/workers/languages/typescript/) · [Declaration merging](https://www.typescriptlang.org/docs/handbook/declaration-merging.html) · [Relational traversal](https://ast-grep.github.io/guide/rule-config/relational-rule)

<a id="ts-399"></a>

## TS-399 · Authoring Declaration Files

**Poor AST-Grep → Partial AST-Grep** · Medium confidence · Sol A (Poor AST-Grep) · Sol B (Poor AST-Grep)

**Assessed separately**

- [TS-399.01](partial.md#ts-399-01) Imports in global-script declarations · Partial AST-Grep

**Decision** · A top-level import can unintentionally make a designated global-script declaration file a module, which supplies a useful partial check. Packaged consumer builds still need to verify declaration accuracy and supported entry points.

**Useful check** · Publish declarations that describe the public JavaScript API, including the supported module format and exported names. Generate them where the implementation already carries the types.

**Matcher design** · Inspect top-level imports in files intended to declare globals. For TypeScript sources, inspect declaration output from the build. For handwritten declarations, compile a clean consumer against the packaged files and compare exported names or exercise the corresponding runtime entry points.

**Limits** · Type checking validates the declaration's consistency with the consumer. A handwritten declaration can still misstate what JavaScript exports or returns.

- **Rule types** · Relational primary · Atomic supporting · Composite, Utility N/A
- **Lint** · No · Search only
- **Edits** · Manual review · `rewrite` no · `transform` no · `transform.rewrite` no · `fix` no

**Review** · A handwritten .d.ts advertises a named parse export for an entry point that only provides a default export.

**Preferred** · Align the declaration and package entry points with the actual default export, then check a consumer import.

**Edge case** · A dual-format package may expose different entry paths for import and require, so both claimed formats need consumer coverage.

[Publishing declarations](https://www.typescriptlang.org/docs/handbook/declaration-files/publishing.html)

<a id="ts-399-01"></a>

## TS-399.01 · Imports in global-script declarations

**Subrule of** [TS-399](partial.md#ts-399) Authoring Declaration Files · Medium confidence

**Useful check** · Find top-level imports in reviewed declaration files intended to introduce global names through script scope.

**Matcher design** · Scope the rule to the intended handwritten .d.ts files. Match import_statement with inside program at stopBy neighbor, which includes ordinary and type-only import statements.

**Limits** · A top-level import makes the file a module. Check whether the compiler already treats it as a module, and whether a deliberate declare global block provides the required globals. Confirm how consumers load it before changing anything.

- **Rule types** · Relational primary · Atomic supporting · Composite, Utility N/A
- **Lint** · No · Search only
- **Edits** · Manual review · `rewrite` no · `transform` no · `transform.rewrite` no · `fix` no

**Review**

````
import type { Schema } from 'schema-lib'
interface AppEnv { schema: Schema }
````

**Preferred** · ` interface AppEnv { schema: import('schema-lib').Schema } `

**Edge case** · A .d.ts file intentionally written as a module can import types and use declare global.

[Publishing declarations](https://www.typescriptlang.org/docs/handbook/declaration-files/publishing.html) · [Relational traversal](https://ast-grep.github.io/guide/rule-config/relational-rule)

<a id="ts-400-01"></a>

## TS-400.01 · Optional data coupled to a state

**Subrule of** [TS-400](needs-skill.md#ts-400) Design types to make your code safer and more understandable · Medium confidence

**Useful check** · Review whether payload presence should follow the state of a type with a literal tag and an optional payload.

**Matcher design** · Check one object_type with two immediate property_signature children. Look for a required status with a literal union and an optional value field, or the project’s designated pair. Keep nested object fields outside the search.

**Limits** · The matcher identifies a candidate syntax. Some optional fields are independent of state, and aliased tags may be missed.

- **Rule types** · Composite primary · Atomic, Relational supporting · Utility N/A
- **Lint** · No · Search only
- **Edits** · Manual review · `rewrite` no · `transform` no · `transform.rewrite` no · `fix` no

**Review** · ` type Poll = { status: 'pending' | 'ready', value?: Payload } `

**Preferred** · ` type Poll = { status: 'pending' } | { status: 'ready', value: Payload } `

**Edge case** · An optional trace ID independent of status should remain optional in each branch.

[Rule objects](https://ast-grep.github.io/reference/rule.html)

<a id="ts-401-01"></a>

## TS-401.01 · Correlation of generic indexed arguments

**Subrule of** [TS-401](needs-skill.md#ts-401) Model complex APIs using generic types and type-level programming · Medium confidence

**Useful check** · Review whether a union-valued key can decouple the key and payload in a generic API.

**Matcher design** · Use a contextual function_declaration pattern for function $F&lt;$K extends keyof $MAP&gt;($KEY: $K, $VALUE: $MAP[$K]) { $$$BODY } to identify this common written shape.

**Limits** · This is a candidate search for ordinary function declarations. A union key can make the indexed type a union, while a caller that narrows the key beforehand can be sound.

- **Rule types** · Atomic primary · Relational, Composite, Utility N/A
- **Lint** · No · Search only
- **Edits** · Manual review · `rewrite` no · `transform` no · `transform.rewrite` no · `fix` no

**Review** · ` enqueue(kind, userJob) can type-check when kind is 'user' | 'report' under enqueue<K extends keyof Jobs>(kind: K, payload: Jobs[K]). `

**Preferred**

````
type JobArgs = { [K in keyof Jobs]: [kind: K, payload: Jobs[K]] }[keyof Jobs]
The enqueue function accepts ...args: JobArgs.
````

**Edge case** · A single discriminated input object can also preserve the relationship.

[Type tests](https://vitest.dev/guide/testing-types.html) · [Functions and generics](https://www.typescriptlang.org/docs/handbook/2/functions.html) · [Rule objects](https://ast-grep.github.io/reference/rule.html)

<a id="ts-402"></a>

## TS-402 · Use `Unions` to explicitly describe/define multiple possible types.

**Needs SKILL → Partial AST-Grep** · Medium confidence · Sol A (Needs SKILL) · Sol B (Needs SKILL)

**Assessed separately**

- [TS-402.01](strong.md#ts-402-01) Top types in explicit unions · Strong AST-Grep
- [TS-402.02](partial.md#ts-402-02) Broad string parameter in a literal switch · Partial AST-Grep

**Decision** · Direct any or unknown union members can erase distinctions, and a string parameter dispatched through literal cases is worth reviewing for a closed union. These checks support part of the guidance while the producer contract determines which alternatives are valid.

**Useful check** · Describe a closed set of valid alternatives with a union. Use a tag when variants carry different required fields.

**Matcher design** · Look for explicitly written any or unknown in a union that is intended to enumerate distinct cases. Review boundary contracts against the producer and every consumer. Try constructing invalid combinations and make sure TypeScript rejects them.

**Limits** · The producer's contract determines whether the set is closed. Incoming JSON still needs runtime validation.

- **Rule types** · Relational primary · Atomic, Composite supporting · Utility N/A
- **Lint** · No · Search only
- **Edits** · Manual review · `rewrite` no · `transform` no · `transform.rewrite` no · `fix` no

**Review** · ` type Job = { kind: 'put' | 'delete', key: string, value?: string } `

**Preferred** · ` type Job = { kind: 'put', key: string, value: string } | { kind: 'delete', key: string } `

**Edge case** · A public endpoint that accepts extension-defined event names may intentionally keep its event name open.

[Narrowing](https://www.typescriptlang.org/docs/handbook/2/narrowing.html)

<a id="ts-402-02"></a>

## TS-402.02 · Broad string parameter in a literal switch

**Subrule of** [TS-402](partial.md#ts-402) Use `Unions` to explicitly describe/define multiple possible types. · Medium confidence

**Useful check** · Review a broad string parameter for a literal union when its switch handles a closed set of modes.

**Matcher design** · In ordered all, first capture a named string parameter. Locate a switch with the same name in its parenthesized value within that function, stopping at nested functions. Require multiple direct switch_case children with string literal values. Review shadowing and defaults that permit other strings.

**Limits** · The search compares identifier spelling. A nested binding or an open fallback can make a hit irrelevant, and alias-based dispatch can be missed.

- **Rule types** · Relational primary · Atomic, Composite, Utility supporting
- **Utilities** · [`literal-switch-parameter`](utilities.md#literal-switch-parameter)
- **Lint** · No · Search only
- **Edits** · Manual review · `rewrite` no · `transform` no · `transform.rewrite` no · `fix` no

**Review** · ` function run(mode: string) { switch (mode) { case 'full': return 1; case 'delta': return 2; default: throw new RangeError() } } `

**Preferred** · ` function run(mode: 'full' | 'delta') { switch (mode) { case 'full': return 1; case 'delta': return 2; default: throw new RangeError() } } `

**Edge case** · An HTTP handler can accept any method string and use a default branch to send a 405.

[Narrowing](https://www.typescriptlang.org/docs/handbook/2/narrowing.html) · [Relational traversal](https://ast-grep.github.io/guide/rule-config/relational-rule)

<a id="ts-403"></a>

## TS-403 · Apply Narrowing by using checks like `typeof` to determine which type is possible at a particular point in the code.

**Partial AST-Grep → Partial AST-Grep** · Medium confidence · Sol A (Poor AST-Grep) · Sol B (Poor AST-Grep)

**Assessed separately**

- [TS-403.01](strong.md#ts-403-01) Literal null tag in typeof comparisons · Strong AST-Grep

**Decision** · A comparison against the literal string 'null' exposes a concrete narrowing error. TypeScript control-flow analysis and runtime tests of boundary guards cover the broader requirement.

**Useful check** · Narrow before using variant-specific operations. Use typeof for primitive types and a null check for values that can be null.

**Matcher design** · Inspect comparisons between a typeof result and the string literal "null". Run tsc --noEmit with the Worker project's strictNullChecks enabled. Review and test both outcomes of boundary guards, especially custom predicates.

**Limits** · TypeScript follows control flow through assignments, early returns and discriminants. A syntax search for nearby checks cannot establish the type at the use site, and the compiler trusts user-written type predicates.

- **Rule types** · Composite primary · Atomic supporting · Relational, Utility N/A
- **Lint** · No · Search only
- **Edits** · Manual review · `rewrite` no · `transform` no · `transform.rewrite` no · `fix` no

**Review** · ` const traceId = request.headers.get('trace-id'); return traceId.trim() `

**Preferred** · ` const traceId = request.headers.get('trace-id'); return traceId === null ? '' : traceId.trim() `

**Edge case** · An early return via if (traceId === null) can narrow a later call outside the if block.

<details>
<summary>Supporting guidance and routing (1)</summary>

- L404 · SKILL only · Narrowing, or “refinement,” is the process by which TypeScript goes from a broad type to a more specific one. Perhaps the most common example of this is null checking

</details>

[Narrowing](https://www.typescriptlang.org/docs/handbook/2/narrowing.html)

<a id="ts-405"></a>

## TS-405 · Analyze code for `Generics`, when should we use them?

**Needs SKILL → Partial AST-Grep** · Medium confidence · Sol A (Needs SKILL) · Sol B (Needs SKILL)

**Assessed separately**

- [TS-405.01](partial.md#ts-405-01) Constrained type parameter in a single parameter · Partial AST-Grep

**Decision** · A constrained type parameter used for the sole argument of a void function gives reviewers a concrete place to check whether the generic signature benefits callers. Preserving inference and caller compatibility requires type-aware review.

**Useful check** · Use a type parameter when the signature needs to express a relationship that varies across callers.

**Matcher design** · Flag a simple constrained parameter used only once in a void signature. Check the bound, implementation and consumers with type-aware no-unnecessary-type-parameters lint before changing an API. Compare representative call sites. Check whether keeping an input's element type in the output, correlating arguments, or carrying a type through a container matters to callers.

**Limits** · A compiler can verify the inferred relationship. Choosing which relationships to expose is an API decision.

- **Rule types** · Atomic primary · Relational, Composite, Utility N/A
- **Lint** · No · Search only
- **Edits** · Manual review · `rewrite` no · `transform` no · `transform.rewrite` no · `fix` no

**Review** · ` function first(values: readonly unknown[]): unknown { return values[0] } when callers need the original element type `

**Preferred** · ` function first<T>(values: readonly T[]): T | undefined { return values[0] } `

**Edge case** · A counter that reads only an array's length can accept readonly unknown[] and return number.

<details>
<summary>Supporting guidance and routing (1)</summary>

- L406 · SKILL only · They express relationships between types.

</details>

[Functions and generics](https://www.typescriptlang.org/docs/handbook/2/functions.html)

<a id="ts-405-01"></a>

## TS-405.01 · Constrained type parameter in a single parameter

**Subrule of** [TS-405](partial.md#ts-405) Analyze code for `Generics`, when should we use them? · Medium confidence

**Useful check** · Review simple void functions whose signature uses a type parameter once to see whether the bound alone describes the contract.

**Matcher design** · Anchor on function $F&lt;$T extends $BOUND&gt;($ARG: $T): void { $$$BODY } with the same simple type name in the declaration and parameter annotation. Inspect the body and bound for other uses.

**Limits** · A bound can refer back to the type parameter. Replacing the type parameter with its bound can also change acceptance of object literals with extra properties or break explicit type arguments.

- **Rule types** · Atomic primary · Relational, Composite, Utility N/A
- **Lint** · No · Search only
- **Edits** · Manual review · `rewrite` no · `transform` no · `transform.rewrite` no · `fix` no

**Review** · ` function record<T extends HasId>(item: T): void { recordId(item.id) } `

**Preferred** · ` function record(item: HasId): void { recordId(item.id) } `

**Edge case** · A call like record({ id: '1', source: 'queue' }) can infer a subtype and pass the generic signature while failing excess-property checking against HasId.

[Functions and generics](https://www.typescriptlang.org/docs/handbook/2/functions.html) · [Rule objects](https://ast-grep.github.io/reference/rule.html)
