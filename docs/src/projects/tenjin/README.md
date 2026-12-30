# Tenjin

Tenjin's [Worker design](../../../tenjin/design/worker-seams/index.md) covers its [architecture](../../../tenjin/design/worker-seams/architecture.md), [compatibility catalog](../../../tenjin/design/worker-seams/contracts.md), [state transitions and recovery](../../../tenjin/design/worker-seams/recovery.md), and [release evidence requirements](../../../tenjin/design/worker-seams/operations.md).

See the [qualification guide](../../../tenjin/design/qualification.md) for the stage dependencies and the evidence expected at each handoff.

## Local fixture guides

The commands in these guides reference paths in the [pinned Tenjin source checkout](https://github.com/aRustyDev/tenjin/tree/fdf5afc0ed755a925680283030ae3af04acc052a). They document local fixture inputs, observations, and open cases.

| Area | Guides |
| --- | --- |
| Upstream compatibility | [P01 local MLflow oracle](../../../tenjin/testing/fixtures/p01/README.md) |
| Tracking and access | [P02 tracking](../../../tenjin/testing/fixtures/p02/README.md) and [P05 scoped identity](../../../tenjin/testing/fixtures/p05/README.md) |
| Storage and Registry | [P06 managed Registry](../../../tenjin/testing/fixtures/p06/README.md) and [P07 artifact transport](../../../tenjin/testing/fixtures/p07/README.md) |
| Lineage and transactions | [T01 lineage and route preparation](../../../tenjin/testing/fixtures/t01/README.md), [T02 transaction preparation](../../../tenjin/testing/fixtures/t02/README.md), and the [T02 offline provider lifecycle model](../../../tenjin/testing/t02-simulated-provider-lifecycle.md) |
| Search and publication | [T03 search](../../../tenjin/testing/fixtures/t03/README.md) and [T04 publication recovery](../../../tenjin/testing/fixtures/t04/README.md) |
| Webhooks | [T05 synchronous webhook fixture](../../../tenjin/testing/fixtures/t05/synchronous-test.md) |
| Export | [T06 local export](../../../tenjin/testing/fixtures/t06/README.md), [local recovery qualification](../../../tenjin/testing/t06-local-recovery.md), and [recovery diagnostics](../../../tenjin/testing/t06-recovery-diagnostics.md) |

The T06 recovery guide reports a local wakeup gap after Miniflare runtime recreation. A persisted retry stayed due while the original workflow remained running at 100 rows. Explicit pause/resume and scheduled recovery completed a 101-row job. Ordinary runtime-restart and overdue-restart cases are still open. Keep partial exports unavailable in those cases.

## Staged Workers

- [Core](../../../../workers/tenjin--core/README.md)
- [Transfer](../../../../workers/tenjin--transfer/README.md)
- [R2 storage fixture](../../../../workers/tenjin--r2-storage-fixture/README.md)

See the [MIT license](../../../tenjin/LICENSE) for the imported guides.
