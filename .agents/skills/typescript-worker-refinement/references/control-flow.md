# Control-flow refinement evidence

This reference records executable observations for follow-up keys TS-034.01, TS-034.02, TS-048.01, TS-066.03 and TS-051.01. It supplements [the refinement skill](../SKILL.md); observations are not matcher guarantees or rewrite approval. Run `node --test .github/config/type-refinement/tests/milestone-control-flow.test.mjs` from the repository root.

## TS-034.01 · repeated accessor reads

For an ordinary data property, the repeated read and cached local return the same object reference. The getter control records `get:1 → work → get:2` for the repeated read and `get:1 → work` for the cached local; the changing getter returns null on its second read, so the former result is null while the latter is the first object. Keep a cache when snapshot semantics are intended; otherwise recheck after effects.

## TS-034.02 · callee effects

Run the guarded read with the same `before`, `between`, and `use` operations and give it separate pure and nulling implementations of `touch`. The original with the pure callee returns true and records `before → touch:pure → between → use`. With the nulling callee, the original records `before → touch:nulling → between → use` and throws `TypeError` when reading the property. Removing the call gives `before → between → use` and returns true for either supplied callee. Resolve the binding and check its effects before removing or moving the call.

## TS-048.01 · loop versus map

For a dense array, the loop and map callbacks observe `visit:1 → visit:2` and produce equal output. For `[1, , 3]`, loop observation is `[1, undefined, 3]`, while map callbacks see `[1, 3]` and the result retains a hole. An overridden iterator makes spread iteration yield `[9]` while map yields `[1, 2]`; a Set produces `[1, 2]` through the loop and the proposed `set.map(...)` call throws `TypeError`. A captured accumulator alias observes pushes to the original array and does not observe pushes to a replacement array.

## TS-066.03 · iteration does not establish an Iterable contract

The same array traversed twice yields `[1, 2]` both times; the same generator yields `[1, 2]` and then `[]`. A compiler fixture widens a caller parameter to `Iterable<number>` and asserts TS2339 for `.length` and TS7053 for numeric indexing. Search callers and run owner and caller tests before widening the parameter to `Iterable<T>`.

## TS-051.01 · fulfillment and rejection

With a rejected native Promise, a direct return escapes the local catch; awaiting catches and returns `fallback`. For a custom thenable whose `then` resolves and returns a sentinel, both direct and awaited calls resolve to that sentinel, while awaiting the thenable itself yields its fulfillment value. If `then` returns a rejected Promise, direct return rejects and runs finally without the local catch; awaiting catches and then runs finally. The asserted traces are `then → finally-direct` and `then → catch-awaited → finally-awaited`.
