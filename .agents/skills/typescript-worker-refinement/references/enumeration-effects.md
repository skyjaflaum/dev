# Enumeration effect recipes

Run these observations with the repository's locked Node runtime (`node --test .github/config/type-refinement/tests/enumeration-effects.test.mjs`). They are synthetic JavaScript evidence, not a claim about an enrolled Worker's inputs.

## `for...in` versus `Object.entries`

Use a fresh object with one enumerable prototype key, an own getter, and a later own data key. Read values during the loop and update the later key after visiting the first key. Record key order, getter order and emitted values. `for...in` visits own and inherited enumerable string keys and reads each value when the body asks for it. `Object.entries` snapshots own enumerable string key/value pairs before the body; it omits inherited keys and eagerly invokes own getters. In the executable fixture, the trace is `for...in`: `first=1`, `later=4`, `inherited=3`; entries: `first=1`, `later=2`, with the own getter run once in each version. Only convert when those differences preserve the intended behavior.

## `Object.keys` versus `Object.entries`

Use a fresh proxy with logged `ownKeys` and `get` traps, two own enumerable keys, a body mutation of the second value and an immediate `break`. `Object.keys` obtains the key list first and the loop reads only the first value before exiting. `Object.entries` obtains keys and reads both values before the first body iteration, so the second read precedes the mutation and still occurs despite the break. The fixture records `Object.keys`: `ownKeys`, `get:first`, first body; entries: `ownKeys`, `get:first`, `get:later`, first body. Compare traces and values, including getter/proxy effects and body/callee writes, before changing the form.
