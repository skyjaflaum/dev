# Thrust documentation references

## Historical test evidence

The [test status ledger](https://github.com/aRustyDev/thrust/blob/6449cbaf1950cf1025762067de335fbb2c178b39/docs/src/testing/status.md) is archived at the donor revision. Its inventory begins with measurements from 19 October 2026 and includes later dated updates. Use it to trace gaps, fixture controls, and the commands associated with a measurement. For current results, record the candidate revision, test profile, fixture or oracle revision, environment, and any skipped cases. The [test strategy](testing/strategy.md) and [evidence guide](testing/evidence-and-controls.md) explain how to choose and interpret those checks.

## Handbook presentation

The donor [theme guide](https://github.com/aRustyDev/thrust/blob/6449cbaf1950cf1025762067de335fbb2c178b39/docs/src/uiux/book-theme.md) and [palette reference](https://github.com/aRustyDev/thrust/blob/6449cbaf1950cf1025762067de335fbb2c178b39/docs/src/uiux/palette.md) describe a separate mdBook configuration. Its swatches depend on a branding stylesheet exposed through a symlink and mapped to the book's theme. The handbook uses its own theme. Apply the [accessibility guidance](uiux/accessibility.md) to the colours the handbook actually renders. Give status and meaning in text as well as colour.

## Contrail design and qualification

Start with the [application architecture](architecture/app.md) for the built slice described by the donor. The Phase 4 [Contrail overview](https://github.com/aRustyDev/thrust/blob/6449cbaf1950cf1025762067de335fbb2c178b39/.agents/plans/contrail/microservice-design/README.md) expands that slice into a proposed role and dependency model.

| Role or capability | Responsibility and dependency |
| --- | --- |
| Edge and application | Edge forwards browser and API traffic. The application checks identity and workspace or project scope before authorizing reads or writes. Postgres owns product metadata, work items, and the outbox. Object storage holds attachment bytes, with access governed by application metadata. |
| Relay and activity | Both are application roles. A work-item write records its outbox event in the same transaction. The relay sends the event to the queue, and the consumer deduplicates delivery before updating derived activity. |
| Preview provisioner and migration executor | The provisioner owns preview lifecycle and leases. Trusted automation is responsible for the authorization and provenance passed to the executor. The executor stays closed by default. The plan distinguishes the existing shared-schema interface from the proposed isolated per-PR environment. |
| Public Spaces | The design places the gated public read surface on the application Worker. Publication state governs what an anonymous reader may see, including after unpublish. |
| Collaboration and external delivery | A separate collaboration Worker and room Durable Object are the accepted P1 topology. Implementation and recovery still require qualification. External delivery remains a candidate split. |

For the first browser slice, follow a scoped work-item create, verify that a list reads the committed item, then check activity separately. A failed write should leave neither the item nor its outbox record. A duplicate event should produce one logical activity entry. Keep command retry and event replay tests separate. A lost create response and a duplicate queue delivery test different boundaries. Record the target runtime and revision for every result, especially native recovery and hosted qualification. Follow deployment instructions from the [deployment owner](../../README.md).

Source references for the role map and first slice are the pinned [operation inventory](https://github.com/aRustyDev/thrust/blob/6449cbaf1950cf1025762067de335fbb2c178b39/.agents/plans/contrail/microservice-design/inventory.md), [system flows](https://github.com/aRustyDev/thrust/blob/6449cbaf1950cf1025762067de335fbb2c178b39/.agents/plans/contrail/microservice-design/system.md), and [Worker specifications](https://github.com/aRustyDev/thrust/blob/6449cbaf1950cf1025762067de335fbb2c178b39/.agents/plans/contrail/microservice-design/workers/README.md).

## Plane compatibility references

The [web source record](https://github.com/aRustyDev/thrust/blob/6449cbaf1950cf1025762067de335fbb2c178b39/web/SOURCE) identifies the Plane oracle and describes the original import. The [pin manifest](https://github.com/aRustyDev/thrust/blob/6449cbaf1950cf1025762067de335fbb2c178b39/web/PIN-MANIFEST) identifies the pinned file blobs, and the [allowed-changes ledger](https://github.com/aRustyDev/thrust/blob/6449cbaf1950cf1025762067de335fbb2c178b39/web/ALLOWED-CHANGES) records permitted departures. The [Plane copyright notice](https://github.com/aRustyDev/thrust/blob/6449cbaf1950cf1025762067de335fbb2c178b39/web/COPYRIGHT.txt) accompanies that corpus. Resolve a proposed excerpt or asset against those records and its own license header before reusing it. The source record identifies the original oracle branch and tag as unpublished and records a separate Apache-2.0 license for the service worker. Use the [contract-suite guide](testing/techniques/contract-suite.md) for compatibility test context.
