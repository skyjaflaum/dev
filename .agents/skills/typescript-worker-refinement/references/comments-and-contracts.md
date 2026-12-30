# Comments and contract evidence

Use comments and syntax findings as review clues. Verify the owning API contract, actual types, callers, and runtime behavior before changing code. The synthetic observations below can be replayed with `node --test .github/config/type-refinement/tests/milestone-comments.test.mjs`. [Evidence fixtures](../../../../.github/config/type-refinement/tests/milestone-comments.test.mjs)

## JSDoc parameter correspondence

Compare each parsed `@param` name with the declared formal in the owning signature. Include braced type syntax, optional/defaulted parameters, overloads, and rest parameters. Read the description to ensure its claimed behavior belongs to that parameter. A conventionally shaped tag with a different name can still satisfy a lexical rule; it does not establish correspondence. Example: `/** @param {number} count Maximum entries. */ function list(limit: number) {}`. Contrast with a matching `limit` tag, then inspect parsed tags and formals separately.

TypeScript 5.9.3 reads the same description in both examples and parses the tag names as `count` and `limit` respectively. Only `limit` names the formal. Verify whether “Maximum entries” reflects the implementation separately.

## Non-mutation claims

Read the whole comment clause and identify the parameter it describes. Check direct writes, calls that may mutate, and mutation through aliases; distinguish a promise from an example or quoted status. A phrase hit is lexical evidence only. For `/** Does not mutate records. */ function summarize(records: RecordRow[]) { clear(records) }`, inspect `clear` and its effects. Compare with another read-only phrasing and confirm whether the source syntax is `T[]`, `Array<T>`, readonly, or an alias before recommending a type change.

In the runtime fixture, `clear(alias)` empties the caller-owned array, while reading `records.length` leaves an equal array intact. Check what the whole clause promises before using the two phrasings as evidence.

## Sentinel contracts

Check the documented return contract and real callers before treating `0`, `-1`, `""`, or another sentinel as failure. Exercise a valid zero or empty value and a genuine missing/error case. Prefer evidence from producers and consumers under the owning project. A scalar return match does not prove the value is an error sentinel; a named constant or nested callable can be outside the written matcher shape.

The fixture returns `0` for the valid count and preserves the empty configured value. The missing count and absent configuration entry both produce `undefined`.

## Assertion rationale

Read the non-null or type assertion together with its guard and comment. Exercise a value satisfying the guard and a value that fails or lacks the asserted property. Confirm that the rationale explains the specific assertion and remains true for both cases. A leading comment can suppress a configured candidate, but comment presence does not prove justification.

The initialized key succeeds in both access paths. With an unregistered key, the unchecked property read throws `TypeError`; an explicit membership guard throws the documented `RangeError` at that boundary.

## Result and thrown errors

Before replacing a direct throw in a function written with a `Result` return type, establish who owns the error boundary. Exercise an ordinary domain failure and an unexpected invariant failure; record which is returned as a typed error and which reaches the caller's error boundary. Unqualified generic syntax and a throw finding do not prove the resolved type or dictate the API policy.

The fixture returns a typed error for an absent user and the caller catches the unexpected corrupt entry. The valid entry returns a successful result.
