# Pande planned test guide

These scenarios use synthetic reservations and generations. Dev staging has no test harness for these scenarios. Keep explicitly disabled roles inactive throughout.

## OP-02 reservation retry and payload conflict

Create a synthetic reservation with a stable request key and payload. Submit it, then retry with the same key and identical payload. Expect the same run identity and recovered original creation flag. Confirm that authoritative metadata contains a single reservation. Retry the key with a changed payload and expect a conflict without changing the reservation. Remove the reservation and synthetic identity, then verify their absence from the authoritative store.

## OP-04 stop fence and stale generation

Start with a synthetic active generation and a queued launch request. Issue stop, then attempt launch with both the current and a stale generation. Expect the stop fence to prevent launch and stale-generation requests to be rejected. Read back the authoritative generation and downstream commit record to confirm no post-stop launch committed. Remove the synthetic job, generation, and credentials, then verify cleanup from their authoritative stores.

Read the [Pande operations seams at the pinned revision](https://github.com/aRustyDev/pande/blob/df34813de6aa04d5c769744d918e98dd2d6b19cf/docs/microservices/initial-seams/operations.md).
