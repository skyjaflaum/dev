# Ingress and inference evidence

Use compiler evidence only under the owning project configuration. Synthetic compiler fixtures demonstrate TypeScript behavior and do not prove the behavior of a deployed Worker or a production caller.

## Trace decoded values through aliases

For an assertion on decoded request input, start at `await request.json()` and follow the value through each binding and return to the first trusted use. Record unawaited promises separately from decoded values. Identify nested functions, reassignment, branch joins and captured aliases. Exercise the real decoder or an equivalent isolated implementation with valid input and malformed input, such as missing a required field. Confirm that validation rejects the malformed value or narrows it before use. A direct AST match on `(await request.json()) as Job` does not imply alias tracing or runtime validation; `const raw = await request.json(); return raw as Job` is a separate flow shape, and schema parsing is a validation boundary.

In the synthetic runtime fixture, both decoders accept a string `id`. The aliased cast path returns an object missing `id`; the validated path rejects it before trusted use. These results come from the [decoder fixture](../../../../.github/config/type-refinement/tests/milestone-ingress.test.mjs).

## Contract ownership

Matching object bodies establish syntax similarity only. Compare generic constraints and defaults, then instantiate each contract with representative consumers and compile both assignment directions. Inspect each declaration's owning module, exports, callers and change history. Consolidate only when ownership and compatibility evidence support one shared contract; repeated syntax alone is insufficient.

The [compiler fixture](../../../../.github/config/type-refinement/tests/milestone-ingress.test.mjs) checks `User<"u">` and `Order<1>` at both call sites. TypeScript 5.9.3 rejects both cross-contract calls with TS2345. With the same string constraint and type argument, the paired consumers both compile. Module ownership and change history still need project evidence.

## Resolve Request.json receivers

Under the Worker or package `tsconfig`, ask the checker for the receiver type at each `.json()` call and resolve the property symbol to its declaration. Compare a platform `Request` receiver with a local mock that has the same method spelling. Record the source file and effective compiler version. A name-based AST match does not establish the receiver's type or declaration identity.

## Check inference, spreads, and consumers

Compile both `{ ...preferred, ...incoming }` and `{ ...incoming, ...preferred }`, where the incoming `kind` is a union and the preferred value is a literal. Inspect the checker type of each resulting property, test mutation, and compile consumers that require a single literal. Keep expected diagnostics attached to the exact operation. This separates initializer syntax from widening and spread precedence.

For `satisfies`, inspect contextual parameter types on a complete handler, and compile an assertion form, a handler missing a required member, and a method with fewer parameters. Record which forms compile and what type the checker assigns to each parameter; do not infer handler completeness from an AST assertion search.

For key guards, compile a finite object with a guarded key, the same object without the guard, and an index-signature object. Resolve the key symbol at both guard and access sites, including a nested declaration that shadows the parameter. Inspect narrowed types and exact diagnostics, then compile representative callers. Text equality does not prove symbol identity or narrowing.
