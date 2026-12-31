# Deja Gateway Worker

- The upstream Shared API owner maintains the [route classifier](scope.ts). Before updating Gateway's pinned copy, compare it and the route cases with the [Shared API wrapper](../deja--shared-api/README.md).
- For a change to preview or role routing, use the local [preview case](tests/preview.test.mts) and follow the selected companion binding. Check the [Dispatcher instructions](../deja--branch-preview-dispatcher/AGENTS.md) when the change affects selector, caller, or release handling. Verify invocation traces, metrics, and redaction with synthetic requests for the assigned OBS-v1 scope before refinement.
