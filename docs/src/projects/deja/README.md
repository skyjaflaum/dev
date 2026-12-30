# Deja

Deja is a proposed migration of the Better Status Page application toward a set of Cloudflare Workers with clearer authority and recovery boundaries. The design material is a plan, not evidence that the proposed deployment or qualification has been completed. Start with the [source README](../../../deja/source-README.md), [upstream notes](../../../deja/UPSTREAM.md), and [license](../../../deja/LICENSE).

## Architecture and scope

The [Worker index](../../../deja/design/deja-workers.md) describes the proposed roles and staged qualification. The [service seam inventory](../../../deja/design/deja-service-seams.md) records current write paths, proposed ownership, and unresolved decisions. The initial protected reader path uses Access and a gateway, a status API projection, and a reader UI that owns assets rather than domain data.

The [Reader UI design](../../../deja/design/deja-worker-reader-ui.md) calls for a protected synthetic published board, draft exclusion, compatible API and assets, and later list, paging, detail, and polling fixtures. Its rollback evidence must show that the prior compatible assets or legacy UI can be restored and that the reader still enforces access and excludes drafts.

The [Admin UI design](../../../deja/design/deja-worker-admin-ui.md) treats the UI as non-authoritative: commands go through the operations or monitoring APIs, which enforce roles and Origin. Gatus-managed monitors remain read-only and unsupported controls stay disabled. Its rollback evidence covers disabling or switching the admin asset route while confirming that command authorization remains in the APIs.

## Rollback boundaries

| Surface | Board fact to preserve during rollback |
| --- | --- |
| Reader UI | Switch to a compatible previous asset version or legacy UI; verify protected navigation, access denial, and draft exclusion. |
| Admin UI | Disable or switch the admin route or compatible asset version; verify every command still requires API authorization. |
| Legacy board deployment | Treat it as an alternate deployment and D1 writer. Fence the new writer before restoring legacy command paths, keep only one command-family writer active, then verify compatible bindings and audit/receipt behavior before reopening. |

These are design gates, not completed test results. Follow the [Worker and service designs](../../../deja/design/deja-workers.md) for prerequisites and evidence. Deployment ownership remains with `aRustyDev/platform`.

## Design diagrams and product guides

- [System design and proposed logical boundaries](../../../deja/design/deja-microservices.md)
- [Worker architecture and operation sequences](../../../deja/design/deja-worker-flows.md)
- [Decisions](../../../deja/design/deja-architecture-decisions.md), [data flows](../../../deja/design/deja-data-flows.md), and [permissions](../../../deja/design/deja-cloudflare-permissions.md)
- [Protected publication design](../../../deja/design/deja-protected-publication.md)
- [Better Status Page product guides](../../../deja/product/README.md) and [OpenAPI reference](../../../deja/product/openapi.yaml)

The Better Status Page guides describe the donor application's product profiles. Use the Worker design documents above when checking the narrower Deja scope.

## Compatibility record

The [historical compatibility baseline](../../../deja/compatibility/README.md) includes the pinned Node, upstream, and Worker route matrix with its three synthetic captures. Use the archived captures to compare historical behavior. The index also links the staged unit fixture guides for the current candidate.
