# DOM, modules, and domain boundaries

Use these checks after the syntax or type-aware finding identifies a candidate. Keep the evidence tied to the exact project configuration and runtime boundary.

## DOM event targets · TS-353.01

A structural assertion only says that an expression is asserted to an allowlisted DOM type. It does not prove the runtime target or that `.target` is the listener element. `target` and `currentTarget` differ during bubbling, and an event crossing a shadow boundary can be retargeted for the outside listener.

Use the [browser fixture](../../../../.github/config/type-refinement/fixtures/dom-event-retargeting.html) as a runnable starting point. Open it in the supported browser and inspect the result JSON. It records a nested bubbling event, an open-shadow composed event observed inside and outside, a non-element `EventTarget`, and an undispatched event. Compare `target`, `currentTarget`, and `composedPath()`; then test the guard on each target. A selector such as `closest()` expresses a different intent and should be recorded separately.

The local Chromium headless probe showed the parent listener's target as `child` and currentTarget as `parent`; the outside shadow listener saw target `host`, while composedPath began at `shadow-child`. The non-element case failed `instanceof HTMLButtonElement`; the undispatched event had a null target. This is synthetic fixture evidence, not evidence about an application event source.

## CommonJS migration semantics · TS-378.01

A lexical require or export match does not establish module resolution, export shape, interop, evaluation order, or whether loading is conditional. For each candidate, preserve the original and migrated versions in a synthetic fixture. Use a dependency that writes an evaluation marker; run the original from a CommonJS entry and the migration from the project's actual ESM entry. Compare resolved file identity, namespace/default/named export values, marker order, and whether each branch loads the dependency. Record the Node version and package `type` and `exports` conditions used. Multiple require declarators can be one syntax finding while still loading separate dependencies.

## Payload correlation · TS-400.01

A co-owned required status union and optional typed value do not prove that value presence follows status. Check producer construction and consumer narrowing. Compile cases for each status with the payload omitted, present, and explicitly `undefined` under the owning project's `exactOptionalPropertyTypes` setting. For a discriminated union, a pending-only variant and a ready-with-payload variant should reject the impossible combinations. Do not infer that contract from the AST finding.

## Finite-domain completeness · TS-397.01

The same-name alias/object search checks lexical name and shape only. To establish equality, compare both directions. For a literal union `U` and object `O`, require `O[keyof O] extends U` and `U extends O[keyof O]` with an exact equality helper when the intended contract is equivalence. Also inspect every spread and computed key, then execute representative initializers to detect overwrite collisions. An extra key, missing union member, widened value, or spread collision can invalidate a name-only pairing.

```ts
type Equal<A, B> = (<T>() => T extends A ? 1 : 2) extends (<T>() => T extends B ? 1 : 2) ? true : false;
type Expect<T extends true> = T;
type U = 'a' | 'b';
const O = { a: 'a', b: 'b' } as const;
type Values = typeof O[keyof typeof O];
type Forward = Expect<Equal<Values extends U ? true : false, true>>;
type Reverse = Expect<Equal<U extends Values ? true : false, true>>;
```

Run the fixture with the repository TypeScript compiler and options. Separately evaluate spread-heavy runtime initializers; type-level equality alone does not certify construction order or runtime collisions.

## Switch selector ownership · TS-402.02

Written spelling can correlate a switch with a shadowing local. Resolve the parameter declaration and selector identifier with the TypeScript checker and compare symbols. Keep selector and parameter types and case text identical in the shadowing pair. An unresolved symbol is unknown evidence, not a pass. Independently review whether the input domain is closed and whether a default branch is intentional.

## Open-domain fallback · TS-402.02

A broad string parameter can deliberately handle unknown values. The two examples below keep the cases, default, and external call fixed; only the parameter domain changes.

```ts
function run(mode: string) { switch (mode) { case 'full': return 1; case 'delta': return 2; default: return 0; } }
run('unknown');
```

```ts
function run(mode: 'full' | 'delta') { switch (mode) { case 'full': return 1; case 'delta': return 2; default: return 0; } }
run('unknown'); // TS2345: the narrowed boundary rejects this input
```

Compile both under the owning project and execute the broad version: the unknown call reaches the default and returns `0`. Confirm the producer domain and fallback policy before narrowing.

## Binding provenance · TS-378.01

Identical `require("foo")` calls can resolve to different declarations. In separate strict project fixtures, compare the identical call under ambient and implemented declarations. Ask the checker for the call's resolved symbol and its declaration source; do not label a local function as the CommonJS loader from spelling alone. Runtime interop remains a separate check.

```ts
declare function require(name: string): unknown;
const local = require("foo");
```

```ts
function require(name: string): unknown { return name; }
const local = require("foo");
```

## Runtime identifier availability · TS-403.01

`typeof absentName === 'null'` evaluates to false when `absentName` is undeclared: `typeof absentName` is the string `'undefined'`. A direct `absentName === null` read throws `ReferenceError`. A declared nullable binding is a distinct safe case. Verify identifier availability in every supported runtime before replacing an existence probe with a direct read.

```js
console.log(typeof absentName === 'null'); // false
try { console.log(absentName === null); } catch (error) { console.log(error.name); } // ReferenceError
const bound = null;
console.log(bound === null); // true
```

## Native ignore anchors · TS-403.01

Compare raw parser candidates with `npm run ast-grep:lint`, which verifies the corrected comparison range. Test a parser-specific ignore above the visible comparison, an ignore on an earlier logical anchor, reversed operands, and a wrong-parser rule ID. Before a forward logical expression, an earlier-anchor ignore suppresses both results. Before the visible forward comparison, the same ignore suppresses only the configured result. With reversed operands, an ignore above the logical anchor leaves both findings visible. Keep TypeScript and TSX IDs distinct and retain an unrelated unsuppressed comparison as a control.
