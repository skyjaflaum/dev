---
name: skyaflaum-fulcrum
description: Develop, review, or migrate Fulcrum Workers and fixtures in Skyaflaum. Use for API and Capture, Catalog claims, Facts and watermarks, ReportRunner, publication, inference, or Recovery Admission.
---

# Fulcrum

- [API](../../../workers/fulcrum--api/README.md) hosts Capture, Catalog, and Facts in one package. Catalog owns run and claim state and finalization. Facts owns scoped events and watermarks. [ReportRunner](../../../workers/fulcrum--report-runner/README.md) consumes a claim, reads scoped data, and returns a settlement to Catalog. Trace both sides before changing claim or watermark semantics.
- The API owns publication. The [separate Publisher](../../plans/fulcrum/publisher/conditional-private-publisher.md) is deferred and would delegate only the scoped management call and readback under its own approved contract. Keep provider selection and durable settlement with their existing owners.
- Run `npm run check:product -- fulcrum` for migrated checks. Use the owning Workspace README and [product fixture directory](../../../tests/fulcrum/) to select publication, inference, or recovery tests. Some full-topology smokes require the pinned donor and local Flagship. Record which fixture or runtime actually ran.
