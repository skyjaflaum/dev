# Compatibility baseline

The [route matrix](fixtures.md) documents four historical profiles from the pinned Status source. The Node and Worker captures use Status revision `892bee04f1ea0fca4d91eaccef79641b1330dc05`. The upstream capture uses Better Status Page revision `5453e1b537de314c313270a24b1450f137b43a9c`. A fresh local replay at those revisions matched all three archived captures byte for byte.

Use the synthetic captures for historical comparison. The donor reproduction steps require disposable checkouts of the exact revisions, their locked dependencies, and browser tooling. Use the [Deja Worker inventory](../design/deja-workers.md) and the staged fixture guides below to assess the current candidate.

## Recorded profile differences

The table summarizes the classifications and route outcomes in the pinned guide. The three status codes in each cell are canonical request, trailing slash, and wrong method.

| Route | Node / upstream | Legacy Worker | BSP Worker | Recorded assessment |
|---|---:|---:|---:|---|
| Reader layout | 200/404/404 | 404/404/404 | 200/404/404 | Legacy has no layout route. |
| Reader incident list (`limit=1`) | 200/400/404 | 200/404/404 | 200/404/404 | Worker list returns all fixture incidents; BSP paging is a recorded gap. |
| Reader incident detail | 200/404/404 | 404/404/404 | 404/404/404 | Worker detail is a recorded gap. |
| Operator create incident | 200/200/200 | 201/201/200 | 201/404/200 | Response shapes and slash behavior vary by profile. |
| Reader visibility | Node layout hides one internal monitor | Worker exposes both components | Worker exposes both monitors | No equivalent Worker published-layout selector was captured. |

See [the full route matrix and difference assessment](fixtures.md) for all reader/operator probes, maintenance, drafts, error bodies, and fixture details.

## Snapshot files

- [Node capture](v1/node.json)
- [Upstream capture](v1/upstream.json)
- [Worker capture](v1/worker.json)

The published capture documentation says request values are synthetic, generated identifiers and timestamps are placeholders in wire text, and credentials/external provider values are excluded. Local structural review confirmed JSON validity and placeholder values in the `webhookToken` fields; no credential values were surfaced.

## Current staged unit fixtures

The candidate's staged fixtures cover narrower local contracts and are distinct from the route corpus:

- [Authority bounded-body fixture](../../../tests/deja/fixtures/authority-idempotency/README.md)
- [Backup core fixture](../../../tests/deja/fixtures/backup-core/README.md)
- [Probe HTTP-monitor fixture](../../../tests/deja/fixtures/probe-http-monitor/README.md)

They exercise helper and Worker-core behavior with synthetic inputs. Compare browser route profiles using the historical matrix above.

The imported Status and Better Status Page documentation carries the existing MIT [project license](../LICENSE) and [upstream notice](../THIRD_PARTY_LICENSE_BetterStatusPage). Keep both with these fixtures.
