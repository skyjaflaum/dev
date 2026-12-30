# AST-Grep rule reviews

**97 checks** · 101 directly associated assessments · 190 parser variants · Reviewed 27 December 2026

[PR candidate verification](#pr-candidate-verification) · [Limitation review](#limitation-review) · [Repair verification](#repair-verification) · [Independent review](#independent-review) · [Advisory lint](#advisory-lint) · [Project-specific checks](#project-specific-checks) · [Opt-in searches](#opt-in-searches) · [Utilities](utilities.md) · [Review data](review-results.json)

Start with the diagnostic ID from a scan. A TSX ID ending in `-tsx` shares a page with the corresponding TypeScript check. The two assessments for [primitive annotations on mutable locals](lint/ts-refinement-015-01.md) share one diagnostic.

The [design review](../typescript/index.md) evaluates the guidance. The [rule manifest](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/manifest.json) lists implemented checks. This catalog records reviewed behavior, evidence and known limits. The [operating guide](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/README.md) explains setup and command options.

| Reviewed family | Advisory | Scoped | Search | Checks | Parser variants |
| --- | ---: | ---: | ---: | ---: | ---: |
| Strong | 16 | 5 | 7 | 28 | 53 |
| Partial | 19 | 25 | 25 | 69 | 137 |
| **Total** | **35** | **30** | **32** | **97** | **190** |

The 101 directly associated assessment IDs include 29 Strong and 72 Partial IDs. The [Partial design review](../typescript/partial.md) also covers broader goals. The manifest maps all 136 Partial assessments to checks, including reused Strong checks. Each page links to any related design guidance.

For a Partial check, a match is a reason to inspect surrounding code. The compiler, callers or runtime tests must establish whether the broader goal holds.

## Review method

Each catalog verdict comes from a separate comparison of the matcher, its utility predicates, the selected syntax, positive cases and exclusions. **Approved** means the check met its stated structural scope. **Approved with limitations** identifies a material dependency on symbol resolution, project policy or runtime behavior. **Changes required** means a reproduced defect remains. **Pending review** records missing decision evidence.

The historical Strong and Partial implementation reports recorded batch outcomes. The independent decisions below come from the individual rule reviews. Each rule page retains the earlier catalog assessment.

The earlier catalog evaluation approved 19 checks outright and 78 with limitations. Every check is diagnostic-only. Changes to a public type or runtime operation still require review.

## PR candidate verification

The current catalog records 16 approved, 81 approved with limitations, and 0 changes required.

[TS-066.03](lint/ts-refinement-066-03.md#pr-candidate-verification) now excludes asynchronous loop headers in TypeScript and TSX. The ordinary loop regressions assert the full diagnostic range and hint severity. The [TS-312.01 grouped parameter repair](lint/ts-refinement-312-01.md#current-verification) now covers parenthesized default exports and array types with nested-function exclusions in both parsers.

The Strong and Partial scans each checked 54 eligible files on the PR base. They reported 143 and 81 advisory findings respectively. The rule validation job checks the rule inventory and tests.

The [portable review export](review-results.json) retains the individual votes, adjudications, and reproducible examples. The review archive holds raw process logs and machine-specific fixture locations.

## Automatic source edits

Ordinary scans, inventories, and CI remain diagnostic-only. Of the seven reviewed edit candidates, only TS-335.04 is eligible for a narrowly scoped CLI rewrite. TS-005.01 / TS-015.01, TS-147.01, TS-011.02, TS-188.01, TS-294.01, and TS-310.01 remain manual review because their safety depends on inference, symbol identity, assignability, or author intent. None is eligible for a YAML `fix` or transform.

Preview one supported candidate with `npm run ast-grep:fix -- --project <tsconfig> --rule ts-refinement-335-04 --file <authored.ts|tsx>`. Review the changed line and digest; pass that digest with `--apply <digest>` to request an atomic single-file replacement. The command revalidates the project and target, runs the locked TypeScript compiler, and requires identical JavaScript and declaration output. Ordinary scans never invoke the fixer. CI exercises the command in a temporary Git repository with synthetic TypeScript and TSX. Review the six manual decisions with the [paired compiler fixture](https://github.com/skyjaflaum/dev/blob/main/.github/config/type-refinement/fixtures/manual-edit-eligibility.ts).

## Limitation review

**43 rules · 85 parser variants** · Reviewed 27 December 2026

This pass recorded 16 approved, 80 approved with limitations, 1 changes required and 0 pending review.

The review resolved 23 differences between Luna and Sol and recorded 24 adjudications in total.

| Disposition | Limitations |
| --- | ---: |
| Fix in AST-Grep | 2 |
| Type-aware tooling | 21 |
| SKILL | 23 |
| Document | 48 |
| Open | 0 |

SKILL decisions propose checks for the [TypeScript Worker refinement skill](https://github.com/skyjaflaum/dev/blob/main/.agents/skills/typescript-worker-refinement/SKILL.md).

| AST-Grep follow-up | Classification | Regression |
| --- | --- | --- |
| [`ts-refinement-066-03`](lint/ts-refinement-066-03.md#limitation-review) | Defect | Exclude the loop header’s `await` token. Test full ranges for ordinary loops, including a destructured binding, `await` in the body and an identifier named `await`. Cover a comment before the asynchronous header token, nested owners and excluded paths in both parsers. |
| [`ts-refinement-312-01`](lint/ts-refinement-312-01.md#limitation-review) | Historical expansion | Unwrap only parentheses on direct function or generator exports and on written mutable array types. Snapshot the full parameter and preserve the exclusions for readonly types, unions, rest parameters, arrows, nested methods and call wrappers in both parsers. |

Verified 190 native suites, 59 integration tests, 255 published examples, 17 stored limitation cases, 224 fresh configured cases and all 85 activation variants.

Reviewed implementation SHA-256 · `71504868c06fa2fcc21ded4341bc7282241ebc43f7a30bb976d0cfe8e7f898d4`

Configured fixtures supplied the scan evidence for this review pass. Its application scans reported zero eligible files. Compiler cost and browser event propagation still need project or browser evidence. [Per-rule evidence](review-results.json)

## Repair verification

Fresh Sol reviewers verified the 50 repaired checks across 99 parser variants. That repair pass recorded 16 approved, 81 approved with limitations, 0 changes required and 0 pending review. The original votes and remediation backlog follow below.

Repaired implementation SHA-256 · `94691ef212084b65132cb5dec683855e54652befa25273c27ba55637156be46e`

Verified 190 native suites, 2210 native snippets, 57 integration tests, 385 adjudicated fixture replays, and 570 published example expectations.

## Independent review

GPT-6.2 Sol at high reasoning effort reviewed each check in two independent passes. Reviewers had the implementation, prepared design excerpts and published examples. Each pass ran native snapshots, replayed the published examples, added fresh probes in every supported parser, and exercised configured scope and activation. Fresh Sol reviewers adjudicated disputed decisions and suspected defects.

Implementation SHA-256 · `1f883028110bd7acbe3fea7a1f3c77f315ae0d3425dd0ee10d1742bae3f0a61f`

97 of 97 canonical decisions recorded · 194 primary votes · 380 parser reviews · 3244 fresh probes · 73 agreements · 24 differing votes · 62 adjudications

| Family | Mode | Approved | Approved with limitations | Changes required | Pending review |
| --- | --- | ---: | ---: | ---: | ---: |
| Partial | Lint | 0 | 10 | 9 | 0 |
| Partial | Scoped | 0 | 8 | 17 | 0 |
| Partial | Search | 0 | 10 | 15 | 0 |
| Strong | Lint | 6 | 8 | 2 | 0 |
| Strong | Scoped | 0 | 2 | 3 | 0 |
| Strong | Search | 3 | 0 | 4 | 0 |

The pages show both verdicts and the evidence for each parser. Exact commands, scope cases, and defect or dispute reproducers are in the [structured review](review-results.json).

## Independent remediation

This table records the changes requested by the original independent review. Current results appear above and on the rule pages.

| Rule | Follow-up |
| --- | --- |
| [`ts-refinement-091-02`](lint/ts-refinement-091-02.md), [`ts-refinement-133-03`](lint/ts-refinement-133-03.md), [`ts-refinement-225-01`](lint/ts-refinement-225-01.md) | Correct assignment and invocation roles in the shared read-access predicate. Retain evaluated computed keys and default values, and cover all consumers in both parsers. |
| [`ts-refinement-335-02`](lint/ts-refinement-335-02.md), [`ts-refinement-335-04`](search/ts-refinement-335-04.md) | Identify the compiler-recognized constructor name across ordinary and escaped quoted forms. Cover both parameter-property and visibility decisions in TypeScript and TSX. |
| [`ts-refinement-007-01`](scoped/ts-refinement-007-01.md) | Align the optional whitespace with the TypeScript scanner for this line-comment form and pin U+FEFF and U+0085 in TS and TSX native and scoped runner tests. Preserve the deliberate double-slash and word-boundary policy. |
| [`ts-refinement-008-01`](scoped/ts-refinement-008-01.md) | Exclude the erased this node from the first request-parameter slot and admit simple quoted static fetch keys. Add TS and TSX regressions for both changes and preserve nested-callable boundaries. Document the independent module-wide JSON.parse branch, the precise request.json owner heuristic, and the unknown exemption. If policy requires proof of Worker entrypoint ownership, first adopt explicit supported structural shapes and add non-entrypoint negatives. Use runtime validation at the actual boundary and exercise malformed JSON and invalid fields. A lint rewrite cannot choose a schema or failure response. |
| [`ts-refinement-009-01`](scoped/ts-refinement-009-01.md) | Recursively unwrap direct parenthesized_type children in handler-target. Preserve the unqualified spelling constraint, direct object operand shape, default-export value ownership and TypeScript-only angle form. Snapshot all three grouped target paths. Use satisfies only after checking the actual handler contract and contextual inference with the TypeScript compiler. |
| [`ts-refinement-011-01`](search/ts-refinement-011-01.md) | Decide whether the non-exported policy should exclude same-file export lists. If retained, exclude local export specifiers for either candidate, including renamed and type-only exports, while preserving same-spelling re-exports from other modules. Use binding-aware review when local syntax cannot resolve ownership. |
| [`ts-refinement-011-02`](search/ts-refinement-011-02.md) | Document the observed comment-placement boundary. In a follow-up matcher change, tolerate comment trivia while preserving exact generic arity, unqualified utility names, repeated written type identity and the full outer diagnostic span. Add paired snapshots and retain the compiler and comment checks for manual rewrites. |
| [`ts-refinement-021-01`](scoped/ts-refinement-021-01.md) | Require an identifier in the variable_declarator name field and add valid-source negative snapshots for destructuring in both grammars. Phrase the diagnostic as potential discriminant widening. Use the compiler and a representative discriminated use before changing the object type. A rewrite can change readonly behavior or inference. |
| [`ts-refinement-034-01`](search/ts-refinement-034-01.md) | Skip only comment siblings when looking for the prior declaration and inspect its binding and initializer fields. Add line-comment, block-comment and inline-initializer cases with a genuinely intervening statement and nested method as controls. |
| [`ts-refinement-034-02`](search/ts-refinement-034-02.md) | Recognize the receiver and checked property in supported direct argument slots and explicitly support direct returns and local initializers as later use shapes. Keep sibling order and callable boundaries. Add multi-argument, declaration and return regressions in both parsers. |
| [`ts-refinement-048-01`](search/ts-refinement-048-01.md) | Exclude identical loop-binder and receiver names, reject the await token and spread_element arguments, and cover all three in both grammars. Keep statement adjacency strict and specify how standalone comments affect it. |
| [`ts-refinement-051-01`](search/ts-refinement-051-01.md) | Count all formal parameter nodes together, including optional nodes, independent of their order. Decide explicitly which single-parameter binding shapes to include and cover optional, defaulted, destructured and variadic forms in both grammars. |
| [`ts-refinement-066-03`](lint/ts-refinement-066-03.md) | Document today’s immediate required parameter, direct identifier, written type shapes and const identifier loop binding. For the matcher, select the for_in_statement with operator of and capture the right field; cover let, var, destructuring and existing assignment targets while preserving the immediate body and parameter-name correlation. Decide and document the optional-parameter and grouping boundaries explicitly. Keep opt-in advisory lint and manual review of array-specific reads, multiple passes and callers. |
| [`ts-refinement-072-01`](search/ts-refinement-072-01.md) | Check actual JSDoc tag positions or use a parser-aware check. Test real single-line and multiline tags, inline-code and prose lookalikes, and type information that names a different parameter. Make the generator scope explicit. |
| [`ts-refinement-072-02`](search/ts-refinement-072-02.md) | Recognize complete phrase words and normal JSDoc continuation spacing. Peel only parenthesized type wrappers when checking the direct mutable-array form. Cover supported phrases, lexical negatives, grouped mutable and readonly controls, and document declaration scope. |
| [`ts-refinement-096-01`](scoped/ts-refinement-096-01.md) | Follow only parenthesized expression and type nodes while preserving the exact literal spelling and callable traversal bounds. Add equivalent grouped and nested-callable fixtures in both parsers. |
| [`ts-refinement-147-02`](scoped/ts-refinement-147-02.md) | Select the qualifying variable declarator and verify its immediate const declaration, bare type, and direct awaited JSON call. Confirm an explicit receiver-name policy before broadening the matcher and cover independently qualified sibling bindings in both parsers. |
| [`ts-refinement-153-01`](lint/ts-refinement-153-01.md) | Recursively unwrap only grouping on the complete left target. Recognize numeric and substitution-free template literals for static keys while preserving the assertion, receiver and dynamic-key boundaries. Add paired snapshots for each form. Document current plain assignment coverage for a dotted or quoted-string-key access directly on an any-asserted globalThis, self, or window. State the grouped-target and static-key gaps and the spelling-only receiver check. Review dependency lifetime and runtime installation before any change. |
| [`ts-refinement-158-03`](lint/ts-refinement-158-03.md) | Unwrap receiver grouping in a bounded predicate before capturing ROOT. Keep the direct-identifier, body and callable boundaries. Add matched grouped-receiver tests and unmatched chained and nested callable controls in both grammars. Document the supported simple non-defaulted parameter of a named function declaration, the direct member or element access in its body, and the known grouped-receiver gap. The same identifier spelling can refer to a shadowing binding. Review intentional in-place mutation before advising an immutable update. |
| [`ts-refinement-170-01`](scoped/ts-refinement-170-01.md) | Recognize direct abstract class, function signature and generator declarations, and inspect the direct declaration within an ambient wrapper. Add untagged and documented controls for each parser and preserve immediate JSDoc placement. |
| [`ts-refinement-176-01`](search/ts-refinement-176-01.md) | Structurally inspect the callable’s own type and value parameter lists and return annotation. Permit const without admitting defaults, constraints, or unrelated return names. For aliases, inspect the function_type value separately from the outer alias type parameters. Keep the ambient single diagnostic and cover both grammars. |
| [`ts-refinement-183-01`](search/ts-refinement-183-01.md) | Resolve the immediately surrounding ambient and export declaration wrappers to compare adjacent outer declarations in the same container, then keep the current signature range. Retain the first non-comment stop and add ambient, exported ambient, unrelated statement and unrelated container tests in both parsers. |
| [`ts-refinement-188-01`](search/ts-refinement-188-01.md) | Document the current lexical scope and comment behavior. Add a top-level ancestry guard and paired namespace and local exclusions, keeping exported and bare top-level aliases as controls. Specify the comment-free boundary for any future template and preserve compiler-checked tuple-wrapping guidance. |
| [`ts-refinement-210-01`](search/ts-refinement-210-01.md) | Traverse transparent root grouping and the immediate tuple element type fields, including rest types. Treat singleton separators as transparent while still requiring a genuine union, intersection or tuple. Preserve branch and name restrictions and test compiler-valid positives and bare-call and object negatives in both parsers. |
| [`ts-refinement-220-01`](scoped/ts-refinement-220-01.md) | Recognize the immediate never declarator across qualifying declaration kinds and positions while keeping default, sibling and nested-scope bounds. Normalize redundant grouping around the discriminant. Add parser coverage and retain a compiler fixture that rejects an added union member. |
| [`ts-refinement-220-03`](scoped/ts-refinement-220-03.md) | Match the body independently of optional declaration metadata. Check for any immediate written return type, including predicate and assertion forms. Add generic, annotated generic and typed predicate fixtures in both parsers. |
| [`ts-refinement-225-02`](search/ts-refinement-225-02.md) | Match the first non-comment statement structurally and allow an optional local type annotation while retaining the constant, receiver and subscript checks. Enforce the ordinary for-of contract explicitly and preserve rejection of earlier executable statements. Add tests for comments, await, typed bindings and multiple declarators in both parsers. |
| [`ts-refinement-231-01`](scoped/ts-refinement-231-01.md) | Reject built-in directly open key types at enrollment validation. Test rejection and finite option rendering in the runner with TS and TSX controls. Verify the resolved key set with TypeScript for named aliases. |
| [`ts-refinement-263-01`](scoped/ts-refinement-263-01.md) | Extend the signature predicate to the supported exported function forms. Preserve direct annotation matching, generic shadowing and local export-list handling. Verify representative emitted declarations and add both parser regressions. |
| [`ts-refinement-266-01`](scoped/ts-refinement-266-01.md) | Add the generator and abstract class shapes and explicitly decide named default handling before changing attachment policy. First audit the consumers of direct-export, including the request-owner and return-contract checks. Apply a rule-local change or narrower new predicate if their existing contract differs. Define shared ownership for conventional leading documentation in the two same-scope export checks. Add documented and undocumented abstract/generator cases, named defaults, true leading and detached trailing JSDoc fixtures in both parsers, and a co-enrollment test for generic exports. Preserve advisory severity and human authorship of contract prose. |
| [`ts-refinement-266-02`](scoped/ts-refinement-266-02.md) | Accept an optional leading star on continuation lines while retaining the JSDoc comment gate. Cover starred and unstarred @param, @return and @returns, inline prose, ordinary comments, multiline brace shapes and fenced examples in both parsers. Use a diagnostic such as “Remove the braced type from this documentation tag and keep its description.” Review whether the signature already carries the intended type before editing. |
| [`ts-refinement-272-01`](scoped/ts-refinement-272-01.md) | Traverse only transparent parenthesized types from the alias value and retain direct ownership of the outer function parameters. Add grouped valid and invalid receiver cases, multiple wrappers and controls for unions and nested callbacks in both parsers. Keep this scoped advisory. Determine the runtime receiver from call sites or explicitly declare this: void where allowed. Do not insert a guessed type. |
| [`ts-refinement-277-02`](scoped/ts-refinement-277-02.md) | Let the exported import-equals parser workaround cross comment siblings only. Require that the nearest non-comment sibling is the unterminated alias and preserve the diagnostic range on the quoted module source. Pin line and block comment cases on all three declared suffixes. |
| [`ts-refinement-288-03`](scoped/ts-refinement-288-03.md) | Resolve inline export wrapper ownership for leading comments, retain the existing statement-level diagnostic span where practical, and preserve bounded traversal and the const exemption. Specify the leading-comment boundary so a trailing comment on the prior statement does not stand in for a rationale. Add exported const/var controls with and without a leading rationale, trailing-comment, nested-callable and parser-specific angle controls. Human review should determine whether the rationale explains the invariant. |
| [`ts-refinement-304-01`](search/ts-refinement-304-01.md) | Include predicate and assertion annotations on the arrow’s own return_type field and add compiler-valid regressions in both grammars. Keep direct initialization and the arrow-owned parameter annotation constraints. Document scope for exported bindings and preserve manual judgment about existing function types. |
| [`ts-refinement-312-01`](lint/ts-refinement-312-01.md) | Add separate immediate owner and export-field branches for direct generator declarations and inline default-export function and generator values. Keep the immediate annotation and non-rest boundaries and cover the positive and negative controls in both grammars. Document current coverage for named ordinary function declarations directly exported by their declaration, including named defaults. State the anonymous default and generator gaps. Review uses, callees and caller compatibility before recommending a readonly signature. |
| [`ts-refinement-335-03`](search/ts-refinement-335-03.md) | Document that the current matcher requires lowercase spelling and a nonempty value. Align the tag and attribute case handling with the compiler, preserve the leading-region and path guards, and pin both parsers with valid mixed-case examples. Decide and test whether empty compiler-recognized targets belong in the directive inventory. Keep manual compiler verification before removing a directive. |
| [`ts-refinement-353-01`](scoped/ts-refinement-353-01.md) | Unwrap only transparent parenthesized operands and keep the whole-assertion label. Preserve the allowlist and require .target to be the immediate operand after unwrapping. Cover both parsers’ as form, the TypeScript angle form, nested parentheses, different properties and unrelated descendant targets. Treat guard or listener identity as review context. Avoid automatic rewrites that would alter control flow or select a different DOM element. |
| [`ts-refinement-370-05`](scoped/ts-refinement-370-05.md) | Constrain the alias value and operand count independently of the declaration header. Exercise grouped, leading-separator and generic alias positives and unary, three-operand and qualified negatives in both parsers. |
| [`ts-refinement-378-01`](scoped/ts-refinement-378-01.md) | Match the initializer of each direct const declarator independently from its annotation and position. Preserve the program scope and independent top-level assignment branches. Add position and annotation regressions for both parsers. |
| [`ts-refinement-392-01`](lint/ts-refinement-392-01.md) | Align the empty-body predicate with TypeScript whitespace or use a brace-only concrete syntax match that preserves comment and statement exclusions. Add snapshots for U+FEFF in both grammars. Keep the runtime advice manual. Determine the asserted invariant and test how the implementation handles an invalid value. |
| [`ts-refinement-393-01`](lint/ts-refinement-393-01.md) | Exclude this before reporting either parameter position and add a negative snapshot with a compiler-valid implementation. If coverage grows to one real argument plus a this parameter, compare the receiver annotations too. Describe structural adjacency and use the TypeScript checker to verify calls and the complete overload set before consolidating. |
| [`ts-refinement-396-01`](scoped/ts-refinement-396-01.md) | Check the return-type field separately from the function header, allow transparent grouping, and keep immediate body and throw relationships. Cover generic and grouped cases with branch, callable and other return-type controls in both parsers. |
| [`ts-refinement-397-01`](search/ts-refinement-397-01.md) | Normalize grouped literal arms in the shared literal-union predicate and grouped object operands in the companion matcher. Preserve singleton, mixed-arm, same-name and same-scope controls. Keep the current sibling scope explicit. Consider inline export coverage separately using declaration fields on sibling export wrappers if the intended inventory is expanded to public API declarations. |
| [`ts-refinement-400-01`](search/ts-refinement-400-01.md) | Recognize equivalent simple quoted static names for both properties and keep required-status checking independent of the name spelling. Cover quoted optional status as a negative. Share the grouped-arm improvement with 397-01. Add targeted cases in both parsers and preserve immediate-child selection and the whole-object diagnostic range. |
| [`ts-refinement-402-02`](search/ts-refinement-402-02.md) | Enforce traversal within the owning declaration’s body while keeping the nearest-callable boundary and parameter correlation. Add the default-initializer exclusion and paired body positives as native tests in both grammars. Document exact current owner, parameter and discriminant shapes. Treat support for redundant grouping and additional owning callable forms as a coverage decision. If broadened, test direct grouping independently of casts and ensure nested functions never inherit the outer parameter. Keep the full-switch info range and validate caller and boundary behavior before narrowing. Avoid automatic rewrites or fixes. |
| [`ts-refinement-403-01`](lint/ts-refinement-403-01.md) | Add regression cases for non-null assertions in both operand orders, property access and parenthesized boundaries. Account for where the grammar places postfix nodes while preserving the exact comparison range and excluding assertions on a parenthesized typeof result under the direct-operand policy. Keep the remediation manual. |

## Advisory lint

35 checks · 70 parser variants

Run `npm run ast-grep:lint` for Strong advisories and enrolled policies. TS-133.01 starts at warning while callers and exceptions are assessed.

Run `npm run ast-grep:partial` for Partial advisories and enrolled Partial policies.

| Assessment and check | Classification | Severity | Language | Current verdict | Edits |
| --- | --- | --- | --- | --- | --- |
| [TS-010.01 · Directly exported `Promise<any>` return](lint/ts-refinement-010-01.md) | Partial | Off → info | TypeScript / TSX | Approved with limitations | None |
| [TS-010.02 · Broad function annotations](lint/ts-refinement-010-02.md) | Partial | Off → hint | TypeScript / TSX | Approved with limitations | None |
| [TS-005.01, TS-015.01 · Primitive annotations on mutable locals](lint/ts-refinement-015-01.md) | Strong | info | TypeScript / TSX | Approved | [Deferred](https://github.com/skyjaflaum/dev/issues/40) |
| [TS-029.01 · Adjacent property assignment](lint/ts-refinement-029-01.md) | Partial | Off → info | TypeScript / TSX | Approved with limitations | None |
| [TS-051.02 · Explicit Promise return on a plain function](lint/ts-refinement-051-02.md) | Strong | warning | TypeScript / TSX | Approved with limitations | None |
| [TS-066.03 · Iteration-only parameters](lint/ts-refinement-066-03.md) | Partial | Off → hint | TypeScript / TSX | Approved with limitations | None |
| [TS-077.01 · Explicit outer nullable alias](lint/ts-refinement-077-01.md) | Strong | warning | TypeScript / TSX | Approved with limitations | None |
| [TS-085.01 · Parallel property unions](lint/ts-refinement-085-01.md) | Partial | Off → hint | TypeScript / TSX | Approved with limitations | None |
| [TS-091.02 · Parameters used as object keys](lint/ts-refinement-091-02.md) | Partial | Off → hint | TypeScript / TSX | Approved with limitations | None |
| [TS-107.01 · Adjacent parameters with identical annotations](lint/ts-refinement-107-01.md) | Strong | warning | TypeScript / TSX | Approved with limitations | None |
| [TS-133.01 · Explicit bare any returns](lint/ts-refinement-133-01.md) | Strong | warning | TypeScript / TSX | Approved | None |
| [TS-133.03 · Whole-object cast for a property read](lint/ts-refinement-133-03.md) | Partial | Off → warning | TypeScript / TSX | Approved with limitations | None |
| [TS-142.01 · Unchecked double assertion in an exported initializer](lint/ts-refinement-142-01.md) | Partial | Off → warning | TypeScript / TSX | Approved with limitations | None |
| [TS-147.01 · Explicit any catch binding](lint/ts-refinement-147-01.md) | Strong | warning | TypeScript / TSX | Approved | [Deferred](https://github.com/skyjaflaum/dev/issues/40) |
| [TS-153.01 · Built-in property write through any](lint/ts-refinement-153-01.md) | Partial | Off → warning | TypeScript / TSX | Approved with limitations | None |
| [TS-158.01 · Explicit any type](lint/ts-refinement-158-01.md) | Strong | warning | TypeScript / TSX | Approved | None |
| [TS-158.02 · Double assertions](lint/ts-refinement-158-02.md) | Partial | Off → warning | TypeScript / TSX | Approved with limitations | None |
| [TS-158.03 · Direct parameter property mutation](lint/ts-refinement-158-03.md) | Partial | Off → warning | TypeScript / TSX | Approved with limitations | None |
| [TS-225.01 · Review loops that pair keys with values](lint/ts-refinement-225-01.md) | Partial | Off → info | TypeScript / TSX | Approved with limitations | None |
| [TS-236.02 · Label inline rest tuple elements](lint/ts-refinement-236-02.md) | Strong | hint | TypeScript / TSX | Approved with limitations | None |
| [TS-288.01 · Assertions used as simple initializers](lint/ts-refinement-288-01.md) | Partial | Off → hint | TypeScript / TSX | Approved with limitations | [Deferred](https://github.com/skyjaflaum/dev/issues/40) |
| [TS-294 · Boxed primitive constructors](lint/ts-refinement-294.md) | Partial | Off → warning | TypeScript / TSX | Approved with limitations | None |
| [TS-294.01 · Wrapper spellings in type references](lint/ts-refinement-294-01.md) | Strong | warning | TypeScript / TSX | Approved with limitations | [Deferred](https://github.com/skyjaflaum/dev/issues/40) |
| [TS-310.01 · Plain object aliases under an interface convention](lint/ts-refinement-310-01.md) | Strong | info | TypeScript / TSX | Approved with limitations | [Deferred](https://github.com/skyjaflaum/dev/issues/40) |
| [TS-312.01 · Mutable array parameter candidate](lint/ts-refinement-312-01.md) | Partial | Off → hint | TypeScript / TSX | Approved with limitations | None |
| [TS-330 · Avoid Numeric Index Signatures](lint/ts-refinement-330.md) | Strong | warning | TypeScript / TSX | Approved | None |
| [TS-335.01 · Enum declarations](lint/ts-refinement-335-01.md) | Strong | warning | TypeScript / TSX | Approved with limitations | None |
| [TS-335.02 · Constructor parameter properties](lint/ts-refinement-335-02.md) | Strong | warning | TypeScript / TSX | Approved | None |
| [TS-387.01 · Unconditional affirmative type guards](lint/ts-refinement-387-01.md) | Partial | Off → warning | TypeScript / TSX | Approved with limitations | None |
| [TS-387.02 · Review truthiness filters used for narrowing](lint/ts-refinement-387-02.md) | Partial | Off → hint | TypeScript / TSX | Approved with limitations | None |
| [TS-391.01 · Flag authored namespace declarations](lint/ts-refinement-391-01.md) | Strong | warning | TypeScript / TSX | Approved with limitations | None |
| [TS-392.01 · Review empty assertion functions](lint/ts-refinement-392-01.md) | Partial | Off → hint | TypeScript / TSX | Approved | None |
| [TS-393.01 · Review adjacent primitive overloads](lint/ts-refinement-393-01.md) | Partial | Off → hint | TypeScript / TSX | Approved with limitations | None |
| [TS-402.01 · Top types in explicit unions](lint/ts-refinement-402-01.md) | Strong | hint | TypeScript / TSX | Approved | None |
| [TS-403.01 · Literal null tag in typeof comparisons](lint/ts-refinement-403-01.md) | Strong | warning | TypeScript / TSX | Approved with limitations | None |

## Project-specific checks

30 checks · 57 parser variants

Strong policy YAML is off by default. The [active enrollment list](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/enrollments.json) starts empty. The values below show [example severities](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/examples/enrollments.json). Use `npm run ast-grep:lint:scoped` for enrolled Strong checks. See the [profile adoption, preview and removal guide](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/README.md#reusable-project-profiles).

Use the same enrollment list for the 25 scoped Partial policies. Run `npm run ast-grep:partial:scoped` for those policies alone. The [Partial policy guide](https://github.com/skyjaflaum/dev/blob/main/.github/config/ast-grep/README.md#partial-checks) covers persistent paths and severity, and each page includes a one-time preview.

| Assessment and check | Classification | Severity | Language | Current verdict | Edits |
| --- | --- | --- | --- | --- | --- |
| [TS-007.01 · Suppression in negative type tests](scoped/ts-refinement-007-01.md) | Strong | Off · warning in example | TypeScript / TSX | Approved | None |
| [TS-008.01, TS-346.01, TS-385.01 · Assertions on raw JSON results](scoped/ts-refinement-008-01.md) | Partial | Off → warning | TypeScript / TSX | Approved with limitations | None |
| [TS-009.01 · Worker entrypoint handler assertions](scoped/ts-refinement-009-01.md) | Partial | Off → info | TypeScript / TSX | Approved with limitations | None |
| [TS-021.01 · Widening of named discriminants](scoped/ts-refinement-021-01.md) | Partial | Off → info | TypeScript / TSX | Approved with limitations | None |
| [TS-066.01 · Broad written return annotations](scoped/ts-refinement-066-01.md) | Partial | Off → info | TypeScript / TSX | Approved with limitations | None |
| [TS-096.01 · Scalar sentinel returns](scoped/ts-refinement-096-01.md) | Partial | Off → info | TypeScript / TSX | Approved with limitations | None |
| [TS-123.01 · Vague standalone declaration names](scoped/ts-refinement-123-01.md) | Partial | Off → hint | TypeScript / TSX | Approved with limitations | None |
| [TS-138.01 · Bare any in a parameter annotation](scoped/ts-refinement-138-01.md) | Partial | Off → hint | TypeScript / TSX | Approved with limitations | None |
| [TS-147.02 · Explicit any on a JSON body boundary](scoped/ts-refinement-147-02.md) | Partial | Off → hint | TypeScript / TSX | Approved with limitations | [Deferred](https://github.com/skyjaflaum/dev/issues/40) |
| [TS-170.01 · Type parameter names and documentation](scoped/ts-refinement-170-01.md) | Partial | Off → info | TypeScript / TSX | Approved with limitations | None |
| [TS-220.01 · Exhaustiveness marker in a designated switch](scoped/ts-refinement-220-01.md) | Partial | Off → info | TypeScript / TSX | Approved with limitations | None |
| [TS-220.02 · Throw-only switch default](scoped/ts-refinement-220-02.md) | Partial | Off → info | TypeScript / TSX | Approved with limitations | None |
| [TS-220.03 · Explicit branch return type](scoped/ts-refinement-220-03.md) | Partial | Off → hint | TypeScript / TSX | Approved with limitations | None |
| [TS-231.01 · Explicit contract on a named registry](scoped/ts-refinement-231-01.md) | Strong | Off · warning in example | TypeScript / TSX | Approved with limitations | None |
| [TS-252.01 · Check manifest placement for build-only packages](scoped/ts-refinement-252-01.md) | Strong | Off · info in example | JSON | Approved with limitations | None |
| [TS-263.01 · Local named signature types](scoped/ts-refinement-263-01.md) | Partial | Off → info | TypeScript / TSX | Approved with limitations | None |
| [TS-266.01 · Missing docs on direct exports](scoped/ts-refinement-266-01.md) | Partial | Off → info | TypeScript / TSX | Approved | None |
| [TS-266.02 · Type syntax in documentation tags](scoped/ts-refinement-266-02.md) | Partial | Off → info | TypeScript / TSX | Approved | None |
| [TS-272.01 · Declared receiver for known callback types](scoped/ts-refinement-272-01.md) | Partial | Off → info | TypeScript / TSX | Approved with limitations | None |
| [TS-277.02 · Explicit Node imports in browser declarations](scoped/ts-refinement-277-02.md) | Strong | Off · warning in example | TypeScript | Approved with limitations | None |
| [TS-288.03 · Written rationale for assertions](scoped/ts-refinement-288-03.md) | Partial | Off → info | TypeScript / TSX | Approved with limitations | None |
| [TS-353.01 · Assertions on event targets](scoped/ts-refinement-353-01.md) | Partial | Off → info | TypeScript / TSX | Approved with limitations | None |
| [TS-353.02 · DOM selector result assertions](scoped/ts-refinement-353-02.md) | Partial | Off → hint | TypeScript / TSX | Approved with limitations | None |
| [TS-370.05 · Find named intersections for review](scoped/ts-refinement-370-05.md) | Partial | Off → info | TypeScript / TSX | Approved with limitations | None |
| [TS-378.01 · Find CommonJS in ESM migration scope](scoped/ts-refinement-378-01.md) | Partial | Off → info | TypeScript / TSX | Approved with limitations | None |
| [TS-386.01 · Review assertions on authored registry literals](scoped/ts-refinement-386-01.md) | Partial | Off → hint | TypeScript / TSX | Approved with limitations | None |
| [TS-386.02 · Inline object-style Worker contract](scoped/ts-refinement-386-02.md) | Strong | Off · hint in example | TypeScript / TSX | Approved with limitations | None |
| [TS-396.01 · Review direct throws in Result implementations](scoped/ts-refinement-396-01.md) | Partial | Off → info | TypeScript / TSX | Approved with limitations | None |
| [TS-396.02 · Bare Error values in result paths](scoped/ts-refinement-396-02.md) | Partial | Off → info | TypeScript / TSX | Approved with limitations | None |
| [TS-399.01 · Imports in global-script declarations](scoped/ts-refinement-399-01.md) | Partial | Off → info | TypeScript | Approved with limitations | None |

## Opt-in searches

32 checks · 63 parser variants

Run `npm run ast-grep:search` to inventory Strong candidates at informational severity. A match calls for review and can reflect deliberate behavior.

Run `npm run ast-grep:partial:search` for Partial inventories.

| Assessment and check | Classification | Severity | Language | Current verdict | Edits |
| --- | --- | --- | --- | --- | --- |
| [TS-011.01 · Repeated sibling object type literals](search/ts-refinement-011-01.md) | Partial | Off → info | TypeScript / TSX | Approved with limitations | None |
| [TS-011.02 · Expanded Omit expression](search/ts-refinement-011-02.md) | Strong | Off → info | TypeScript / TSX | Approved | [Deferred](https://github.com/skyjaflaum/dev/issues/40) |
| [TS-034.01 · Narrowed alias followed by property read](search/ts-refinement-034-01.md) | Partial | Off → info | TypeScript / TSX | Approved with limitations | None |
| [TS-034.02 · Refined property read after a call](search/ts-refinement-034-02.md) | Partial | Off → info | TypeScript / TSX | Approved with limitations | None |
| [TS-043.01 · Untyped empty local initializers](search/ts-refinement-043-01.md) | Partial | Off → info | TypeScript / TSX | Approved with limitations | None |
| [TS-048.01 · Append-only mapping loops](search/ts-refinement-048-01.md) | Partial | Off → info | TypeScript / TSX | Approved with limitations | None |
| [TS-051.01 · Fulfillment-only then chains](search/ts-refinement-051-01.md) | Partial | Off → info | TypeScript / TSX | Approved with limitations | None |
| [TS-072.01 · Typed JSDoc parameter tags](search/ts-refinement-072-01.md) | Partial | Off → info | TypeScript / TSX | Approved with limitations | None |
| [TS-072.02 · Documented non-mutation](search/ts-refinement-072-02.md) | Partial | Off → info | TypeScript / TSX | Approved with limitations | None |
| [TS-085.02 · Co-occurring optional fields](search/ts-refinement-085-02.md) | Partial | Off → info | TypeScript / TSX | Approved with limitations | None |
| [TS-101.02 · Clusters of optional properties](search/ts-refinement-101-02.md) | Partial | Off → info | TypeScript / TSX | Approved with limitations | None |
| [TS-153.02 · Direct global data storage](search/ts-refinement-153-02.md) | Partial | Off → info | TypeScript / TSX | Approved with limitations | None |
| [TS-176.01 · Bare return-only generic](search/ts-refinement-176-01.md) | Partial | Off → info | TypeScript / TSX | Approved with limitations | None |
| [TS-183.01 · Overload sets for union review](search/ts-refinement-183-01.md) | Partial | Off → info | TypeScript / TSX | Approved with limitations | None |
| [TS-188.01 · Naked type-parameter checks](search/ts-refinement-188-01.md) | Strong | Off → info | TypeScript / TSX | Approved with limitations | [Deferred](https://github.com/skyjaflaum/dev/issues/40) |
| [TS-210.01 · Wrapped self-calls in conditional branches](search/ts-refinement-210-01.md) | Partial | Off → info | TypeScript / TSX | Approved with limitations | None |
| [TS-225.02 · Repeated indexed reads](search/ts-refinement-225-02.md) | Partial | Off → info | TypeScript / TSX | Approved with limitations | [Deferred](https://github.com/skyjaflaum/dev/issues/40) |
| [TS-304.01 · Inline signature candidates](search/ts-refinement-304-01.md) | Partial | Off → info | TypeScript / TSX | Approved with limitations | None |
| [TS-318.01 · Repeated inline types](search/ts-refinement-318-01.md) | Partial | Off → info | TypeScript / TSX | Approved with limitations | None |
| [TS-326.01 · Unconstrained string index signatures](search/ts-refinement-326-01.md) | Partial | Off → info | TypeScript / TSX | Approved with limitations | None |
| [TS-335.03 · Triple-slash reference directives](search/ts-refinement-335-03.md) | Strong | Off → info | TypeScript / TSX | Approved with limitations | None |
| [TS-335.04 · Class member accessibility modifiers](search/ts-refinement-335-04.md) | Strong | Off → info | TypeScript / TSX | Approved | [Deferred](https://github.com/skyjaflaum/dev/issues/40) |
| [TS-390.01 · Find explicit any constraints](search/ts-refinement-390-01.md) | Strong | Off → info | TypeScript / TSX | Approved | None |
| [TS-394.01 · Catch-all ambient package shims](search/ts-refinement-394-01.md) | Strong | Off → info | TypeScript | Approved | None |
| [TS-395.01 · Same-name sibling interfaces](search/ts-refinement-395-01.md) | Partial | Off → info | TypeScript / TSX | Approved with limitations | None |
| [TS-395.02 · Locate explicit global augmentations](search/ts-refinement-395-02.md) | Strong | Off → info | TypeScript / TSX | Approved | None |
| [TS-397.01 · Repeated literal domains](search/ts-refinement-397-01.md) | Partial | Off → info | TypeScript / TSX | Approved with limitations | None |
| [TS-398.01 · Ambient variables in runtime sources](search/ts-refinement-398-01.md) | Partial | Off → info | TypeScript / TSX | Approved with limitations | None |
| [TS-400.01 · Optional data coupled to a state](search/ts-refinement-400-01.md) | Partial | Off → info | TypeScript / TSX | Approved with limitations | None |
| [TS-401.01 · Correlation of generic indexed arguments](search/ts-refinement-401-01.md) | Partial | Off → info | TypeScript / TSX | Approved with limitations | None |
| [TS-402.02, TS-091.01 · Broad string parameter in a literal switch](search/ts-refinement-402-02.md) | Partial | Off → info | TypeScript / TSX | Approved with limitations | None |
| [TS-405.01 · Constrained type parameter in a single parameter](search/ts-refinement-405-01.md) | Partial | Off → info | TypeScript / TSX | Approved with limitations | None |

## File scope

General checks cover authored code in `workers/` and `packages/`. TypeScript uses `.ts`, `.mts` and `.cts`. TSX uses its native parser. Source filtering skips tests, fixtures, dependencies, generated output, build and coverage directories, worktrees and declarations. The rule YAML and review data list exact globs.

The reference and global-augmentation inventories include maintained declarations. The catch-all module check targets declarations alone. Enrollment can separately select negative type fixtures, published browser declarations or JSON manifests. Example paths do not enroll a project.

## Diagnostic overlap

The [TS-133.01](lint/ts-refinement-133-01.md) return, [TS-147.01](lint/ts-refinement-147-01.md) catch and [TS-402.01](lint/ts-refinement-402-01.md) union checks take priority over [TS-158.01](lint/ts-refinement-158-01.md) for the same token. A lone leading bar is still one operand. The [TS-236.02](lint/ts-refinement-236-02.md) tuple hint skips a bare `any` but can highlight `Promise<any>` while the general warning identifies its nested token. Keep the predicates and exclusions synchronized.

The [TS-142.01](lint/ts-refinement-142-01.md) and [TS-158.02](lint/ts-refinement-158-02.md) double-assertion warnings distinguish exported initializers from other expressions. The [TS-183.01](search/ts-refinement-183-01.md) overload search and [TS-393.01](lint/ts-refinement-393-01.md) advisory inspect different signatures of the same pair. Run them separately when comparing results.

## Verification

| Evidence | Native suites | Native cases | Integration tests |
| --- | ---: | ---: | ---: |
| Original Strong implementation report | 53 | 561 | 11 |
| Before Partial remediation | 190 | 1474 | 35 |
| After Partial remediation | 190 | 1694 | 39 |

The local review used ast-grep 0.51.3. All included suites and integration tests passed. For each parser variant, the matching example, alternative and near miss were also tested separately. All 570 expectations passed. Counts include paired parsers. A case can yield several findings.

Native fixtures test the match and snapshot ranges. Temporary projects test file discovery, exclusions, severity and collisions. No eligible Worker application source was present for a production sample. No hosted CI result was verified.

The Partial follow-up reproduced 11 findings across 20 checks in both grammars. After the corrections, all 60 targeted probes passed. The Partial suites now cover 609 nonmatches and 430 matches. Integration tests verify exact ranges in TypeScript and JSX-bearing TSX and exercise all 49 scoped Partial variants through persistent enrollment. The affected pages record the corrections. Their verdicts remain approved with limitations because type identity, caller intent and runtime behavior still require review.

Run `npm run ast-grep:check` for all rule suites, snapshots, inventory and integration tests. Run `npm run check:global` for repository checks. Both commands run from the monorepo root.

## Follow-up work

- [#40 · Automatic source changes](https://github.com/skyjaflaum/dev/issues/40) tracks eligibility, safety checks and previews for proposed edits. A deferred design option is unavailable in current scans.
- [#41 · Project path enrollment profiles](https://github.com/skyjaflaum/dev/issues/41) tracks reusable path profiles. Individual Strong and Partial policies support per-project configuration.

## Adding a finalized review

1. Identify the canonical manifest ID and every related assessment. Reuse the existing page if another assessment shares that diagnostic.
2. Verify each grammar, native fixture, snapshot range and integration result. Record any exceptions, corrections and unresolved findings separately from the historical design.
3. Update the mode index, consumer links and [structured review](review-results.json) together. Keep one page per canonical ID and add a link from the appropriate design category.
4. Recheck counts, paths, anchors and examples. Preserve the original Strong baseline and record new evidence with its date.
