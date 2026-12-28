# Pande

Pande’s worker specification bundle is a Phase 4 proposal. It explicitly leaves implementation, hosted evidence, and human approvals open. The design describes worker and companion roles for admission, authority, durable run coordination, execution, publication, recovery, and cleanup; these are proposed responsibilities, not deployment claims.

## Worker specifications

Start with the [specification index](../../../pande/worker-specs/README.md). The [dispatch and execution design](../../../pande/worker-specs/dispatch-execution.md) covers durable run coordination and the supervised Python runner. The [contracts](../../../pande/worker-specs/contracts.md) and [system flows](../../../pande/worker-specs/flows.md) describe proposed boundaries, state transitions, and failure handling. The documents are pinned to public revision `5d8bf303178b6eabe0de3e1cff0f51b20ddf7029`; see their linked source and seam references for broader context.

The existing [Pande testing guide](../../../testing/pande/README.md) remains canonical and was not changed by this import. It must be consulted for test scope; this chapter does not report a test or hosted result. The imported [project license](../../../pande/LICENSE) stays with the source documentation.
