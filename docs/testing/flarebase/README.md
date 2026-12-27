# Flarebase planned test guide

These scenarios describe proposed checks for the [Flarebase seam inventory](../../flarebase/design/seams.md). The staged design has no executable Worker suite. The runner and synthetic fixtures still need to be built.

## O1 identity and project scope

Exercise Edge and Governance with a synthetic project, an authorized principal, and a membership policy. Use the authorized request as a control, then try an absent, invalid, stale, or foreign-scope identity. Include caller-supplied actor headers on a valid request and verify they cannot override the authenticated identity.

Read back the scoped Governance decision. The authorized control reaches its intended operation using the authenticated identity. The denied requests cause no protected project operation. Correlate any denial audit event with the synthetic case.

## O5 review of the current plan

Use synthetic author and reviewer identities, two versions of a plan, and a successful check on the current version. Submit an independent review of the current digest. Exercise self-review, stale-digest, and unauthorized review cases separately.

Read back the review record and check reference. The authorized review binds to the exact current digest and successful check. Denials leave the approval and admission state unchanged.

## O8 dispatch and reconciliation

Use a synthetic outbox and a target fixture that records claims and receipts atomically. Deliver the same wakeup twice, then simulate a lost wakeup and verify the scheduler rediscovers the pending obligation. Reconcile each case against the scoped attempt and target ledger. Confirm one effect and one receipt for the successfully completed attempt.

Simulate a lost reply while the target batch may still be in flight. Verify that the missing receipt leaves the slot quarantined and produces no retry claim. Exercise release from quarantine only after a proved abort or a completed independent fence and verified receipt absence.

## Evidence and cleanup

Capture redacted case IDs, authorization outcomes, and counts of durable claims and receipts. Keep fixtures isolated and synthetic. Dispose of the owned data after checking for in-flight work. Retain the quarantined fixture and its evidence while the target outcome is ambiguous.
