# Civ n Control Worker

- Start at [the pinned runtime entrypoint](src/index.ts) for Control, HTTP Gateway, and fixture Transfer. Preserve D1 migration order and the boundary with the separately owned Broker, Compute, VCS Fixture, and native Transfer.
- Read [the test inventory](test/README.md) for the operation being changed. Use its existing synthetic credentials, disposable state, and required loopback-only setup. Track Control, Gateway, and Transfer individually when one edit affects multiple roles in this package.
