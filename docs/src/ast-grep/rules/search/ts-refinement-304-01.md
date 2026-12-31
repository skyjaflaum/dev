# Inline signature candidates

[Rule catalog](../index.md) · [TS-304.01](../../typescript/partial.md#ts-304-01) · [Review data](../review-results.json)

`ts-refinement-304-01` · **Partial AST-Grep** · Opt-in searches · TypeScript / TSX

Inventory directly initialized arrows with their own typed parameters and explicit return annotation, including predicate and assertion annotations.

## Limitation review

**Latest verdict** · Approved with limitations · 27 December 2026

| Limitation | Disposition | Follow-up |
| --- | --- | --- |
| Only directly initialized arrow with own typed parameter and explicit result annotation. Contextual callbacks, grouped initializer, function expression and absent annotations are excluded. | Document | Keep a direct predicate or assertion arrow, a contextually typed callback, and a distinct grouped initializer control. |
| Factoring into shared callable type can alter contextual typing, generic inference, overload choice or assertion-function call eligibility. | Type-aware tooling | Compile actual assertion call targets after factoring. Compare predicate narrowing, contextual argument inference and overload resolution for any callers that use those features. |

The structured review records fixtures, diagnostic ranges and the decisions from both review passes. [Review evidence](../review-results.json)

## Repair verification

**Repair review verdict** · Approved with limitations

Both parsers reported direct typed arrow declarations with predicate and assertion results. A typed binding and a type on a nested arrow stayed quiet. Contextual typing and overload effects remain separate questions.

8 original reproducer checks passed. 8 fresh Sol probes. [TypeScript cases](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/tests/typescript/ts-refinement-304-01.yml) · [Tsx cases](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/tests/tsx/ts-refinement-304-01-tsx.yml)

## Original independent review

**Independent verdict** · Changes required · [Review method](../index.md#independent-review)

- **18-A · Changes required**. Both parsers identify direct arrows with plain return annotations. Predicate return and assertion return annotations fulfill the published typed-parameter and typed-result description but both go unreported.
  `ts-refinement-304-01` (8 fresh probes), `ts-refinement-304-01-tsx` (8 fresh probes).
- **18-B · Approved with limitations**. The checker implements the designed direct initializer contract. It requires an unannotated declarator, at least one parameter annotation on the arrow itself, and an explicit arrow return annotation. The broader documentation should spell out direct initialization and acknowledge exported bindings.
  `ts-refinement-304-01` (7 fresh probes), `ts-refinement-304-01-tsx` (7 fresh probes).

**Adjudication · ADJ-11**. The published and designed annotation fields are present on compiler-valid direct arrow initializers with predicates and assertions. Both parsers miss the candidates because those annotations have a different node kind from an ordinary return type. A grouped initializer, by comparison, is outside the explicit direct value-field design.

**Independent findings**

- The plain and exported direct-arrow controls reported the variable declarator without its declaration keyword, export or semicolon. A binding annotation and annotations solely inside a nested callback stayed clear.
- The relevant return_type field contains type_predicate_annotation or asserts_annotation. The existing matcher requires type_annotation. The grouped initializer becomes parenthesized_expression at value, which is an intentional structural boundary.
- A whole-function type must preserve narrowing, contextual parameter inference and overload behavior. A named assertion signature may be particularly relevant at call sites.

**Catalog verdict** · Approved with limitations · [Review method](../index.md#review-method)

An annotation on the binding itself puts the entire signature under a different contract.

Related design guidance · [TS-304](../../typescript/partial.md#ts-304)

**Where judgment is needed**

A shared callable type may introduce contextual typing or overloads that affect the body.

## Running the check

`npm run ast-grep:partial:search` enables this check at `info` for that run. The YAML defaults to `off`.

> Find local arrow signatures that may fit an existing whole-function type.

The [authored-source filters](../index.md#file-scope) apply under `workers/` and `packages/`.

## Examples

### Matches

````ts
declare const input: unknown;
const isString = (value: unknown): asserts value is string => {
  if (typeof value !== "string") throw new Error("Expected string");
};
isString(input);
input.toUpperCase();
````

The search highlights the directly initialized binding. TypeScript emits TS2775 at `isString(input)` and TS18046 at the next use because `input` remains `unknown`.

### Alternative

````ts
declare const input: unknown;
type IsString = (value: unknown) => asserts value is string;
const isString: IsString = value => {
  if (typeof value !== "string") throw new Error("Expected string");
};
isString(input);
input.toUpperCase();
````

TypeScript accepts the same two caller statements and narrows `input` to `string` after the assertion call.

### Outside this check

````ts
const no2 = (input: Request) => execute(input);
````


### Direct arrow boundary

A directly initialized arrow with its own assertion parameter and result annotations reports. Grouping the whole initializer and supplying the arrow as a contextually typed callback are quiet:

```ts
const reads = (x: unknown): asserts x is string => {}; // reports
const grouped = ((x: unknown): asserts x is string => {}); // quiet
const values = ["a"].map(x => x); // quiet
const contextual = ["a"].map((x: unknown): asserts x is string => {}); // quiet
```

The compiler comparison for inferred and explicitly annotated assertion targets is in [compiler and resolved-type comparisons](../references/compiler-and-types.md#assertion-target-annotations-ts-30401).

## Compiler evidence

The same-call compiler evidence is in [assertion target annotations](../references/compiler-and-types.md#assertion-target-annotations-ts-30401).

## Responding to a finding

Check whether an existing function type represents the complete signature before moving the annotation.

This check supplies no `rewrite`, `transform` or `fix`.

## Implementation and evidence

**Rule types** · Atomic · Relational · Composite

| Parser and rule | Native test | Snapshot | Matches | Nonmatches |
| --- | --- | --- | ---: | ---: |
| TypeScript · [`ts-refinement-304-01`](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/rules/typescript/search/ts-refinement-304-01.yml) | [Cases](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/tests/typescript/ts-refinement-304-01.yml) | [Ranges](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/tests/__snapshots__/ts-refinement-304-01-snapshot.yml) | 5 | 7 |
| TSX · [`ts-refinement-304-01-tsx`](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/rules/tsx/search/ts-refinement-304-01-tsx.yml) | [Cases](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/tests/tsx/ts-refinement-304-01-tsx.yml) | [Ranges](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/tests/__snapshots__/ts-refinement-304-01-tsx-snapshot.yml) | 5 | 7 |

Integration tests · [Partial](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/integration/partial.test.mjs)

Counts refer to snippets, which can contain several matches. The [verification record](../index.md#verification) separates local tests from the historical batch results.
