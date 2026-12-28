# Matcher utilities

[Rule catalog](index.md) · [Review data](review-results.json) · [Original utility proposals](../typescript/utilities.md)

Shared predicates live in the configured utility directory. Local predicates live inside one rule. The lists below include dependencies reached through other predicates. Follow a consumer to its positive cases, exclusions and snapshot ranges.

The [independent review](index.md#independent-review) exercised these predicates through their consumers in each supported parser. The consumer pages and structured review carry the exact parser evidence and any follow-up.

## Shared predicates

### any-assertion

Follow parentheses around an assertion or its `any` type. TypeScript supports angle assertions and `as`. TSX uses `as`.

[TypeScript](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/utils/typescript/any-assertion.yml) · [TSX](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/utils/tsx/any-assertion-tsx.yml) · Used by [`ts-refinement-133-03`](lint/ts-refinement-133-03.md), [`ts-refinement-153-01`](lint/ts-refinement-153-01.md)

Uses [`explicit-any`](#explicit-any).

### callable-boundary

Identify the nearest relevant arrow, function, generator or method when a consumer needs to stop traversal at another callable.

[TypeScript](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/utils/typescript/callable-boundary.yml) · [TSX](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/utils/tsx/callable-boundary-tsx.yml) · Used by [TS-008.01, TS-346.01, TS-385.01](scoped/ts-refinement-008-01.md), [TS-043.01](search/ts-refinement-043-01.md), [TS-051.01](search/ts-refinement-051-01.md), [TS-091.02](lint/ts-refinement-091-02.md), [TS-096.01](scoped/ts-refinement-096-01.md), [TS-158.03](lint/ts-refinement-158-03.md), [TS-225.01](lint/ts-refinement-225-01.md), [TS-288.03](scoped/ts-refinement-288-03.md), [TS-402.02, TS-091.01](search/ts-refinement-402-02.md)

### direct-any-catch

Select the explicit `any` token directly annotating an identifier in a catch clause. A token in the catch body belongs to another context.

[TypeScript](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/utils/typescript/direct-any-catch.yml) · [TSX](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/utils/tsx/direct-any-catch-tsx.yml) · Used by [TS-147.01](lint/ts-refinement-147-01.md), [TS-158.01](lint/ts-refinement-158-01.md)

Uses [`explicit-any`](#explicit-any).

### direct-any-return

The local `at-return` predicate walks outward from `any` through parentheses or a one-operand union. Stop at a callable result, including the direct result of a function type. A generic wrapper stops this walk.

[TypeScript](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/utils/typescript/direct-any-return.yml) · [TSX](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/utils/tsx/direct-any-return-tsx.yml) · Used by [TS-133.01](lint/ts-refinement-133-01.md), [TS-158.01](lint/ts-refinement-158-01.md)

Uses [`explicit-any`](#explicit-any), [`singleton-union`](#singleton-union).

### direct-export

Select an export whose declaration is a function, class, interface or type alias. An export list by itself has no direct declaration.

[TypeScript](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/utils/typescript/direct-export.yml) · [TSX](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/utils/tsx/direct-export-tsx.yml) · Used by [`ts-refinement-008-01`](scoped/ts-refinement-008-01.md), [`ts-refinement-220-03`](scoped/ts-refinement-220-03.md)

### direct-union-top-type

Select a direct `any` or `unknown` member of a genuine union. Look through a leading-bar node only when another alternative follows.

[TypeScript](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/utils/typescript/direct-union-top-type.yml) · [TSX](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/utils/tsx/direct-union-top-type-tsx.yml) · Used by [TS-158.01](lint/ts-refinement-158-01.md), [TS-402.01](lint/ts-refinement-402-01.md)

Uses [`singleton-union`](#singleton-union).

### double-assertion

Select the outermost assertion of a contiguous chain when an earlier cast uses `any` or `unknown`. Parentheses preserve the chain. A call or other intervening expression separates chains.

[TypeScript](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/utils/typescript/double-assertion.yml) · [TSX](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/utils/tsx/double-assertion-tsx.yml) · Used by [TS-142.01](lint/ts-refinement-142-01.md), [TS-158.02](lint/ts-refinement-158-02.md)

### empty-array

Require an array with only brackets and optional comments. A comma creates a sparse slot even when there is no named element.

[TypeScript](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/utils/typescript/empty-array.yml) · [TSX](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/utils/tsx/empty-array-tsx.yml) · Used by [TS-043.01](search/ts-refinement-043-01.md), [TS-048.01](search/ts-refinement-048-01.md)

### explicit-any

Match a predefined type whose full spelling is `any`. A string literal or identifier with the same text has a different node kind.

[TypeScript](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/utils/typescript/explicit-any.yml) · [TSX](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/utils/tsx/explicit-any-tsx.yml) · Used by [`ts-refinement-133-01`](lint/ts-refinement-133-01.md), [`ts-refinement-133-03`](lint/ts-refinement-133-03.md), [`ts-refinement-147-01`](lint/ts-refinement-147-01.md), [`ts-refinement-147-02`](scoped/ts-refinement-147-02.md), [`ts-refinement-153-01`](lint/ts-refinement-153-01.md), [`ts-refinement-158-01`](lint/ts-refinement-158-01.md), [`ts-refinement-236-02`](lint/ts-refinement-236-02.md)

### exported-initializer

Follow grouping to a variable initializer declared directly by an export. This separates the exported-value warning from other double assertions.

[TypeScript](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/utils/typescript/exported-initializer.yml) · [TSX](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/utils/tsx/exported-initializer-tsx.yml) · Used by [TS-142.01](lint/ts-refinement-142-01.md), [TS-158.02](lint/ts-refinement-158-02.md)

Uses [`exported-initializer`](#exported-initializer).

### literal-union

Follow grouping and validate every literal leaf. Require a genuine multiple-arm union, including a union inside a grouped leading-separator branch.

[TypeScript](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/utils/typescript/literal-union.yml) · [TSX](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/utils/tsx/literal-union-tsx.yml) · Used by [`ts-refinement-397-01`](search/ts-refinement-397-01.md), [`ts-refinement-400-01`](search/ts-refinement-400-01.md)

Uses [`singleton-union`](#singleton-union).

### nonambient-declaration

Accept an enum or named module form only when no enclosing declaration is ambient. Each consumer restricts the declaration kind and name.

[TypeScript](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/utils/typescript/nonambient-declaration.yml) · [TSX](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/utils/tsx/nonambient-declaration-tsx.yml) · Used by [TS-335.01](lint/ts-refinement-335-01.md), [TS-391.01](lint/ts-refinement-391-01.md)

### optional-property

Check for the optional marker directly on a property signature. A required property whose value admits undefined is a separate shape.

[TypeScript](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/utils/typescript/optional-property.yml) · [TSX](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/utils/tsx/optional-property-tsx.yml) · Used by [`ts-refinement-066-01`](scoped/ts-refinement-066-01.md), [`ts-refinement-085-02`](search/ts-refinement-085-02.md), [`ts-refinement-101-02`](search/ts-refinement-101-02.md), [`ts-refinement-400-01`](search/ts-refinement-400-01.md)

### read-access

Follow immediate field relationships through transparent expressions and destination patterns. Retain reads in computed keys, default expressions, receivers, indexes, object values and call arguments.

[TypeScript](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/utils/typescript/read-access.yml) · [TSX](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/utils/tsx/read-access-tsx.yml) · Used by [`ts-refinement-091-02`](lint/ts-refinement-091-02.md), [`ts-refinement-133-03`](lint/ts-refinement-133-03.md), [`ts-refinement-225-01`](lint/ts-refinement-225-01.md)

### simple-index-key

Select a predefined type. The consumer must constrain the `index_type` field and the key spelling so a numeric value type cannot match.

[TypeScript](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/utils/typescript/simple-index-key.yml) · [TSX](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/utils/tsx/simple-index-key-tsx.yml) · Used by [TS-326.01](search/ts-refinement-326-01.md), [TS-330](lint/ts-refinement-330.md)

### singleton-union

Recognize a union node with a leading bar and a single operand. Comments do not add operands. This keeps `| any` distinct from `| any | T`.

[TypeScript](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/utils/typescript/singleton-union.yml) · [TSX](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/utils/tsx/singleton-union-tsx.yml) · Used by [`ts-refinement-085-01`](lint/ts-refinement-085-01.md), [`ts-refinement-133-01`](lint/ts-refinement-133-01.md), [`ts-refinement-158-01`](lint/ts-refinement-158-01.md), [`ts-refinement-210-01`](search/ts-refinement-210-01.md), [`ts-refinement-397-01`](search/ts-refinement-397-01.md), [`ts-refinement-400-01`](search/ts-refinement-400-01.md), [`ts-refinement-402-01`](lint/ts-refinement-402-01.md)

### typed-doc-tag

Match a braced parameter or return type at a conventional documentation line start, including unstarred continuation lines. Standalone and fenced examples qualify for the lexical inventory.

[TypeScript](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/utils/typescript/typed-doc-tag.yml) · [TSX](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/utils/tsx/typed-doc-tag-tsx.yml) · Used by [`ts-refinement-266-02`](scoped/ts-refinement-266-02.md)

### unadorned-object-assertion

Recognize an assertion on an object literal through optional grouping. Exclude const assertions. Consumers select handler, binding or registry contexts.

[TypeScript](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/utils/typescript/unadorned-object-assertion.yml) · [TSX](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/utils/tsx/unadorned-object-assertion-tsx.yml) · Used by [TS-009.01](scoped/ts-refinement-009-01.md), [TS-288.01](lint/ts-refinement-288-01.md), [TS-386.01](scoped/ts-refinement-386-01.md)

### untyped-receiver-access

Match a member or indexed access with an immediately asserted `any` receiver. Grouping is transparent. A cast in an argument or beneath another target type does not qualify.

[TypeScript](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/utils/typescript/untyped-receiver-access.yml) · [TSX](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/utils/tsx/untyped-receiver-access-tsx.yml) · Used by [TS-133.03](lint/ts-refinement-133-03.md), [TS-153.01](lint/ts-refinement-153-01.md)

Uses [`any-assertion`](#any-assertion).

### written-instance-constructor

Recognize ordinary bare and quoted instance constructor names. The parameter-property rule also selects escaped names as candidates for the TypeScript verifier.

[TypeScript](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/utils/typescript/written-instance-constructor.yml) · [TSX](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/utils/tsx/written-instance-constructor-tsx.yml) · Used by [`ts-refinement-335-02`](lint/ts-refinement-335-02.md), [`ts-refinement-335-04`](search/ts-refinement-335-04.md)

## Local predicates

The entries below describe predicates from the original catalog. The current local predicate names and their definitions are linked from each rule page.

<a id="ts-refinement-008-01-awaited-request"></a>

### awaited-request · TS-008.01, TS-346.01, TS-385.01

Recognize an awaited body read, including parenthesized forms, in the TypeScript assertion branch.

[Consumer and tests](scoped/ts-refinement-008-01.md) · [Definition](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/rules/typescript/scoped/ts-refinement-008-01.yml)

<a id="ts-refinement-008-01-grouped-await"></a>

### grouped-await · TS-008.01, TS-346.01, TS-385.01

Unwrap a parenthesized awaited request read. The recursive step consumes one wrapper.

[Consumer and tests](scoped/ts-refinement-008-01.md) · [Definition](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/rules/typescript/scoped/ts-refinement-008-01.yml)

<a id="ts-refinement-008-01-json-parse"></a>

### json-parse · TS-008.01, TS-346.01, TS-385.01

Follow grouping to a direct JSON parse call with one argument or with a reviver.

[Consumer and tests](scoped/ts-refinement-008-01.md) · [Definition](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/rules/typescript/scoped/ts-refinement-008-01.yml)

<a id="ts-refinement-008-01-request-json"></a>

### request-json · TS-008.01, TS-346.01, TS-385.01

Bind the receiver of a zero-argument JSON body read through optional parentheses and compare it with the owning parameter.

[Consumer and tests](scoped/ts-refinement-008-01.md) · [Definition](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/rules/typescript/scoped/ts-refinement-008-01.yml)

<a id="ts-refinement-008-01-request-owner"></a>

### request-owner · TS-008.01, TS-346.01, TS-385.01

Relate the request receiver to the first fetch argument or a named request decoder parameter. Stop at another callable.

[Consumer and tests](scoped/ts-refinement-008-01.md) · [Definition](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/rules/typescript/scoped/ts-refinement-008-01.yml)

<a id="ts-refinement-008-01-unknown-type"></a>

### unknown-type · TS-008.01, TS-346.01, TS-385.01

Allow explicit `unknown`, including grouping, as a boundary type for further validation.

[Consumer and tests](scoped/ts-refinement-008-01.md) · [Definition](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/rules/typescript/scoped/ts-refinement-008-01.yml)

<a id="ts-refinement-009-01-asserted-handler"></a>

### asserted-handler · TS-009.01

Recognize grouped default exports and grouped inline objects asserted to the selected handler type.

[Consumer and tests](scoped/ts-refinement-009-01.md) · [Definition](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/rules/typescript/scoped/ts-refinement-009-01.yml)

<a id="ts-refinement-009-01-handler-target"></a>

### handler-target · TS-009.01

Recognize bare and parameterized spellings of the Worker handler contract.

[Consumer and tests](scoped/ts-refinement-009-01.md) · [Definition](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/rules/typescript/scoped/ts-refinement-009-01.yml)

<a id="ts-refinement-015-01-scalar-local"></a>

### scalar-local · TS-005.01, TS-015.01

Require a single plain identifier with a matching primitive annotation and literal. The outer rule supplies the `let` and function-body restrictions.

[Consumer and tests](lint/ts-refinement-015-01.md) · [Definition](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/rules/typescript/lint/ts-refinement-015-01.yml)

<a id="ts-refinement-066-01-broad-return"></a>

### broad-return · TS-066.01

Unwrap outer parentheses before looking for optional object members or nullable unions in a result annotation.

[Consumer and tests](scoped/ts-refinement-066-01.md) · [Definition](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/rules/typescript/scoped/ts-refinement-066-01.yml)

<a id="ts-refinement-066-01-nullable-branch"></a>

### nullable-branch · TS-066.01

Follow outer grouping and union branches to a directly written nullish result.

[Consumer and tests](scoped/ts-refinement-066-01.md) · [Definition](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/rules/typescript/scoped/ts-refinement-066-01.yml)

<a id="ts-refinement-072-01-declaration"></a>

### declaration · TS-072.01

Check the adjacent function declaration and its parameter annotation. The owning rule supplies the documentation policy and the applicable annotation shapes.

[Consumer and tests](search/ts-refinement-072-01.md) · [Definition](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/rules/typescript/search/ts-refinement-072-01.yml)

<a id="ts-refinement-072-02-declaration"></a>

### declaration · TS-072.02

Check the adjacent function declaration and its parameter annotation. The owning rule supplies the documentation policy and the applicable annotation shapes.

[Consumer and tests](search/ts-refinement-072-02.md) · [Definition](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/rules/typescript/search/ts-refinement-072-02.yml)

<a id="ts-refinement-077-01-explicit-nullish-type"></a>

### explicit-nullish-type · TS-077.01

Follow parentheses and union members one level at a time until reaching `null` or `undefined`. Other type constructors stop recursion.

[Consumer and tests](lint/ts-refinement-077-01.md) · [Definition](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/rules/typescript/lint/ts-refinement-077-01.yml)

<a id="ts-refinement-085-01-union-property"></a>

### union-property · TS-085.01

Require multiple direct union operands under a property annotation. Ignore a leading bar on a single operand.

[Consumer and tests](lint/ts-refinement-085-01.md) · [Definition](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/rules/typescript/lint/ts-refinement-085-01.yml)

<a id="ts-refinement-096-01-configured-lookup"></a>

### configured-lookup · TS-096.01

Restrict return inspection to the named lookup or parser in the sample module.

[Consumer and tests](scoped/ts-refinement-096-01.md) · [Definition](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/rules/typescript/scoped/ts-refinement-096-01.yml)

<a id="ts-refinement-107-01-plain-parameter"></a>

### plain-parameter · TS-107.01

Accept a required, unmodified identifier in formal parameters. Exclude initializers, decorators and parameter properties before comparing the two endpoints.

[Consumer and tests](lint/ts-refinement-107-01.md) · [Definition](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/rules/typescript/lint/ts-refinement-107-01.yml)

<a id="ts-refinement-153-01-asserted-global"></a>

### asserted-global · TS-153.01

Follow parentheses around a cast that directly asserts a supported global identifier.

[Consumer and tests](lint/ts-refinement-153-01.md) · [Definition](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/rules/typescript/lint/ts-refinement-153-01.yml)

<a id="ts-refinement-153-01-global-name"></a>

### global-name · TS-153.01

Accept `globalThis`, `self` or `window` through grouping. Stop at calls and other expressions.

[Consumer and tests](lint/ts-refinement-153-01.md) · [Definition](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/rules/typescript/lint/ts-refinement-153-01.yml)

<a id="ts-refinement-158-03-named-target"></a>

### named-target · TS-158.03

Capture the receiver of a direct property or element write through optional parentheses and compare it to a parameter of the owning function.

[Consumer and tests](lint/ts-refinement-158-03.md) · [Definition](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/rules/typescript/lint/ts-refinement-158-03.yml)

<a id="ts-refinement-183-01-non-comment"></a>

### non-comment · TS-183.01

Stop at the next substantive sibling so only comments can separate the selected overloads.

[Consumer and tests](search/ts-refinement-183-01.md) · [Definition](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/rules/typescript/search/ts-refinement-183-01.yml)

<a id="ts-refinement-183-01-overload-name"></a>

### overload-name · TS-183.01

Capture the name of a function signature for equality with its sibling overload.

[Consumer and tests](search/ts-refinement-183-01.md) · [Definition](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/rules/typescript/search/ts-refinement-183-01.yml)

<a id="ts-refinement-210-01-recursive-child"></a>

### recursive-child · TS-210.01

Match a generic application with the alias name or recurse through another supported wrapper.

[Consumer and tests](search/ts-refinement-210-01.md) · [Definition](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/rules/typescript/search/ts-refinement-210-01.yml)

<a id="ts-refinement-210-01-singleton-intersection"></a>

### singleton-intersection · TS-210.01

Recognize a leading ampersand with just one operand, ignoring comments when counting operands.

[Consumer and tests](search/ts-refinement-210-01.md) · [Definition](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/rules/typescript/search/ts-refinement-210-01.yml)

<a id="ts-refinement-210-01-wrapped-branch"></a>

### wrapped-branch · TS-210.01

Unwrap grouped conditional branches and reject single-operand union and intersection wrappers.

[Consumer and tests](search/ts-refinement-210-01.md) · [Definition](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/rules/typescript/search/ts-refinement-210-01.yml)

<a id="ts-refinement-210-01-wrapped-self"></a>

### wrapped-self · TS-210.01

Look for a recursive child directly inside a union, intersection or tuple.

[Consumer and tests](search/ts-refinement-210-01.md) · [Definition](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/rules/typescript/search/ts-refinement-210-01.yml)

<a id="ts-refinement-220-01-exhaustiveness-marker"></a>

### exhaustiveness-marker · TS-220.01

Recognize the selected never annotation, satisfies check or explicit assertion call on the configured discriminated value.

[Consumer and tests](scoped/ts-refinement-220-01.md) · [Definition](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/rules/typescript/scoped/ts-refinement-220-01.yml)

<a id="ts-refinement-231-01-registry-contract"></a>

### registry-contract · TS-231.01

Recognize the configured key type in a direct `Record` application. Both the annotation and `satisfies` branches reuse the same test.

[Consumer and tests](scoped/ts-refinement-231-01.md) · [Definition](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/rules/typescript/scoped/ts-refinement-231-01.yml)

<a id="ts-refinement-231-01-registry-name"></a>

### registry-name · TS-231.01

Match the registry identifier exactly. The example uses `outcomes` and the enrollment can replace it.

[Consumer and tests](scoped/ts-refinement-231-01.md) · [Definition](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/rules/typescript/scoped/ts-refinement-231-01.yml)

<a id="ts-refinement-263-01-exported-name"></a>

### exported-name · TS-263.01

Check for an explicit export of the captured name before treating its declaration as an API gap.

[Consumer and tests](scoped/ts-refinement-263-01.md) · [Definition](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/rules/typescript/scoped/ts-refinement-263-01.yml)

<a id="ts-refinement-263-01-local-type-annotation"></a>

### local-type-annotation · TS-263.01

Compare a direct annotation to the captured type identifier without following nested type arguments.

[Consumer and tests](scoped/ts-refinement-263-01.md) · [Definition](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/rules/typescript/scoped/ts-refinement-263-01.yml)

<a id="ts-refinement-263-01-signature-export"></a>

### signature-export · TS-263.01

Find a directly exported function mentioning the captured local type in its signature. Account for a shadowing type parameter.

[Consumer and tests](scoped/ts-refinement-263-01.md) · [Definition](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/rules/typescript/scoped/ts-refinement-263-01.yml)

<a id="ts-refinement-288-01-nested-assertion"></a>

### nested-assertion · TS-288.01

Follow grouping to check whether an operand already contains an assertion at the next level.

[Consumer and tests](lint/ts-refinement-288-01.md) · [Definition](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/rules/typescript/lint/ts-refinement-288-01.yml)

<a id="ts-refinement-288-01-single-assertion"></a>

### single-assertion · TS-288.01

Select one ordinary initializer assertion and exclude const or already asserted operands.

[Consumer and tests](lint/ts-refinement-288-01.md) · [Definition](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/rules/typescript/lint/ts-refinement-288-01.yml)

<a id="ts-refinement-318-01-inline-object"></a>

### inline-object · TS-318.01

Bind a directly written object type on a property to compare it with a sibling shape.

[Consumer and tests](search/ts-refinement-318-01.md) · [Definition](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/rules/typescript/search/ts-refinement-318-01.yml)

<a id="ts-refinement-335-04-instance-constructor"></a>

### instance-constructor · TS-335.04

Recognize instance constructors by name, including quoted spellings. The static modifier keeps an ordinary static method out of this exclusion.

[Consumer and tests](search/ts-refinement-335-04.md) · [Definition](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/rules/typescript/search/ts-refinement-335-04.yml)

This predicate supports a diagnostic search only. The separately invoked [explicit fix CLI](index.md#automatic-source-edits) limits TS-335.04 to one verified method in one selected file and skips uncertain syntax.

<a id="ts-refinement-353-02-element-type"></a>

### element-type · TS-353.02

Limit the target spelling to the supported HTML and SVG element types.

[Consumer and tests](scoped/ts-refinement-353-02.md) · [Definition](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/rules/typescript/scoped/ts-refinement-353-02.yml)

<a id="ts-refinement-353-02-selector-result"></a>

### selector-result · TS-353.02

Follow parentheses to an unparameterized query on the document.

[Consumer and tests](scoped/ts-refinement-353-02.md) · [Definition](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/rules/typescript/scoped/ts-refinement-353-02.yml)

<a id="ts-refinement-386-02-handler-contract"></a>

### handler-contract · TS-386.02

Match the configured `ExportedHandler` type application. Enrollment can replace the example environment identifier `Env`.

[Consumer and tests](scoped/ts-refinement-386-02.md) · [Definition](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/rules/typescript/scoped/ts-refinement-386-02.yml)

<a id="ts-refinement-386-02-unchecked-object"></a>

### unchecked-object · TS-386.02

Select a direct handler object or one with an unmatched outer `satisfies` target. The consumer restricts the expression to the export value.

[Consumer and tests](scoped/ts-refinement-386-02.md) · [Definition](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/rules/typescript/scoped/ts-refinement-386-02.yml)

<a id="ts-refinement-395-01-named-interface"></a>

### named-interface · TS-395.01

Capture the interface name and reuse it to check sibling declarations.

[Consumer and tests](search/ts-refinement-395-01.md) · [Definition](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/rules/typescript/search/ts-refinement-395-01.yml)

<a id="ts-refinement-397-01-companion"></a>

### companion · TS-397.01

Find an object declared with the same name as the alias and a const assertion.

[Consumer and tests](search/ts-refinement-397-01.md) · [Definition](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/rules/typescript/search/ts-refinement-397-01.yml)

<a id="ts-refinement-402-02-literal-switch-parameter"></a>

### literal-switch-parameter · TS-402.02, TS-091.01

Bind a switch subject to a written string parameter of the same function and require at least two string case labels.

[Consumer and tests](search/ts-refinement-402-02.md) · [Definition](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/rules/typescript/search/ts-refinement-402-02.yml)

<a id="ts-refinement-403-01-null-string"></a>

### null-string · TS-403.01

Follow parentheses to the exact single- or double-quoted tag `null`. Escapes, concatenation and template strings are excluded.

[Consumer and tests](lint/ts-refinement-403-01.md) · [Definition](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/rules/typescript/lint/ts-refinement-403-01.yml)

<a id="ts-refinement-403-01-typeof-operand"></a>

### typeof-operand · TS-403.01

Follow parentheses to a `typeof` expression. Wrapping the result in another call ends the match.

[Consumer and tests](lint/ts-refinement-403-01.md) · [Definition](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/rules/typescript/lint/ts-refinement-403-01.yml)


## Enrollment profiles

The [project profile guide](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/README.md#reusable-project-profiles) documents root-scoped includes and excludes, optional tsconfig metadata, per-rule narrowing, exact preview output, legacy precedence and overlap rejection. TS-231.01 accepts registry and key-type identifiers. TS-386.02 accepts an environment identifier. TS-277.02 is declaration-only under an explicitly selected literal output directory.
