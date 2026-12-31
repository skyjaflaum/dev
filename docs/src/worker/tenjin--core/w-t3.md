# Tenjin artifact records

![Tenjin artifact records](../../assets/diagrams/worker/tenjin--core/w-t3.svg)

[Full-size SVG](../../assets/diagrams/worker/tenjin--core/w-t3.svg) · [Editable Mermaid](diagrams/w-t3.mermaid)

Model version key is (name, version), and the file key is (name, version, path); the file references the version through the composite (name, version) FK; a file has a required upload FK with restricted deletion, and multiple file rows can refer to one upload. For managed versions, the revised trigger rejects empty, invalid or purge-pending sources. External references skip managed pinning.

Purge claim requires the safety marker, live authorization, no managed pins or active generation for the same logical path, and a guarded transition that hides the generation. Reconciliation needs a fenced claim and provider result of deleted or absent before guarded D1 settlement. A missing marker or ambiguous provider result prevents a new purged settlement. The local Node SQLite fixture applies specified schema inputs and migrations 0004–0006 and asserts pin/purge orders, missing marker and external references; deployed migration order and provider deletion are unverified.

The linked fixtures describe test coverage. This view documents the pinned source and leaves hosted behavior unverified.

## Source references

- [workers/tenjin--core/workers/core/artifacts.sql (L1)](https://github.com/skyjaflaum/dev/blob/b0519f311dd75befc6628f3c5ca07ed392552ce6/workers/tenjin--core/workers/core/artifacts.sql#L1)
- [workers/tenjin--core/workers/core/registry.sql (L28)](https://github.com/skyjaflaum/dev/blob/b0519f311dd75befc6628f3c5ca07ed392552ce6/workers/tenjin--core/workers/core/registry.sql#L28)
- [workers/tenjin--core/workers/core/artifacts.mjs (L391)](https://github.com/skyjaflaum/dev/blob/b0519f311dd75befc6628f3c5ca07ed392552ce6/workers/tenjin--core/workers/core/artifacts.mjs#L391)
- [workers/tenjin--core/workers/core/artifacts.mjs (L416)](https://github.com/skyjaflaum/dev/blob/b0519f311dd75befc6628f3c5ca07ed392552ce6/workers/tenjin--core/workers/core/artifacts.mjs#L416)
- [workers/tenjin--core/workers/core/migrations/0006_storage_profiles.sql (L1)](https://github.com/skyjaflaum/dev/blob/b0519f311dd75befc6628f3c5ca07ed392552ce6/workers/tenjin--core/workers/core/migrations/0006_storage_profiles.sql#L1)
