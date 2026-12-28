# TypeScript refinement for Cloudflare Workers

Design review · 103 original headings · 154 separately assessed subrules · 223 supporting bullets

[Structured review](review.json) · [Reusable predicates](utilities.md) · [Classification changes](#classification-changes) · [Source order](#source-order)

For shipped behavior, examples, review findings and test evidence, see the [implemented rule catalog](../rules/index.md).

Only the numeric index-signature rule qualifies as strong at the level of the entire original heading. Five earlier strong ratings move to partial when the review includes their exceptions, type resolution and project assumptions. Each still has a strong scoped check below it. Start with those smaller checks when choosing what to lint.

| Report | Previous | Reviewed | Subrules | How to use it |
| --- | --- | --- | --- | --- |
| [Strong AST-Grep](strong.md) | 6 | 1 | 28 | The written violation can be identified under the stated scope. Error severity also depends on whether the project adopts that policy. |
| [Partial AST-Grep](partial.md) | 47 | 65 | 71 | Each check finds a useful subset. The limits and counterexamples show where type information or review is still needed. |
| [Poor AST-Grep](poor.md) | 20 | 12 | 29 | Use a compiler, type-aware linter, package inspection or test to answer the underlying question. A local pattern alone has weak diagnostic value. |
| [Needs SKILL](needs-skill.md) | 30 | 25 | 26 | These decisions depend on the domain or API. Use the examples in authoring and review guidance. Follow subrule links for narrower checks. |

## First implementation candidates

**Direct syntax** · Start with explicit number index signatures. An index field has a precise structural role, and the appropriate replacement depends on how callers use it. Add the scoped namespace policy only where ES modules are the chosen convention.

- [TS-330](strong.md#ts-330) Avoid Numeric Index Signatures
- [TS-391.01](strong.md#ts-391-01) Flag authored namespace declarations

**Boundary checks** · Warn on direct assertions over decoded input. Pilot the bare any return check as a warning before promoting it to an error in covered source. Test invalid payloads independently.

- [TS-008.01](partial.md#ts-008-01) Assertions on raw JSON results
- [TS-133.01](strong.md#ts-133-01) Explicit bare any returns

**Low-ambiguity syntax** · Pilot explicit alias constituents and scoped type-test suppressions. Agree on exceptions and validate near misses before raising severity.

- [TS-077.01](strong.md#ts-077-01) Explicit outer nullable alias
- [TS-007.01](strong.md#ts-007-01) Suppression in negative type tests

**Annotation review** · Use a single diagnostic for redundant mutable-local annotations. Confirm that any suggested deletion preserves inference and comments.

- [TS-015.01](strong.md#ts-015-01) Primitive annotations on mutable locals

## How to read the review

The numbered headings preserve the source order and original wording. For example, TS-077 comes from source line 77. A suffix such as .01 identifies a distinct check derived from a heading. Each category page includes parents and subrules that earned that rating, with links between them. Repeated guidance keeps its source identity. Totals count assessments, so related proposals can share a future diagnostic.

Each heading shows the previous and final ratings alongside the independent Sol recommendations. When both reviewers placed the overall goal in SKILL or external review, the final rating can still be partial if their narrower proposals reveal an actionable structural check. A mere inventory of a construct gives insufficient grounds for that change.

Read the category as a judgment about the full wording at that level. Read the lint disposition as a recommendation for the particular diagnostic. A partial match may justify a warning or a search. Strong syntax can still warrant a warning if the project makes exceptions.

## Review method

Two independent GPT-6.2 Sol reviewers at high reasoning effort assessed every heading in 11 batches of up to ten, using the original guidance without the prior votes. They differed on 12 parent categories. A third Sol reviewer examined both proposals for every heading. The coordinator reconciled scopes, repeated checks and correction requests. The final assessment changes 24 heading classifications. The JSON retains both initial recommendations and the resolution.

This is a design review for TypeScript Workers. All matcher and edit recommendations are untested projections. Examples are illustrative. Verify the target grammar and project settings before adoption. Treat TSX separately, particularly angle-bracket assertions. Exclude generated code, dependencies and generated declarations from proposed source lint by default.

High indicates agreement on the final parent category or a specific child with a clear boundary. Partial checks, disagreements, and proposed edits receive medium confidence. Confidence concerns design suitability only.

The design follows the ast-grep skill and uses 0.51.3 as its compatibility reference. A primary mechanism carries the central test. Supporting mechanisms refine its scope. N/A means the check has no need for that mechanism. A utility can combine multiple mechanisms. [ast-grep rule cheat sheet](https://ast-grep.github.io/cheatsheet/rule) · [Rule catalog](https://ast-grep.github.io/catalog/) · [Lint rules](https://ast-grep.github.io/guide/project/lint-rule)

Inspect the target field or immediate relation first. Search to the end of a subtree when all descendants matter. Bound traversal at a containing declaration, nested function or decisive sibling where crossing it would change the answer. Use ordered `all` when later comparisons rely on an earlier capture. [Rule objects](https://ast-grep.github.io/reference/rule.html) · [Relational traversal](https://ast-grep.github.io/guide/rule-config/relational-rule)

## Category migration

| Original ↓ / Reviewed → | Strong AST-Grep | Partial AST-Grep | Poor AST-Grep | Needs SKILL | Total |
| --- | --- | --- | --- | --- | --- |
| Strong AST-Grep | 1 | 5 | 0 | 0 | 6 |
| Partial AST-Grep | 0 | 45 | 0 | 2 | 47 |
| Poor AST-Grep | 0 | 6 | 12 | 2 | 20 |
| Needs SKILL | 0 | 9 | 0 | 21 | 30 |
| Total | 1 | 65 | 12 | 25 | 103 |

## Lint and remediation

The severity counts describe projected diagnostics. Search-only parents route to their narrower children, which carry separate recommendations. Counts include overlapping proposals. Use the consolidation notes before adding any diagnostic to a ruleset.

| Disposition | Original headings | Subrules |
| --- | --- | --- |
| Error | 0 | 1 |
| Warning | 2 | 23 |
| Info | 0 | 15 |
| Hint | 0 | 17 |
| Search only | 64 | 43 |
| Utility only | 0 | 0 |
| External check | 12 | 29 |
| SKILL only | 25 | 26 |

| Remediation | Original headings | Subrules |
| --- | --- | --- |
| Manual review | 101 | 94 |
| Diagnostic only | 2 | 49 |
| Review-required suggestion | 0 | 11 |
| Candidate automatic fix | 0 | 0 |

A CLI `rewrite` is a one-time replacement. YAML `transform` derives captured values, and `transform.rewrite` invokes nested rewriters within it. A YAML `fix` supplies the final replacement. These capabilities can overlap. [One-off CLI rewrite](https://ast-grep.github.io/reference/cli/run.html) · [Transformation operations](https://ast-grep.github.io/reference/yaml/transformation.html) · [Nested rewriters](https://ast-grep.github.io/guide/rewrite/rewriter.html) · [Fix ranges and templates](https://ast-grep.github.io/reference/yaml/fix.html)

| Capability | Headings · recommended / conditional / no | Subrules · recommended / conditional / no |
| --- | --- | --- |
| ` rewrite ` | 0 / 0 / 103 | 0 / 6 / 148 |
| ` transform ` | 0 / 0 / 103 | 0 / 1 / 153 |
| ` transform.rewrite ` | 0 / 0 / 103 | 0 / 0 / 154 |
| ` fix ` | 0 / 0 / 103 | 0 / 11 / 143 |

A “no” for both rewrite and fix leaves remediation to the reviewer or the external tool identified in the entry. The limits describe what the matcher cannot establish. A direct template can reuse captures without transform. The only proposed conversion of captured text is the wrapper-name case change. No selected change needs separate transformations of nested subnodes.

For each proposed edit, the review and preferred examples illustrate the change. Before enabling it, verify the precise replacement span, preserve comments, punctuation and evaluation order, check parsing and types, and rerun the rule for idempotence. Use a behavior test for runtime changes. An example alone does not establish edit safety. [Testing rules](https://ast-grep.github.io/guide/test-rule.html)

## Review-required edits

| Assessment | Candidate capabilities | Required review |
| --- | --- | --- |
| [TS-005.01](strong.md#ts-005-01) Redundant scalar annotations on local let declarations | ` fix ` conditional | Apply a fix only to comment-free standalone declarations with a simple identifier and a plain string, number, or boolean literal. The replacement must preserve the declaration and initializer spelling. Const inference can preserve a narrower literal type. |
| [TS-011.02](strong.md#ts-011-02) Expanded Omit expression | ` rewrite ` conditional, ` fix ` conditional | Rewrite only where Pick, Exclude and Omit resolve to the standard utilities, $K satisfies the property-key constraint and the replaced text has no comments to preserve. Type-check the change. |
| [TS-015.01](strong.md#ts-015-01) Primitive annotations on mutable locals | ` fix ` conditional | Limit fixes to bare identifiers and direct matching literals with no comments in the replaced span. Check under the project compiler settings. Exclude const because it can retain literal types, and leave contextual expressions and other numeric spellings outside this check. |
| [TS-147.01](strong.md#ts-147-01) Explicit any catch binding | ` fix ` conditional | Apply the fix only to an identifier binding with a sole throw of that identifier and no annotation trivia to preserve. Review catch bodies that read properties and rerun the compiler after edits. |
| [TS-147.02](partial.md#ts-147-02) Explicit any on a JSON body boundary | ` rewrite ` conditional, ` fix ` conditional | Confirm the receiver is the request API and payload is unvalidated. Apply an annotation-only edit when consumers already narrow independently, and type-check them afterward. The pattern misses inferred any and wrappers. |
| [TS-188.01](strong.md#ts-188-01) Naked type-parameter checks | ` rewrite ` conditional, ` fix ` conditional | Wrap both operands only after deciding that the selected alias should test the whole union. Verify mixed unions, boolean and never in the compiler. Exclude multiple parameters, constraints, nested aliases and spans containing comments. |
| [TS-225.02](partial.md#ts-225-02) Repeated indexed reads | ` rewrite ` conditional, ` fix ` conditional | Apply only to stable plain records with ordinary data properties and the built-in Object methods. Reject getters, proxies and mutation. Verify eager reads, preserved comments, scoping and the inferred value type before accepting an edit. |
| [TS-288.01](partial.md#ts-288-01) Assertions used as simple initializers | ` fix ` conditional | Offer YAML fix on reviewed simple identifier declarators only. Confirm the initializer satisfies the target, the type and diagnostics stay appropriate, and comments survive. Leave destructuring and chained assertions for review. |
| [TS-294.01](strong.md#ts-294-01) Wrapper spellings in type references | ` transform ` conditional, ` fix ` conditional | Confirm references resolve to the corresponding built-in before applying a transform and fix. Review public type changes and any callers intentionally passing boxed values. |
| [TS-310.01](strong.md#ts-310-01) Plain object aliases under an interface convention | ` rewrite ` conditional, ` fix ` conditional | Apply only after checking aliases for implicit index signature behavior, ambient or public merging, recursive references, and declaration/comment preservation. |
| [TS-335.04](strong.md#ts-335-04) Class member accessibility modifiers | ` rewrite ` conditional, ` fix ` conditional | Use a reviewed CLI or YAML template only for undecorated ordinary public instance methods with no other modifiers or affected lint policy. Preserve comments and formatting. A private-to-# migration changes runtime behavior. |

## Overlap and policy decisions

| Preferred diagnostic on overlap | Assessments | Resolution |
| --- | --- | --- |
| ` ts-refinement-015-01 ` | [TS-005.01](strong.md#ts-005-01) · [TS-015.01](strong.md#ts-015-01) | Share one scoped local-literal check. |
| ` ts-refinement-133-01 ` | [TS-010.01](partial.md#ts-010-01) · [TS-133.01](strong.md#ts-133-01) | Prefer the specific bare return diagnostic, with a separately configurable `Promise<any>` branch. |
| ` ts-refinement-008-01 ` | [TS-008.01](partial.md#ts-008-01) · [TS-346.01](partial.md#ts-346-01) · [TS-385.01](partial.md#ts-385-01) | Use one raw JSON assertion diagnostic for matching Worker boundaries. |
| ` ts-refinement-142-01 ` | [TS-142.01](partial.md#ts-142-01) · [TS-158.02](partial.md#ts-158-02) | Prioritize the exported-initializer diagnostic when both double-assertion patterns match. |

**Inference and annotation policy** · TS-005 and TS-015 point to one local primitive-annotation diagnostic. TS-038 and TS-043 share the same supporting bullets. Review contextual inference separately from evolving assignments. Keep object-literal contracts and intentionally declared returns out of annotation removal.

**Boundary validation** · Share one raw-decoding check across TS-008 and TS-385. Recognize the approved adapter as an alternative to inline schema calls. Keep handler conformance under TS-009 and TS-386 separate from validating runtime inputs.

**Escape hatches** · Coordinate TS-010, TS-133, TS-138, TS-142, TS-147, TS-158 and TS-288. Prefer a specific return, boundary or assertion diagnostic when several rules would flag the same token. Use typed analysis to follow inferred any.

**State and absence** · TS-077 and TS-080 can pull in different directions. Keep a deliberate absence contract at a lookup boundary. Use TS-085 or TS-101 to surface correlated fields without assuming every optional field belongs to a union.

**Contracts and tests** · Use one compiler-backed suite for TS-007 and TS-198. For TS-183 and TS-393, preserve overloads that correlate an input with a different output type. A common arity alone cannot justify a signature change.

**Source ownership** · Treat authored augmentation and declaration files separately from generated Worker bindings. Run naming, namespace and wrapper checks only in the intended files and allow intentional ambient interoperation.

## Classification changes

| Original heading | Previous | Revised | Reason |
| --- | --- | --- | --- |
| [TS-005](partial.md#ts-005) Get full safety with a minimum of type annotations | Needs SKILL | Partial AST-Grep | A block-local let declaration initialized with a matching primitive literal gives a concrete opportunity to remove a redundant annotation, so the broader guidance is Partial. Public declarations, contextual initializers, and const widening need compiler review. |
| [TS-010](partial.md#ts-010) Write precise types for objects, functions, and classes | Needs SKILL | Partial AST-Grep | Explicit any in public returns and broad Function annotations expose two distinct places to improve type precision, making the heading Partial. Which states belong in a domain type still depends on its contract. |
| [TS-021](partial.md#ts-021) Be explicit about How a Variable Gets Its Type | Poor AST-Grep | Partial AST-Grep | A plain local object with a configured discriminant can flag a widening problem for review, giving the broader inference guidance a Partial rating. The expected receiving type and the object's intended mutability determine the right declaration. |
| [TS-034](partial.md#ts-034) Be Consistent in Your Use of Aliases | Poor AST-Grep | Partial AST-Grep | A guard that narrows an alias before rereading the original property and a call between a guard and a repeated property read identify different risks, making the heading Partial. Choose between a stable snapshot and a fresh check based on the intended semantics. |
| [TS-038](needs-skill.md#ts-038) Understand &amp; Control How Context Is Used in Type Inference | Poor AST-Grep | Needs SKILL | Use the real compiler configuration to compare types before and after extracting an expression from its context. Choosing how to preserve the intended callback, tuple, or evolving binding makes this a skill-guidance item. |
| [TS-066](partial.md#ts-066) Be Liberal in What You Accept and Strict in What You Produce | Needs SKILL | Partial AST-Grep | Explicitly broad returns in known normalizers and array parameters used in direct iteration offer concrete checks, making the heading Partial. Review real output cases, caller compatibility, and iteration semantics before tightening or broadening the signature. |
| [TS-077](partial.md#ts-077) Avoid Including null or undefined in Type Aliases | Strong AST-Grep | Partial AST-Grep | Written outer nullish members support a strong scoped rule. The full heading is Partial because aliases and type computations can introduce absence indirectly, and a named absence contract can be intentional. |
| [TS-080](needs-skill.md#ts-080) Push Null Values to the Perimeter of Your Types | Partial AST-Grep | Needs SKILL | Determine which fields become available together before moving their absence to one outer object or validating them during construction. Nullable field syntax cannot show that invariant, so the heading belongs in skill guidance. |
| [TS-123](partial.md#ts-123) Name Types Using the Language of Your Problem Domain | Needs SKILL | Partial AST-Grep | Exact standalone names such as Info and Entity can prompt a review under an adopted naming convention. Domain terminology and consistent use across APIs still require a glossary and call-site review. |
| [TS-204](needs-skill.md#ts-204) Pay Attention to How Types Display | Poor AST-Grep | Needs SKILL | Judge display clarity from representative consumer use, then verify that any Resolve helper preserves assignability and inference. Compiler-pinned display assertions can catch presentation regressions for the cases that matter. |
| [TS-252](partial.md#ts-252) Put TypeScript and @types in devDependencies | Strong AST-Grep | Partial AST-Grep | Literal compiler and declaration package placements are checkable in build-only manifests. Clean locked installs verify compiler resolution, and shipping declarations or using the compiler at runtime can justify a production dependency. |
| [TS-263](partial.md#ts-263) Export All Types That Appear in Public APIs | Poor AST-Grep | Partial AST-Grep | A same-file signature that directly references an unexported local declaration gives a focused candidate for review. Emitted declarations, export maps, and consumer imports establish whether a type is publicly nameable. |
| [TS-294](partial.md#ts-294) Avoid Object Wrapper Types (String, Number, Boolean, Symbol, BigInt) | Strong AST-Grep | Partial AST-Grep | Bare wrapper type spellings and direct boxing constructors are visible in source, which supports a partial check. Shadowing, aliases and other boxing expressions require symbol or runtime review, and a constructor replacement can change truthiness or identity. |
| [TS-310](partial.md#ts-310) For projects without an established style, prefer interface to type for object types. | Strong AST-Grep | Partial AST-Grep | The preference depends on project style, so a standalone source scan is insufficient for a strong rating of the whole heading. A direct nonmapped object alias is an actionable match once interface-first style applies, with any conversion reviewed for assignability and merging. |
| [TS-312](partial.md#ts-312) Use readonly to Avoid Errors Associated with Mutation | Poor AST-Grep | Partial AST-Grep | Explicit mutable array parameters on exported functions offer a useful prompt to consider a read-only contract. The function and its callees still need review because alias writes and intentional mutation determine whether a readonly parameter is appropriate. |
| [TS-318](partial.md#ts-318) Use Type Operations and Generic Types to Avoid Repeating Yourself | Needs SKILL | Partial AST-Grep | Repeated inline object types among sibling properties offer a concrete place to review a shared type. Extract one only when those properties represent the same contract and should evolve together. |
| [TS-346](partial.md#ts-346) Know How to Reconstruct Types at Runtime | Needs SKILL | Partial AST-Grep | A direct assertion on freshly parsed Worker request JSON is a useful indication that a type may be standing in for runtime validation. Choosing the contract authority and checking generated validators still require inspecting the schema, the generator and actual input behavior. |
| [TS-353](partial.md#ts-353) Understand the DOM Hierarchy | Needs SKILL | Partial AST-Grep | Browser-scoped checks can identify direct assertions on event targets and nullable selector results that bypass useful narrowing. Event propagation, element types and event-map inference still require the browser API context. |
| [TS-389](needs-skill.md#ts-389) Type Parameter Defaults | Partial AST-Grep | Needs SKILL | A stable API meaning for omitted arguments is what justifies the default. This needs design guidance and compiler examples covering omission, inference and explicit overrides, so matching a default is insufficient. |
| [TS-391](partial.md#ts-391) Prefer Modules over Namespaces When Possible | Strong AST-Grep | Partial AST-Grep | Non-ambient namespaces are precise candidates for an adopted Worker module convention. The overall guidance is partial because module conversion can change public names, initialization and declaration merging. |
| [TS-395](partial.md#ts-395) Declaration Merging | Poor AST-Grep | Partial AST-Grep | Same-name sibling interfaces expose local merge candidates, and explicit global augmentations expose wider scope changes. These checks justify a partial rating while the compiler and runtime tests confirm the resolved symbol and any installed members. |
| [TS-399](partial.md#ts-399) Authoring Declaration Files | Poor AST-Grep | Partial AST-Grep | A top-level import can unintentionally make a designated global-script declaration file a module, which supplies a useful partial check. Packaged consumer builds still need to verify declaration accuracy and supported entry points. |
| [TS-402](partial.md#ts-402) Use `Unions` to explicitly describe/define multiple possible types. | Needs SKILL | Partial AST-Grep | Direct any or unknown union members can erase distinctions, and a string parameter dispatched through literal cases is worth reviewing for a closed union. These checks support part of the guidance while the producer contract determines which alternatives are valid. |
| [TS-405](partial.md#ts-405) Analyze code for `Generics`, when should we use them? | Needs SKILL | Partial AST-Grep | A constrained type parameter used for the sole argument of a void function gives reviewers a concrete place to check whether the generic signature benefits callers. Preserving inference and caller compatibility requires type-aware review. |

## Source order

| Original heading | Reviewed category | Subrules |
| --- | --- | --- |
| [TS-003](needs-skill.md#ts-003) Don’t repeat yourself (DRY) | Needs SKILL | — |
| [TS-004](needs-skill.md#ts-004) Make types flexible without losing safety | Needs SKILL | — |
| [TS-005](partial.md#ts-005) Get full safety with a minimum of type annotations | Partial AST-Grep | [TS-005.01](strong.md#ts-005-01) |
| [TS-006](needs-skill.md#ts-006) Write Low Maintenance Types | Needs SKILL | — |
| [TS-007](poor.md#ts-007) Test your types (especially the complex ones) | Poor AST-Grep | [TS-007.01](strong.md#ts-007-01) |
| [TS-008](partial.md#ts-008) Validate Data Types at Runtime | Partial AST-Grep | [TS-008.01](partial.md#ts-008-01) |
| [TS-009](partial.md#ts-009) Write self checking contracts | Partial AST-Grep | [TS-009.01](partial.md#ts-009-01) |
| [TS-010](partial.md#ts-010) Write precise types for objects, functions, and classes | Partial AST-Grep | [TS-010.01](partial.md#ts-010-01) · [TS-010.02](partial.md#ts-010-02) |
| [TS-011](partial.md#ts-011) Derive and transform types so you don’t repeat yourself | Partial AST-Grep | [TS-011.01](partial.md#ts-011-01) · [TS-011.02](strong.md#ts-011-02) |
| [TS-012](poor.md#ts-012) Configure tsconfig.json for React, Node, or library development | Poor AST-Grep | — |
| [TS-013](needs-skill.md#ts-013) Use unions, narrowing, and generics (GOAL: make types flexible without losing safety) | Needs SKILL | — |
| [TS-015](partial.md#ts-015) Avoid Cluttering Your Code with Inferable Types | Partial AST-Grep | [TS-015.01](strong.md#ts-015-01) · [TS-015.02](needs-skill.md#ts-015-02) · [TS-015.03](needs-skill.md#ts-015-03) |
| [TS-021](partial.md#ts-021) Be explicit about How a Variable Gets Its Type | Partial AST-Grep | [TS-021.01](partial.md#ts-021-01) |
| [TS-025](poor.md#ts-025) Use Different Variables for Different Types | Poor AST-Grep | — |
| [TS-029](partial.md#ts-029) Create Objects All at Once | Partial AST-Grep | [TS-029.01](partial.md#ts-029-01) |
| [TS-034](partial.md#ts-034) Be Consistent in Your Use of Aliases | Partial AST-Grep | [TS-034.01](partial.md#ts-034-01) · [TS-034.02](partial.md#ts-034-02) |
| [TS-038](needs-skill.md#ts-038) Understand &amp; Control How Context Is Used in Type Inference | Needs SKILL | — |
| [TS-043](partial.md#ts-043) Understand Evolving Types | Partial AST-Grep | [TS-043.01](partial.md#ts-043-01) |
| [TS-048](partial.md#ts-048) Use Functional Constructs and Libraries to Help Types Flow | Partial AST-Grep | [TS-048.01](partial.md#ts-048-01) |
| [TS-051](partial.md#ts-051) Use async Functions Instead of Callbacks to Improve Type Flow | Partial AST-Grep | [TS-051.01](partial.md#ts-051-01) · [TS-051.02](strong.md#ts-051-02) |
| [TS-056](needs-skill.md#ts-056) Use Classes and Currying to Create New Inference Sites | Needs SKILL | — |
| [TS-062](needs-skill.md#ts-062) Prefer Types That Always Represent Valid States | Needs SKILL | — |
| [TS-066](partial.md#ts-066) Be Liberal in What You Accept and Strict in What You Produce | Partial AST-Grep | [TS-066.01](partial.md#ts-066-01) · [TS-066.02](needs-skill.md#ts-066-02) · [TS-066.03](partial.md#ts-066-03) |
| [TS-072](partial.md#ts-072) Don’t Repeat Type Information in Documentation | Partial AST-Grep | [TS-072.01](partial.md#ts-072-01) · [TS-072.02](partial.md#ts-072-02) · [TS-072.03](needs-skill.md#ts-072-03) |
| [TS-077](partial.md#ts-077) Avoid Including null or undefined in Type Aliases | Partial AST-Grep | [TS-077.01](strong.md#ts-077-01) |
| [TS-080](needs-skill.md#ts-080) Push Null Values to the Perimeter of Your Types | Needs SKILL | — |
| [TS-085](partial.md#ts-085) Prefer Unions of Interfaces to Interfaces with Unions | Partial AST-Grep | [TS-085.01](partial.md#ts-085-01) · [TS-085.02](partial.md#ts-085-02) |
| [TS-091](partial.md#ts-091) Prefer More Precise Alternatives to String Types | Partial AST-Grep | [TS-091.01](partial.md#ts-091-01) · [TS-091.02](partial.md#ts-091-02) |
| [TS-096](partial.md#ts-096) Use a Distinct Type for Special Values | Partial AST-Grep | [TS-096.01](partial.md#ts-096-01) · [TS-096.02](needs-skill.md#ts-096-02) |
| [TS-101](partial.md#ts-101) Limit the Use of Optional Properties | Partial AST-Grep | [TS-101.01](needs-skill.md#ts-101-01) · [TS-101.02](partial.md#ts-101-02) |
| [TS-107](partial.md#ts-107) Avoid Repeated Parameters of the Same Type | Partial AST-Grep | [TS-107.01](strong.md#ts-107-01) |
| [TS-111](needs-skill.md#ts-111) Prefer Unifying Types to Modeling Differences | Needs SKILL | — |
| [TS-118](needs-skill.md#ts-118) Prefer Imprecise Types to Inaccurate Types | Needs SKILL | [TS-118.01](poor.md#ts-118-01) |
| [TS-123](partial.md#ts-123) Name Types Using the Language of Your Problem Domain | Partial AST-Grep | [TS-123.01](partial.md#ts-123-01) |
| [TS-128](needs-skill.md#ts-128) Avoid Types Based on Anecdotal Data | Needs SKILL | — |
| [TS-133](partial.md#ts-133) Use the Narrowest Possible Scope for any Types | Partial AST-Grep | [TS-133.01](strong.md#ts-133-01) · [TS-133.02](poor.md#ts-133-02) · [TS-133.03](partial.md#ts-133-03) |
| [TS-138](partial.md#ts-138) Prefer More Precise Variants of any to Plain any | Partial AST-Grep | [TS-138.01](partial.md#ts-138-01) |
| [TS-142](partial.md#ts-142) Hide Unsafe Type Assertions in Well-Typed Functions | Partial AST-Grep | [TS-142.01](partial.md#ts-142-01) · [TS-142.02](needs-skill.md#ts-142-02) |
| [TS-147](partial.md#ts-147) Use unknown Instead of any for Values with an Unknown Type | Partial AST-Grep | [TS-147.01](strong.md#ts-147-01) · [TS-147.02](partial.md#ts-147-02) · [TS-147.03](poor.md#ts-147-03) · [TS-147.04](needs-skill.md#ts-147-04) |
| [TS-153](partial.md#ts-153) Prefer Type-Safe Approaches to Monkey Patching | Partial AST-Grep | [TS-153.01](partial.md#ts-153-01) · [TS-153.02](partial.md#ts-153-02) · [TS-153.03](poor.md#ts-153-03) |
| [TS-158](partial.md#ts-158) Avoid Soundness Traps | Partial AST-Grep | [TS-158.01](strong.md#ts-158-01) · [TS-158.02](partial.md#ts-158-02) · [TS-158.03](partial.md#ts-158-03) · [TS-158.04](poor.md#ts-158-04) · [TS-158.05](poor.md#ts-158-05) · [TS-158.06](poor.md#ts-158-06) |
| [TS-165](poor.md#ts-165) Track Your Type Coverage to Prevent Regressions in Type Safety | Poor AST-Grep | — |
| [TS-170](needs-skill.md#ts-170) Think of Generics as Functions Between Types | Needs SKILL | [TS-170.01](partial.md#ts-170-01) · [TS-170.02](needs-skill.md#ts-170-02) |
| [TS-176](partial.md#ts-176) Avoid Unnecessary Type Parameters | Partial AST-Grep | [TS-176.01](partial.md#ts-176-01) |
| [TS-183](partial.md#ts-183) Prefer Conditional Types to Overload Signatures | Partial AST-Grep | [TS-183.01](partial.md#ts-183-01) · [TS-183.02](needs-skill.md#ts-183-02) |
| [TS-188](partial.md#ts-188) Know How to Control the Distribution of Unions over Conditional Types | Partial AST-Grep | [TS-188.01](strong.md#ts-188-01) |
| [TS-193](needs-skill.md#ts-193) Use Template Literal Types to Model DSLs and Relationships Between Strings | Needs SKILL | — |
| [TS-198](poor.md#ts-198) Write Tests for Your Types | Poor AST-Grep | [TS-198.01](poor.md#ts-198-01) · [TS-198.02](needs-skill.md#ts-198-02) |
| [TS-204](needs-skill.md#ts-204) Pay Attention to How Types Display | Needs SKILL | [TS-204.01](needs-skill.md#ts-204-01) · [TS-204.02](poor.md#ts-204-02) |
| [TS-210](partial.md#ts-210) Prefer Tail-Recursive Generic Types | Partial AST-Grep | [TS-210.01](partial.md#ts-210-01) |
| [TS-214](needs-skill.md#ts-214) Consider Codegen as an Alternative to Complex Types | Needs SKILL | [TS-214.01](poor.md#ts-214-01) |
| [TS-220](partial.md#ts-220) Use Never Types to Perform Exhaustiveness Checking | Partial AST-Grep | [TS-220.01](partial.md#ts-220-01) · [TS-220.02](partial.md#ts-220-02) · [TS-220.03](partial.md#ts-220-03) · [TS-220.04](poor.md#ts-220-04) |
| [TS-225](partial.md#ts-225) Know How to Iterate Over Objects | Partial AST-Grep | [TS-225.01](partial.md#ts-225-01) · [TS-225.02](partial.md#ts-225-02) · [TS-225.03](needs-skill.md#ts-225-03) · [TS-225.04](needs-skill.md#ts-225-04) |
| [TS-231](partial.md#ts-231) Use Record Types to Keep Values in Sync | Partial AST-Grep | [TS-231.01](strong.md#ts-231-01) · [TS-231.02](needs-skill.md#ts-231-02) |
| [TS-236](partial.md#ts-236) Use Rest Parameters and Tuple Types to Model Variadic Functions | Partial AST-Grep | [TS-236.01](poor.md#ts-236-01) · [TS-236.02](strong.md#ts-236-02) |
| [TS-241](needs-skill.md#ts-241) Use Optional Never Properties to Model Exclusive Or | Needs SKILL | [TS-241.01](poor.md#ts-241-01) |
| [TS-246](needs-skill.md#ts-246) Consider Brands for Nominal Typing | Needs SKILL | [TS-246.01](needs-skill.md#ts-246-01) |
| [TS-252](partial.md#ts-252) Put TypeScript and @types in devDependencies | Partial AST-Grep | [TS-252.01](strong.md#ts-252-01) · [TS-252.02](poor.md#ts-252-02) |
| [TS-257](poor.md#ts-257) Understand the Three Versions Involved in Type Declarations | Poor AST-Grep | [TS-257.01](poor.md#ts-257-01) · [TS-257.02](needs-skill.md#ts-257-02) |
| [TS-263](partial.md#ts-263) Export All Types That Appear in Public APIs | Partial AST-Grep | [TS-263.01](partial.md#ts-263-01) |
| [TS-266](partial.md#ts-266) Use TSDoc for API Comments | Partial AST-Grep | [TS-266.01](partial.md#ts-266-01) · [TS-266.02](partial.md#ts-266-02) · [TS-266.03](needs-skill.md#ts-266-03) |
| [TS-272](partial.md#ts-272) Provide a Type for this in Callbacks if It’s Part of Their API | Partial AST-Grep | [TS-272.01](partial.md#ts-272-01) |
| [TS-277](needs-skill.md#ts-277) Mirror Types to Sever Dependencies | Needs SKILL | [TS-277.01](poor.md#ts-277-01) · [TS-277.02](strong.md#ts-277-02) |
| [TS-282](needs-skill.md#ts-282) Use Module Augmentation to Improve Types | Needs SKILL | [TS-282.01](needs-skill.md#ts-282-01) · [TS-282.02](poor.md#ts-282-02) |
| [TS-288](partial.md#ts-288) Prefer Type Annotations to Type Assertions | Partial AST-Grep | [TS-288.01](partial.md#ts-288-01) · [TS-288.02](needs-skill.md#ts-288-02) · [TS-288.03](partial.md#ts-288-03) |
| [TS-294](partial.md#ts-294) Avoid Object Wrapper Types (String, Number, Boolean, Symbol, BigInt) | Partial AST-Grep | [TS-294.01](strong.md#ts-294-01) |
| [TS-298](poor.md#ts-298) Distinguish Excess Property Checking from Type Checking | Poor AST-Grep | [TS-298.01](poor.md#ts-298-01) |
| [TS-304](partial.md#ts-304) Apply Types to Entire Function Expressions When Possible | Partial AST-Grep | [TS-304.01](partial.md#ts-304-01) · [TS-304.02](needs-skill.md#ts-304-02) · [TS-304.03](needs-skill.md#ts-304-03) |
| [TS-310](partial.md#ts-310) For projects without an established style, prefer interface to type for object types. | Partial AST-Grep | [TS-310.01](strong.md#ts-310-01) |
| [TS-311](needs-skill.md#ts-311) Be aware of declaration merging for interface and type inlining for type. | Needs SKILL | — |
| [TS-312](partial.md#ts-312) Use readonly to Avoid Errors Associated with Mutation | Partial AST-Grep | [TS-312.01](partial.md#ts-312-01) |
| [TS-318](partial.md#ts-318) Use Type Operations and Generic Types to Avoid Repeating Yourself | Partial AST-Grep | [TS-318.01](partial.md#ts-318-01) |
| [TS-326](partial.md#ts-326) Prefer More Precise Alternatives to Index Signatures | Partial AST-Grep | [TS-326.01](partial.md#ts-326-01) |
| [TS-330](strong.md#ts-330) Avoid Numeric Index Signatures | Strong AST-Grep | — |
| [TS-335](partial.md#ts-335) Prefer ECMAScript Features to TypeScript Features | Partial AST-Grep | [TS-335.01](strong.md#ts-335-01) · [TS-335.02](strong.md#ts-335-02) · [TS-335.03](strong.md#ts-335-03) · [TS-335.04](strong.md#ts-335-04) · [TS-335.05](poor.md#ts-335-05) |
| [TS-340](poor.md#ts-340) Use Source Maps to Debug TypeScript | Poor AST-Grep | [TS-340.01](poor.md#ts-340-01) · [TS-340.02](poor.md#ts-340-02) |
| [TS-346](partial.md#ts-346) Know How to Reconstruct Types at Runtime | Partial AST-Grep | [TS-346.01](partial.md#ts-346-01) · [TS-346.02](needs-skill.md#ts-346-02) · [TS-346.03](needs-skill.md#ts-346-03) |
| [TS-353](partial.md#ts-353) Understand the DOM Hierarchy | Partial AST-Grep | [TS-353.01](partial.md#ts-353-01) · [TS-353.02](partial.md#ts-353-02) |
| [TS-358](poor.md#ts-358) Create an Accurate Model of Your Environment | Poor AST-Grep | [TS-358.01](poor.md#ts-358-01) · [TS-358.02](poor.md#ts-358-02) · [TS-358.03](poor.md#ts-358-03) |
| [TS-364](needs-skill.md#ts-364) Understand the Relationship Between Type Checking and Unit Testing | Needs SKILL | [TS-364.01](needs-skill.md#ts-364-01) · [TS-364.02](needs-skill.md#ts-364-02) |
| [TS-370](poor.md#ts-370) Pay Attention to Compiler Performance | Poor AST-Grep | [TS-370.01](poor.md#ts-370-01) · [TS-370.02](poor.md#ts-370-02) · [TS-370.03](poor.md#ts-370-03) · [TS-370.04](poor.md#ts-370-04) · [TS-370.05](partial.md#ts-370-05) · [TS-370.06](poor.md#ts-370-06) |
| [TS-378](partial.md#ts-378) Write Modern JavaScript | Partial AST-Grep | [TS-378.01](partial.md#ts-378-01) |
| [TS-384](needs-skill.md#ts-384) Refining Types Step by Step | Needs SKILL | — |
| [TS-385](partial.md#ts-385) Validating Data Types at Runtime with Zod | Partial AST-Grep | [TS-385.01](partial.md#ts-385-01) |
| [TS-386](partial.md#ts-386) Checking Contracts with satisfies | Partial AST-Grep | [TS-386.01](partial.md#ts-386-01) · [TS-386.02](strong.md#ts-386-02) |
| [TS-387](partial.md#ts-387) Using Type Predicates | Partial AST-Grep | [TS-387.01](partial.md#ts-387-01) · [TS-387.02](partial.md#ts-387-02) |
| [TS-388](poor.md#ts-388) Missing or Conflicting Type Arguments | Poor AST-Grep | — |
| [TS-389](needs-skill.md#ts-389) Type Parameter Defaults | Needs SKILL | — |
| [TS-390](partial.md#ts-390) Constraining Type Parameters | Partial AST-Grep | [TS-390.01](strong.md#ts-390-01) |
| [TS-391](partial.md#ts-391) Prefer Modules over Namespaces When Possible | Partial AST-Grep | [TS-391.01](strong.md#ts-391-01) |
| [TS-392](partial.md#ts-392) Assertion Function usage | Partial AST-Grep | [TS-392.01](partial.md#ts-392-01) |
| [TS-393](partial.md#ts-393) When you have the same number of arguments but different types, you should use a union type instead of function overloads | Partial AST-Grep | [TS-393.01](partial.md#ts-393-01) |
| [TS-394](poor.md#ts-394) Using Declaration Files | Poor AST-Grep | [TS-394.01](strong.md#ts-394-01) |
| [TS-395](partial.md#ts-395) Declaration Merging | Partial AST-Grep | [TS-395.01](partial.md#ts-395-01) · [TS-395.02](strong.md#ts-395-02) |
| [TS-396](partial.md#ts-396) Typed Errors for Returns | Partial AST-Grep | [TS-396.01](partial.md#ts-396-01) · [TS-396.02](partial.md#ts-396-02) |
| [TS-397](partial.md#ts-397) the companion object pattern | Partial AST-Grep | [TS-397.01](partial.md#ts-397-01) |
| [TS-398](partial.md#ts-398) The declare Keyword | Partial AST-Grep | [TS-398.01](partial.md#ts-398-01) |
| [TS-399](partial.md#ts-399) Authoring Declaration Files | Partial AST-Grep | [TS-399.01](partial.md#ts-399-01) |
| [TS-400](needs-skill.md#ts-400) Design types to make your code safer and more understandable | Needs SKILL | [TS-400.01](partial.md#ts-400-01) |
| [TS-401](needs-skill.md#ts-401) Model complex APIs using generic types and type-level programming | Needs SKILL | [TS-401.01](partial.md#ts-401-01) |
| [TS-402](partial.md#ts-402) Use `Unions` to explicitly describe/define multiple possible types. | Partial AST-Grep | [TS-402.01](strong.md#ts-402-01) · [TS-402.02](partial.md#ts-402-02) |
| [TS-403](partial.md#ts-403) Apply Narrowing by using checks like `typeof` to determine which type is possible at a particular point in the code. | Partial AST-Grep | [TS-403.01](strong.md#ts-403-01) |
| [TS-405](partial.md#ts-405) Analyze code for `Generics`, when should we use them? | Partial AST-Grep | [TS-405.01](partial.md#ts-405-01) |
