# Tenjin local recovery

The T06 note documents a local synthetic recovery fixture for Workflows, D1, R2, and private Core bindings. It distinguishes durable pause/resume, scheduled recovery, explicit takeover, and native runtime restart behavior.

## Evidence status

The pinned guide reports a local wakeup gap after Miniflare runtime recreation: a persisted retry stayed due while the original workflow remained running at 100 rows; explicit pause/resume and scheduled recovery completed a 101-row job. The ordinary recreated-runtime and overdue-restart cases remain blocked. These results are local fixture observations only; they do not establish hosted behavior, production bindings, or hosted telemetry readiness. Keep partial exports unavailable in blocked cases.

- [T06 local recovery qualification](../../../tenjin/testing/t06-local-recovery.md)
- [Pinned local evidence runner](https://github.com/aRustyDev/tenjin/blob/fdf5afc0ed755a925680283030ae3af04acc052a/tests/t06/workflow-restart.mjs)
- [Tenjin Core Worker](../../../../workers/tenjin--core/README.md)
- [Tenjin transfer Worker](../../../../workers/tenjin--transfer/README.md)
- [R2 storage fixture Worker](../../../../workers/tenjin--r2-storage-fixture/README.md)
- [MIT license](../../../tenjin/LICENSE)

The owner fields are not assigned by this chapter; the source guide names the operator control and scheduled-claim responsibilities and says independent evidence review is required for OBS-v1 signals.
