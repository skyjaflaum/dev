# Cygnus operational readiness

Use the [staging test guide](../../testing/cygnus/README.md) for runnable local checks and the [observability requirements](observability.md) for qualification. The checks below describe what evidence to collect for a candidate. Each record should identify the exact scope, version, operator and independent reviewer.

## Alerts and audit

- Check that the operator can retrieve a correlated, redacted record for a successful call and for a denied or failed call.
- Stop a synthetic heartbeat, observe delivery of the missing-heartbeat alert, then restore the heartbeat and observe clearing. Verify monitoring stays scoped to the intended fixture identity.
- Exercise an audit archive failure and recovery. Preserve uncertain state for reconciliation and verify downstream admission follows the documented archive policy.

## Bridge migration and recovery

- Inventory the scope of the source bridge and its dependencies. Qualify isolated target credentials and test each required operation before moving traffic.
- Compare records needed to reconcile admitted work, provider effects and consumer acknowledgments. Block reopening when an admission or provider effect remains uncertain.
- Qualify restoration with a coordinated recovery point, ownership proof and independent records from both sides of any handoff. Confirm the old authority is fenced before reopening a replacement.
- Keep the failure, recovery and cleanup observations with the candidate. Apply the [stage gates](stage-plan.md) to each affected service before any claim of hosted readiness.
