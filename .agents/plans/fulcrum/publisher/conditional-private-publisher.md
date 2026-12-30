# Fulcrum Conditional Publisher plan

This section is reproduced from the [published Worker specification](https://github.com/aRustyDev/cflag/blob/515bdb5a269d53a62860b32acc1b89834c903e4fa28056cbf4d92aa81e1acc53/docs/design/phase-04-worker-specs.md#conditional-private-publisher). It describes a proposed Worker. Publication remains embedded in the API until the extraction gates are met.

## Conditional private Publisher

**Proposed only:** F-002, C-002/C-003/C-007. Extract solely when credential isolation, authenticated private call, app scope and rollback are qualified. API retains claim and orchestration; Publisher receives a fixed claimed app/definition/digest and returns read/create/readback observation. It must not accept arbitrary administrative requests, initialize Facts, claim Catalog intent or settle Catalog state. API submits the observation to `finishPublish` under its claim token. Current implementation instead runs provider calls inside API with its management credential.

Publisher readiness requires verified scoped credentials and reachability; redact credentials and flag payloads in logs, count provider failures, ambiguous outcomes and conflicts. Read before creating, read again after create or ambiguous response; mismatched live digest conflicts. Expiry fences Catalog settlement only: an already-issued provider HTTP request may still take effect after lease expiry. A retry must reconcile live state against the same immutable intent; no claim that fencing cancels provider effects. Define credential rotation, revocation and narrow capability enforcement before enabling this split.

## Governing decisions

- [Architecture decision ADR-002](https://github.com/aRustyDev/cflag/blob/515bdb5a269d53a62860b32acc1b89834c903e4fa28056cbf4d92aa81e1acc53/docs/design/phase-12-adr-register.md#adr-002-claimed-publication-and-conditional-publisher)
- [JavaScript runtime assessment](https://github.com/aRustyDev/cflag/blob/515bdb5a269d53a62860b32acc1b89834c903e4fa28056cbf4d92aa81e1acc53/docs/design/phase-06-runtime-analysis.md#worker-and-stage-comparison)
- [Task register and prerequisites](https://github.com/aRustyDev/cflag/blob/515bdb5a269d53a62860b32acc1b89834c903e4fa28056cbf4d92aa81e1acc53/docs/design/phase-10-task-register.md)
- [OBS-v1 role and stage matrix](https://github.com/aRustyDev/cflag/blob/515bdb5a269d53a62860b32acc1b89834c903e4fa28056cbf4d92aa81e1acc53/docs/design/observability.md#obs-publisher-poc)
- [Source license](LICENSE)
