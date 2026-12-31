---
name: skyaflaum-deja
description: Develop, review, or migrate Deja Workers, fixtures, and plans in Skyaflaum. Use for Gateway and Shared API routing, Probe policy, branch previews, publication or restore, and Authority and Machine Intake plans.
---

# Deja

- Start at [Gateway](../../../workers/deja--gateway/README.md) and [Shared API](../../../workers/deja--shared-api/README.md) for request routing. Gateway enforces the caller and route boundary. Status reads the published projection, while Operations owns authorized changes through Shared API. Check both sides before changing route classification or moving authorization between them.
- Authority is embedded in the current Shared API path. Check [Authority](../../plans/deja/authority/worker-authority.md) and [Machine Intake](../../plans/deja/machine/worker-machine-intake.md) for the proposed roles, stage limits, and deferred cutover. Keep Machine Intake draft-only in the design. Local fixture success supplies evidence for the tested role and topology.
- Run `npm run check:product -- deja` for migrated local checks. The [Shared API guide](../../../workers/deja--shared-api/README.md) describes the optional D1 transaction cases. Follow the [Probe instructions](../../../workers/deja--probe/AGENTS.md) for monitoring changes. For publication and backup, identify the effect owner and select the matching [local fixture](../../../tests/deja/). Keep real delivery, shared state writes, and serving changes behind their approved role gates.

## Verify a branch preview change

- Trace the selector and caller from [Gateway](../../../workers/deja--gateway/AGENTS.md) through the [Dispatcher](../../../workers/deja--branch-preview-dispatcher/AGENTS.md) to the selected release binding. Preserve the release check and fail closed on denied, stale, or unavailable routing. Use the direct Gateway and Dispatcher tests for request routing and the [preview policy fixture](../../../tests/deja/fixtures/preview-policy/AGENTS.md) for approval, inventory, and branch dispatch decisions.
- Choose the [Board browser and Worker fixture](../../../tests/deja/fixtures/board-worker-integration/README.md) only when the change needs its browser or private Worker path. Record which fixture ran. For an authorized hosted preview, use the deployment summary to verify the selector, release, environment, and caller before testing. Keep mutable test records scoped to that preview and verify their cleanup.
