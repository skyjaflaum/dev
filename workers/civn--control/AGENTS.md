# Civ n Control Worker

- Start at [the pinned runtime entrypoint](src/index.ts) for Control, HTTP Gateway, and fixture Transfer. Preserve D1 migration order and the boundary with the separately owned Broker, Compute, VCS Fixture, and native Transfer.
- Check the request dispatch in [Control](src/control.ts) before changing an HTTP route. Retain the CLI-facing contract under `/api/tfe/v2/` and the native contract under `/api/v1/`. Preserve existing aliases and client-visible response shapes where the changed handler serves them.
- Use the [test inventory](test/README.md) to select a route fixture for request or response behavior, an ordered SQL-migration fixture for schema or persisted state, or the local Workerd handoff when the change crosses D1, R2, or service bindings. Use synthetic credentials, disposable state, and the fixture's loopback-only setup. Track Control, Gateway, and Transfer individually when one edit affects multiple roles in this package.
