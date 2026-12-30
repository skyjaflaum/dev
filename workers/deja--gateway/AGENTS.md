# Deja Gateway Worker

- The upstream Shared API owner maintains the [route classifier](scope.ts). Before updating Gateway's pinned copy, compare it and the route cases with the [Shared API wrapper](../deja--shared-api/README.md).
- For a change to preview or role routing, use the local [preview case](tests/preview.test.mts) and the affected companion binding where needed. Verify invocation traces, metrics, and redaction with synthetic requests for the assigned OBS-v1 scope before refinement.
