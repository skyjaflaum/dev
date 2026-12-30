---
name: skyaflaum-deja
description: Develop, review, or migrate Deja Workers, fixtures, and plans in Skyaflaum. Use for Gateway and Shared API routing, published status versus operations, preview and restore paths, or Authority and Machine Intake plans.
---

# Deja

- Start at [Gateway](../../../workers/deja--gateway/README.md) and [Shared API](../../../workers/deja--shared-api/README.md) for request routing. Gateway enforces the caller and route boundary. Status reads the published projection, while Operations owns authorized changes through Shared API. Check both sides before changing route classification or moving authorization between them.
- Authority is embedded in the current Shared API path. Check [Authority](../../plans/deja/authority/worker-authority.md) and [Machine Intake](../../plans/deja/machine/worker-machine-intake.md) for the proposed roles, stage limits, and deferred cutover. Keep Machine Intake draft-only in the design. Local fixture success supplies evidence for the tested role and topology.
- Run `npm run check:product -- deja` for migrated local checks. The Shared API README describes the optional D1 transaction cases. For preview, publication, backup, and probe work, identify the effect owner and use the matching [Deja fixtures and integration tests](../../../tests/deja/). Keep real delivery, shared state writes, and serving changes behind their approved role gates.
