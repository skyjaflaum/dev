# Compiler and resolved-type comparisons

These recipes are synthetic compiler evidence. They use lockfile TypeScript 5.9.3 and do not establish behavior for an owning application unless that project and its callers are checked separately. Fixtures are in [type-refinement contracts](https://github.com/skyjaflaum/dev/blob/main/.github/config/type-refinement/tests/contracts.test.mjs).

<a id="return-only-generic-calls-ts-17601"></a>

## Return-only generic calls · TS-176.01

```ts
function get<T>(): T { throw new Error("unavailable"); }
const explicit = get<string>();
const contextual: string = get();
const free = get();
```

The explicit and contextual results are `string`; the context-free result is `unknown` under strict mode. Inspect the implementation and consumers before changing such an API.

<a id="overload-consolidation-ts-18301"></a>

## Overload consolidation · TS-183.01

The fixture compares two literal overloads with a union-parameter signature. In the overload form, `code('a')` retains result `1`, while `code(input)` for `input: 'a' | 'b'` produces TS2769. The union signature accepts `code(input)`, but `code('a')` has result `1 | 2` and cannot initialize a `1`. `Parameters<typeof code>` is `[x: 'b']` for the overload set and `[x: 'a' | 'b']` for the union signature. The fixture uses TypeScript 5.9.3 with `strict: true`, `noEmit: true`, and `types: []`; check all call and type-level consumers before consolidation.

<a id="conditional-distribution-ts-18801"></a>

## Conditional distribution · TS-188.01

For `T extends string ? true : false`, a naked parameter distributes: `string | number` becomes `true | false` (equivalent to `boolean`), `never` remains `never`, `boolean` becomes `false`, and `string` becomes `true`. Wrapping the check as `[T] extends [string] ? true : false` yields `false`, `true`, `false`, and `true` for those same inputs. The fixture uses TypeScript 5.9.3 with `strict: true`, `noEmit: true`, and `types: []`.

<a id="assertion-target-annotations-ts-30401"></a>

## Assertion target annotations · TS-304.01

The same assertion call is checked against an inferred assertion-arrow binding and an explicitly annotated callable assertion binding, under strict/noEmit/types:[] with TypeScript 5.9.3. It reports TS2775 on the inferred call and TS18046 when the still-unknown value is used; the explicit callable annotation permits the assertion and narrowing. Compare actual callers for contextual inference and overload effects before factoring signatures.

<a id="adjacent-primitive-overloads-ts-39301"></a>

## Adjacent primitive overloads · TS-393.01

The fixture compares a string/number overload pair to one union signature using identical consumers. Both identical primitive calls (`select('a')` and `select(1)`) work in both versions. The identical union-valued call and `Parameters<typeof select>` tuple produce TS2769 and TS2322 against the overload pair; both compile against the union signature. Preserve per-call and type-level checks for the real API.

<a id="recursive-alias-equivalence-and-cost-ts-21001"></a>

## Recursive alias equivalence and cost · TS-210.01

First resolve each recursive reference to the intended alias symbol. Name equality is insufficient when a nested scope shadows the alias or recursion is indirect. Exact-type assertions compare empty, singleton, repeated-member, union-of-tuples, and 32-element tuple inputs for a direct recursive union and an accumulator form. The focused contract test uses the TypeScript checker to verify that each recursive type-name reference resolves to the symbol declared by its owning alias.

For repeatable traces, place one variant in each isolated directory with the same `tsconfig.json` (`strict`, `noEmit`, `types: []`, `target: ES2022`) and representative input assertions. With lockfile TypeScript 5.9.3, run `tsc -p <directory>/tsconfig.json --generateTrace <unique-output-directory> --extendedDiagnostics` three times per variant, retaining each diagnostics output and trace in a separate directory. Do not reuse output directories or put both variants in one program.

The fresh replay produced 8,893 instantiations in each direct-form run and 8,928 in each accumulator run. Total times were 0.67–0.75 s and 0.49–0.53 s, respectively; these local timings do not support a performance recommendation. SHA-256 fingerprints: direct fixture `2c147b91cdc203d4286cc499b26780fb3eb93bf0efd8996a7f6da683b6d13aad`, accumulator fixture `d45c9cfbb4db05899efa77cc392fb7af5147ed95041ed7c719821afb05fa4ec8`, shared configuration `63c7940ad700e17e7c0a3b1bec2897aff8ab6f6ae9f6658e0cc53b46ec2197ac`. Repeat equivalent measurements in the owning project before making a cost claim.

<a id="triple-slash-reference-need-ts-33503"></a>

## Triple-slash reference need · TS-335.03

Compile each version separately with `strict: true`, `noEmit: true`, `types: []`, and `lib: ["ES2020"]`. The directive makes this version compile.

```ts
/// <reference lib="es2022.array" />
const values: number[] = [];
values.at(0);
```

Removing just the directive produces TS2550 under `ES2020`. This version compiles under `lib: ["ES2022"]`.

```ts
const values: number[] = [];
values.at(0);
```

Check the owning project's effective libraries and actual API use before removal.

<a id="named-intersection-conversion-ts-37005"></a>

## Named intersection conversion · TS-370.05

The compiler accepts `type Combined = Left & Right` when `Left.value` is `string` and `Right.value` is `number`. Converting the conflicting properties to `interface Combined extends ILeft, IRight {}` produces TS2320. This records type validity only. It does not measure performance or establish a safe conversion; resolve operand meanings, consumers, assignability, and declaration merging first.
