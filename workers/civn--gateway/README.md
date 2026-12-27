# Civ n Gateway Worker

This plan defines the S1 Gateway as a TypeScript Cloudflare Worker for authenticated user requests. It adapts the approved run-admission, status, plan-review and plan-download operations over the private Control contract. The pinned design repository provides the role specification and runtime plan. It does not contain a standalone Gateway package, entrypoint or local test command.

## Runtime and dependencies

- The PoC uses a TypeScript adapter for synthetic Control. Later runtime comparisons require separate qualification.
- The Gateway relies on identity verification and compatible S2 Control contracts. Authorized plan reads use the S2/S3 path. Exact binding and configuration names are pending.
- Qualification includes denied caller and workspace cases, lost-response receipt lookup and telemetry redaction. The migration adds documentation only.

## Plans and provenance

- [Worker specification](../../.agents/plans/civn/gateway/worker-gateway.md)
- [Runtime assessment](https://github.com/aRustyDev/hestia/blob/3a28131b75153c5c9e9e19ab2530cf62bb84d5da/docs/src/civ-n/runtime/index.md)
- [Source license](../../.agents/plans/civn/gateway/LICENSE)

Deployment is managed through `aRustyDev/platform` when an approved target exists.
