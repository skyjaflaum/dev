# Deja Worker specification: Backup Worker and Workflow

Phase 4 review accepted revision `3fdf5981e8a617771423f1fcbbcac811dd89da4d` for progression; later changes require their own review and no product approval is implied. [Index](https://github.com/aRustyDev/status/blob/1d04ccca2b7407f7c498922dc1eb4970f8998972/docs/src/deja-workers.md) · [flows and contracts](https://github.com/aRustyDev/status/blob/1d04ccca2b7407f7c498922dc1eb4970f8998972/docs/src/deja-worker-flows.md) · [seams](https://github.com/aRustyDev/status/blob/1d04ccca2b7407f7c498922dc1eb4970f8998972/docs/src/deja-service-seams.md). Existing code: [pinned source](https://github.com/aRustyDev/status/blob/1d04ccca2b7407f7c498922dc1eb4970f8998972/apps/backup/src/index.ts).

## Existing role and exposure

Private operations binding `BACKUPS` reaches a Worker with `BACKUP_BUCKET` and `BACKUP_WORKFLOW`; Workflow concurrency is one. Export targets configured `DATABASE_ID`. The private service starts or reuses the Workflow, writes its marker and returns 202 to operations. Operations awaits its audit write before returning that response to the browser. Audit failure can mask an already launched Workflow; retry with the same actor and idempotency key. Audit and Workflow are not transactional. Download checks manifest and size; verify hashes the stream. A checksum does not protect against replacement of both object and manifest.

## Proposed contract and qualification

Keep signed URLs and content out of telemetry. Export may lock D1. Reconcile missing audit or objects and retry only idempotent steps. Restore in isolation after fencing all writers and egress; quarantine restored jobs and reconcile external receipts, credentials, Access, endpoints and Vault verifier. Configuration, keys, Access and Gatus are excluded. Qualify real export/restore, limits and cleanup.

## Operations

Record correlation, outcome, version and latency without credentials, bodies, signed URLs or sensitive content. Fail closed with generic dependency errors. Retry ambiguous effects only with documented deduplication or reconciliation. Verify bindings, configuration and dependencies before readiness; qualify account limits, permissions, rollback and isolated recovery. The Deja design lead owns unresolved decisions until an operational owner accepts them. See [flows](https://github.com/aRustyDev/status/blob/1d04ccca2b7407f7c498922dc1eb4970f8998972/docs/src/deja-worker-flows.md) for contracts and recovery.

## Reconciled stage composition

See the [canonical reconciliation](https://github.com/aRustyDev/status/blob/1d04ccca2b7407f7c498922dc1eb4970f8998972/docs/src/deja-stage-reconciliation.md) for shared dependencies, evidence scope, owners and cleanup. These are proposed gates, not completed tests.

| Stage | Composition and acceptance |
| --- | --- |
| PoC | May exist; Worker and embedded Workflow disabled. |
| Prototype | Isolated export and launch/retry ambiguity fixture. |
| MVP | Qualified actual-resource backup and isolated restore before enablement. |
| Production | Qualified recovery; reconcile Workflow, marker and audit, retain approved recovery copies. |

Dependencies and retirement: qualify the relevant upstream bindings, authorization and scoped fixtures before enablement; stop and drain work, reconcile uncertain effects, revoke fixture grants and verify scoped readback before retiring temporary resources. Shared resources and approved recovery copies require their own owner and retention decision.
