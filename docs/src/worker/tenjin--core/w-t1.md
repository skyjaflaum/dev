# Tenjin grant and readiness

![Tenjin grant and readiness](../../assets/diagrams/worker/tenjin--core/w-t1.svg)

[Full-size SVG](../../assets/diagrams/worker/tenjin--core/w-t1.svg) · [Editable Mermaid](diagrams/w-t1.mermaid)

For operations using the invocation helper, Core checks live credential, run membership, experiment role and applicable model read scope. A grant binds audience, action, resource and operation digest, expiring at the earlier of 30 seconds and credential expiry. Transfer performs receiving verification via its own helper. Authenticated server-info and ordinary run artifact paths require both the Transfer binding and signing key; server-info returns capabilities, ordinary listing reads Core D1, and ordinary delegated operations use the invocation helper. Registry-pinned dispatch branches earlier and has its own authorized local list and Transfer-bound download.

The external Registry fixture supports reference and metadata assertions. Grant issuance, missing-binding refusal, peer completion and hosted configuration need matching evidence.

The linked fixtures describe test coverage. This view documents the pinned source and leaves hosted behavior unverified.

## Source references

- [workers/tenjin--core/workers/core/artifacts.mjs (L40)](https://github.com/skyjaflaum/dev/blob/b0519f311dd75befc6628f3c5ca07ed392552ce6/workers/tenjin--core/workers/core/artifacts.mjs#L40)
- [workers/tenjin--core/workers/core/artifacts.mjs (L194)](https://github.com/skyjaflaum/dev/blob/b0519f311dd75befc6628f3c5ca07ed392552ce6/workers/tenjin--core/workers/core/artifacts.mjs#L194)
- [workers/tenjin--core/workers/artifacts/grant.mjs (L15)](https://github.com/skyjaflaum/dev/blob/b0519f311dd75befc6628f3c5ca07ed392552ce6/workers/tenjin--core/workers/artifacts/grant.mjs#L15)
