# MaPi

MaPi organizes identity, session management, and authorization across four workstreams. This chapter brings the service contracts and Worker design specifications together. Use the pinned workstream plans for ownership, execution status, and authorization to run work.

## Service contracts and Worker designs

| Workstream | Service and event contracts | Worker specifications |
| --- | --- | --- |
| Hydra | [OAuth and OIDC](../../../mapi/design/hydra/service-contracts.md) | [Edge](../../../mapi/design/hydra/workers/edge.md), [Issuer](../../../mapi/design/hydra/workers/issuer.md), [Session](../../../mapi/design/hydra/workers/session.md), [Jobs](../../../mapi/design/hydra/workers/jobs.md) |
| Kratos | [Identity and sessions](../../../mapi/design/kratos/service-contracts.md) | [Edge](../../../mapi/design/kratos/workers/edge.md) |
| Keto | [Relationship authorization](../../../mapi/design/keto/service-contracts.md) | [Ingress](../../../mapi/design/keto/workers/ingress.md), [Evaluation](../../../mapi/design/keto/workers/evaluation.md), [Project Authority](../../../mapi/design/keto/workers/project-authority.md), [Control](../../../mapi/design/keto/workers/control.md), [Audit Delivery](../../../mapi/design/keto/workers/audit-delivery.md) |
| Talos | [MaPi service and compatibility contracts](../../../mapi/design/talos/service-contracts.md) | [Admin](../../../mapi/design/talos/workers/admin.md), [Authority](../../../mapi/design/talos/workers/authority.md), [Jobs](../../../mapi/design/talos/workers/jobs.md), [Recovery](../../../mapi/design/talos/workers/recovery.md) |

The [permission adapter reference](../../../mapi/design/reference/permission-adapter.md) describes the shared authorization boundary for callers. These are design records from the [pinned MaPi repository](https://github.com/aRustyDev/MaPi/tree/45afa4f7c7f115bb88be002035e4c7be387645aa), distributed under the [MIT license](../../../mapi/LICENSE). Their presence records the intended contracts. Deployment and qualification status come from each workstream's evidence.

## Workstream plans and canonical staged guides

- [Hydra workstream and phase index](https://github.com/aRustyDev/MaPi/blob/45afa4f7c7f115bb88be002035e4c7be387645aa/.agents/plans/hydra/README.md)
- [Kratos workstream and conversion stages](https://github.com/aRustyDev/MaPi/blob/45afa4f7c7f115bb88be002035e4c7be387645aa/.agents/plans/kratos/README.md) · [Staged operator proxy](../../../../workers/mapi--kratos-operator-proxy/README.md)
- [Keto workstream and milestones](https://github.com/aRustyDev/MaPi/blob/45afa4f7c7f115bb88be002035e4c7be387645aa/.agents/plans/keto/README.md) · [Staged control Worker](../../../../workers/mapi--keto-control/README.md)
- [Talos workstreams and stages](https://github.com/aRustyDev/MaPi/blob/45afa4f7c7f115bb88be002035e4c7be387645aa/.agents/plans/talos/README.md)
