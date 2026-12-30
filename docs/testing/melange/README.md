# Melange planned test guide

These scenarios are plans for synthetic local or isolated evaluation. Dev staging has no test harness for these scenarios. Admission remains disabled at this proof of concept and the evaluator remains embedded in the graph host.

## F-003 retry and changed-body conflict

Use a synthetic graph, authorized writer, mutation body, and idempotency key. Submit the mutation, then retry the same key with the identical body. Expect the original receipt and revision from authoritative graph readback. Retry with a changed body and expect a conflict with no additional mutation. Remove the synthetic graph and credentials, then verify their absence from the authoritative stores.

## F-002 and F-004 revision-bound evaluation

Create a synthetic schema and tuple set at one chosen revision. Run a point check and a bounded bulk check against that revision. Confirm both use the chosen revision, the bulk result stays within its configured bound, and authoritative graph readback agrees with the evaluated inputs. Repeat with a missing dependency or evaluator failure and confirm no result is interpreted as allow. Remove the synthetic graph and fixtures, then verify cleanup through graph readback.

Read the [Melange design seams at the pinned revision](https://github.com/aRustyDev/reba-cf/blob/498547c02ecf404c218d495fcfe551242add5abb/docs/design/seams.md).
