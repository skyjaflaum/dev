# Tenjin multipart termination

![Tenjin multipart termination](../../assets/diagrams/worker/tenjin--core/w-t2.svg)

[Full-size SVG](../../assets/diagrams/worker/tenjin--core/w-t2.svg) · [Editable Mermaid](diagrams/w-t2.mermaid)

Finish checks authorized lookup. Fresh completion wins a guarded claim before calling Transfer, then requires inspected complete state, matching write identity and valid size matching the reported completion before a still-live Core claim settles. Identical completed part-list replay succeeds without another completion call; a conflicting replay returns 409. Abort requires the expected positive empty-object response. The bounded private expiry scan repeats eligibility at claim. Separate completion-only reconciliation inspects Transfer after an expired claim and can settle without a second completion call; ambiguity can leave a claim in place.

Core's durable upload row and fence are separate from Transfer's response and storage contents. The external Registry fixture does not exercise this lifecycle; replay, abort, expiry and reconciliation require matching cases and independent durable and storage evidence.

The linked fixtures describe test coverage. This view documents the pinned source and leaves hosted behavior unverified.

## Source references

- [workers/tenjin--core/workers/core/artifacts.mjs (L296)](https://github.com/skyjaflaum/dev/blob/b0519f311dd75befc6628f3c5ca07ed392552ce6/workers/tenjin--core/workers/core/artifacts.mjs#L296)
- [workers/tenjin--core/workers/core/artifacts.mjs (L303)](https://github.com/skyjaflaum/dev/blob/b0519f311dd75befc6628f3c5ca07ed392552ce6/workers/tenjin--core/workers/core/artifacts.mjs#L303)
- [workers/tenjin--core/workers/core/artifacts.mjs (L335)](https://github.com/skyjaflaum/dev/blob/b0519f311dd75befc6628f3c5ca07ed392552ce6/workers/tenjin--core/workers/core/artifacts.mjs#L335)
- [workers/tenjin--core/workers/core/artifacts.mjs (L357)](https://github.com/skyjaflaum/dev/blob/b0519f311dd75befc6628f3c5ca07ed392552ce6/workers/tenjin--core/workers/core/artifacts.mjs#L357)
- [workers/tenjin--core/workers/core/artifacts.sql (L1)](https://github.com/skyjaflaum/dev/blob/b0519f311dd75befc6628f3c5ca07ed392552ce6/workers/tenjin--core/workers/core/artifacts.sql#L1)
