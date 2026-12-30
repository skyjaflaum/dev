---
name: skyaflaum-fulcrum
description: Develop, review, or migrate Fulcrum Workers and fixtures in Skyaflaum. Use for API and Capture, Catalog claims, Facts and watermarks, ReportRunner, publication, inference, or Recovery Admission.
---

# Fulcrum

- [API](../../../workers/fulcrum--api/README.md) hosts Capture, Catalog, and Facts in one package. Catalog owns run and claim state and finalization. Facts owns scoped events and watermarks. [ReportRunner](../../../workers/fulcrum--report-runner/README.md) consumes a claim, reads scoped data, and returns a settlement to Catalog. Trace both sides before changing claim or watermark semantics.
- The API owns publication. The [separate Publisher](../../plans/fulcrum/publisher/conditional-private-publisher.md) is deferred and would delegate only the scoped management call and readback under its own approved contract. Keep provider selection and durable settlement with their existing owners.
- Run `npm run check:product -- fulcrum` for migrated checks. Use the owning workspace README and [product fixture directory](../../../tests/fulcrum/) to select publication, inference, or recovery tests. Some full-topology smokes require the pinned donor and local Flagship. Record which fixture or runtime actually ran.

## Qualify parity and recovery

- Use the pinned fixed binary contract for the current A/B slice. When expanding compatibility, select the exact behavior and version from the [GrowthBook parity inventory](https://github.com/aRustyDev/cflag/blob/a2fdb1a67bcdb3a5caf78600acb11eeda43a36be8700f99ba04d3bf7fc76893e/docs/parity/README.md) and establish its prerequisites and acceptance evidence. For shared history or generalized metrics, qualify the source and identity grain. Use independent method fixtures for each new inference claim.
- Match the recovery test to the accepted policy. Read the [Recovery Admission scope](../../../tests/fulcrum/fixtures/recovery-admission/AGENTS.md) for the retained local tests and the checkpoint contract. If the policy requires survival of later acknowledged writes, rehearse loss of a disposable primary with a write after the backup and an independently retained receipt. Reconcile the restored fact, deduplication and cutoff or watermark effects, and any dependent report. Repeat with unresolved authority and verify the scope remains held.
