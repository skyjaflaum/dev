# Utility catalog

See [implemented utilities](../rules/utilities.md) for the predicates in use, their scope and the checks that consume them.

[Review index](index.md) · [Structured data](review.json)

A utility is a named matcher consumed through `matches`. Use a local `utils` entry within one diagnostic. Promote predicates shared across separate same-language rules through `utilDirs`. Several assessments can refer to the same diagnostic. Keep the diagnostic, file scope and exceptions with each consumer. [Local and global utilities](https://ast-grep.github.io/guide/rule-config/utility-rule.html) · [Rule objects](https://ast-grep.github.io/reference/rule.html)

<a id="scalar-local"></a>

## `scalar-local`

Local candidate · TypeScript · Composite with relational scope

Match one function-local let declarator whose plain identifier has a primitive annotation paired with its literal initializer. Limit number candidates to ordinary decimal integers. Reject contextual expressions and const declarations.

**Consumers**

- [TS-005.01](strong.md#ts-005-01) Redundant scalar annotations on local let declarations
- [TS-015.01](strong.md#ts-015-01) Primitive annotations on mutable locals

<a id="explicit-nullish-type"></a>

## `explicit-nullish-type`

Local candidate · TypeScript · Atomic plus recursive composite

The `explicit-nullish-type` predicate accepts a literal null or undefined type, or a directly grouped or union constituent satisfying the same predicate. Recurse only through direct children in these two wrappers. Stop at other type constructors.

**Consumers**

- [TS-077](partial.md#ts-077) Avoid Including null or undefined in Type Aliases
- [TS-077.01](strong.md#ts-077-01) Explicit outer nullable alias

<a id="union-property"></a>

## `union-property`

Local candidate · TypeScript · Relational plus atomic

The `union-property` predicate selects a property signature with a direct union annotation. Constrain the search to the annotation itself to exclude nested options.

**Consumers**

- [TS-085.01](partial.md#ts-085-01) Parallel property unions

<a id="optional-property"></a>

## `optional-property`

Global candidate · TypeScript · Atomic plus relational

The `optional-property` predicate locates the optional marker on a property signature. Apply sibling and count checks within one object or interface body. A written undefined union and an optional method need separate treatment.

**Consumers**

- [TS-085.02](partial.md#ts-085-02) Co-occurring optional fields
- [TS-101.02](partial.md#ts-101-02) Clusters of optional properties

<a id="untyped-receiver-access"></a>

## `untyped-receiver-access`

Global candidate · TypeScript · Composite with relational checks

The `untyped-receiver-access` predicate identifies a member or element access whose receiver is a direct or parenthesized assertion to any. Accept angle assertions only with the TypeScript grammar. Let each consumer decide whether it needs a read or a write.

**Consumers**

- [TS-133.03](partial.md#ts-133-03) Whole-object cast for a property read
- [TS-153.01](partial.md#ts-153-01) Built-in property write through any

<a id="direct-any-return"></a>

## `direct-any-return`

Global candidate · TypeScript · Atomic with field selection

Require a direct type_annotation in the return_type field with a bare any type. A consumer that checks `Promise<any>` adds a separate branch at the same field. Exclude inferred returns.

**Consumers**

- [TS-010.01](partial.md#ts-010-01) Explicit any return from a named export
- [TS-133.01](strong.md#ts-133-01) Explicit bare any returns

<a id="direct-export"></a>

## `direct-export`

Global candidate · TypeScript · Composite with a field relation

Match an export_statement whose direct declaration is a named authored declaration of interest. Restrict consumers to their own allowed declaration kinds. Re-exports and inferred API membership require a separate check.

**Consumers**

- [TS-010.01](partial.md#ts-010-01) Explicit any return from a named export
- [TS-263.01](partial.md#ts-263-01) Local named signature types
- [TS-266.01](partial.md#ts-266-01) Missing docs on direct exports

<a id="typed-doc-tag"></a>

## `typed-doc-tag`

Global candidate · TypeScript · Atomic comment plus regex

Look for a parameter or return tag with a braced type in a documentation comment. Scope attachment to the declaration separately and allow examples or JavaScript interoperability exceptions.

**Consumers**

- [TS-072.01](partial.md#ts-072-01) Typed JSDoc parameter tags
- [TS-266.02](partial.md#ts-266-02) Type syntax in documentation tags

<a id="decoded-request-assertion"></a>

## `decoded-request-assertion`

Global candidate · TypeScript · Composite with optional handler scope

Recognize an asserted direct or awaited request.json() result with or without grouping. Exclude a deliberate unknown annotation and schema calls. Apply the caller’s handler, receiver and grammar restrictions.

**Consumers**

- [TS-008.01](partial.md#ts-008-01) Assertions on raw JSON results
- [TS-346.01](partial.md#ts-346-01) Direct assertions on request JSON
- [TS-385.01](partial.md#ts-385-01) Flag direct request JSON assertions

<a id="simple-index-key"></a>

## `simple-index-key`

Global candidate · TypeScript · Relational with atomic leaf

Select a direct predefined_type in the index_type field of index_signature. Each consumer supplies its own string or number condition. Skip mapped clauses and type aliases.

**Consumers**

- [TS-326.01](partial.md#ts-326-01) Unconstrained string index signatures
- [TS-330](strong.md#ts-330) Avoid Numeric Index Signatures

<a id="unadorned-object-assertion"></a>

## `unadorned-object-assertion`

Global candidate · TypeScript · Composite with operand constraints

Recognize a direct object literal asserted to an explicit target type. Skip const assertions. The binding and registry rules add their own enclosing constraints.

**Consumers**

- [TS-288.01](partial.md#ts-288-01) Assertions used as simple initializers
- [TS-386.01](partial.md#ts-386-01) Review assertions on authored registry literals

<a id="literal-switch-parameter"></a>

## `literal-switch-parameter`

Global candidate · TypeScript · Ordered composite and relational

Capture a string parameter before checking a switch on the same name in its function. Look for multiple direct literal cases and exclude nested callable scopes. A default branch can support an open domain.

**Consumers**

- [TS-091.01](partial.md#ts-091-01) Closed options compared with literals
- [TS-402.02](partial.md#ts-402-02) Broad string parameter in a literal switch

<a id="nonambient-declaration"></a>

## `nonambient-declaration`

Global candidate · TypeScript · Composite with ancestor exclusion

Match selected application declarations only outside an ambient_declaration ancestor. Apply generated-file and declaration-file exclusions in the consuming lint configuration.

**Consumers**

- [TS-391.01](strong.md#ts-391-01) Flag authored namespace declarations
- [TS-335.01](strong.md#ts-335-01) Enum declarations
