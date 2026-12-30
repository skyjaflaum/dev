# Deja Branch Preview Dispatcher

- Trace the [Dispatcher](upstream/runtime/dispatcher.ts) from the selector admitted by [Gateway](../deja--gateway/AGENTS.md) to the private release binding. Preserve the checks on the active flag, selected release, and verification caller, and retain the uncached responses.
- Keep the missing or mismatched selector response distinct from an unavailable evaluation or binding. Use the [focused fixture](README.md) with synthetic flag and service bindings. For an authorization change, verify denied proof or an absent active flag through the relevant request path.
