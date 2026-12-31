# Tenjin artifact operation and publication

![Tenjin artifact operation and publication](../../assets/diagrams/product/tenjin/p-t.svg)

[Full-size SVG](../../assets/diagrams/product/tenjin/p-t.svg) · [Editable Mermaid](diagrams/p-t.mermaid)

Core authorizes and signs the operation; Transfer verifies it and selects one downstream binding. Storage effects and Core metadata publication are separate boundaries.

**Text equivalent.** Core validates the operation and target, checks live credential, run and permissions, and rechecks authority before signing the serialized operation digest, including any profile. Missing Core service or signing configuration is an upstream unavailable result. With profile routing enabled, Core selects and stores a profile for new reservations; later reads use the stored profile, while older entries without one use the default. Transfer verifies scope and digest before selection. The recognized profiles select model-weights and run-artifacts bindings respectively. For well-shaped commands, signature or digest mismatch returns 403, unknown profile returns 400, and a missing selected binding or thrown storage fetch returns 503. There is no fallback. Transfer forwards operation data to the selected action endpoint, which handles bytes. For completion, Core requests a separate inspection and requires completed state, matching write identity and size, and makes a fenced metadata update. A failed inspection or fence can leave a storage effect without a published pointer. Registry separately writes authorized metadata references.

The profile fixture checks three selected fetch doubles and refusal cases; separate external-reference assertions concern local metadata. Neither establishes provider persistence or hosted R2.

## Source references

- [workers/tenjin--transfer/workers/artifacts/transfer.mjs (L4–21)](https://github.com/skyjaflaum/dev/blob/b0519f311dd75befc6628f3c5ca07ed392552ce6/workers/tenjin--transfer/workers/artifacts/transfer.mjs#L4-L21)
- [workers/tenjin--transfer/workers/artifacts/grant.mjs (L22–38)](https://github.com/skyjaflaum/dev/blob/b0519f311dd75befc6628f3c5ca07ed392552ce6/workers/tenjin--transfer/workers/artifacts/grant.mjs#L22-L38)
- [workers/tenjin--transfer/workers/artifacts/transfer.mjs (L20–36)](https://github.com/skyjaflaum/dev/blob/b0519f311dd75befc6628f3c5ca07ed392552ce6/workers/tenjin--transfer/workers/artifacts/transfer.mjs#L20-L36)
- [workers/tenjin--transfer/tests/t04/profile.test.mjs (L8–46)](https://github.com/skyjaflaum/dev/blob/b0519f311dd75befc6628f3c5ca07ed392552ce6/workers/tenjin--transfer/tests/t04/profile.test.mjs#L8-L46)
- [workers/tenjin--transfer/tests/t04/external-source.mjs (L1–12)](https://github.com/skyjaflaum/dev/blob/b0519f311dd75befc6628f3c5ca07ed392552ce6/workers/tenjin--transfer/tests/t04/external-source.mjs#L1-L12)
- [workers/tenjin--core/workers/core/index.mjs (L18–50)](https://github.com/skyjaflaum/dev/blob/b0519f311dd75befc6628f3c5ca07ed392552ce6/workers/tenjin--core/workers/core/index.mjs#L18-L50)
- [workers/tenjin--core/workers/core/artifacts.mjs (L201–236)](https://github.com/skyjaflaum/dev/blob/b0519f311dd75befc6628f3c5ca07ed392552ce6/workers/tenjin--core/workers/core/artifacts.mjs#L201-L236)
- [workers/tenjin--core/workers/core/artifacts.mjs (L40–58)](https://github.com/skyjaflaum/dev/blob/b0519f311dd75befc6628f3c5ca07ed392552ce6/workers/tenjin--core/workers/core/artifacts.mjs#L40-L58)
- [workers/tenjin--core/workers/artifacts/grant.mjs (L14–34)](https://github.com/skyjaflaum/dev/blob/b0519f311dd75befc6628f3c5ca07ed392552ce6/workers/tenjin--core/workers/artifacts/grant.mjs#L14-L34)
- [workers/tenjin--transfer/workers/artifacts/transfer.mjs (L6–35)](https://github.com/skyjaflaum/dev/blob/b0519f311dd75befc6628f3c5ca07ed392552ce6/workers/tenjin--transfer/workers/artifacts/transfer.mjs#L6-L35)
- [workers/tenjin--core/workers/core/artifacts.mjs (L242–269)](https://github.com/skyjaflaum/dev/blob/b0519f311dd75befc6628f3c5ca07ed392552ce6/workers/tenjin--core/workers/core/artifacts.mjs#L242-L269)
- [workers/tenjin--core/workers/core/artifacts.mjs (L60–63)](https://github.com/skyjaflaum/dev/blob/b0519f311dd75befc6628f3c5ca07ed392552ce6/workers/tenjin--core/workers/core/artifacts.mjs#L60-L63)
- [workers/tenjin--core/workers/core/artifacts.mjs (L94–115)](https://github.com/skyjaflaum/dev/blob/b0519f311dd75befc6628f3c5ca07ed392552ce6/workers/tenjin--core/workers/core/artifacts.mjs#L94-L115)
- [workers/tenjin--core/workers/core/artifacts.mjs (L274–282)](https://github.com/skyjaflaum/dev/blob/b0519f311dd75befc6628f3c5ca07ed392552ce6/workers/tenjin--core/workers/core/artifacts.mjs#L274-L282)
- [workers/tenjin--transfer/workers/artifacts/transfer.mjs (L20–34)](https://github.com/skyjaflaum/dev/blob/b0519f311dd75befc6628f3c5ca07ed392552ce6/workers/tenjin--transfer/workers/artifacts/transfer.mjs#L20-L34)
- [workers/tenjin--core/workers/core/artifacts.mjs (L306–330)](https://github.com/skyjaflaum/dev/blob/b0519f311dd75befc6628f3c5ca07ed392552ce6/workers/tenjin--core/workers/core/artifacts.mjs#L306-L330)
- [workers/tenjin--core/workers/core/registry.mjs (L183–203)](https://github.com/skyjaflaum/dev/blob/b0519f311dd75befc6628f3c5ca07ed392552ce6/workers/tenjin--core/workers/core/registry.mjs#L183-L203)
- [workers/tenjin--core/workers/core/registry.mjs (L225–234)](https://github.com/skyjaflaum/dev/blob/b0519f311dd75befc6628f3c5ca07ed392552ce6/workers/tenjin--core/workers/core/registry.mjs#L225-L234)
- [workers/tenjin--core/tests/t04/external-registry.test.mjs (L7–45)](https://github.com/skyjaflaum/dev/blob/b0519f311dd75befc6628f3c5ca07ed392552ce6/workers/tenjin--core/tests/t04/external-registry.test.mjs#L7-L45)
