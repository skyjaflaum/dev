# Thrust application

Thrust is documented as a small hexagonal application: business logic depends on port traits, platform adapters implement those ports, and separate Cloudflare Worker and native server composition roots select adapters for a shared HTTP router. The pinned application architecture describes one built vertical slice: work items, activity feeds, and attachments.

## Status and ownership

The pinned app architecture records ADR-0002 and ADR-0007 as accepted. Its target design is separate from what is built today. The docs index marks some pages and choices as not written or still undecided. The selected pages do not name an individual document owner; testing guidance is written for agents and contributors.

## Imported pages

- [Documentation map](../../../thrust/README.md)
- [Application architecture](../../../thrust/architecture/app.md)
- [Application flows and HTTP surface](../../../thrust/flows/app.md)
- [Testing map and TDD loop](../../../thrust/testing/README.md)
- [AGPL-3.0 license](../../../thrust/LICENSE)
- [Import provenance and link-change notice](../../../thrust/NOTICE.md)

## Contributing and testing

- [Crates](../../../thrust/contributing/crates.md), [Cargo features](../../../thrust/contributing/features.md), [standards](../../../thrust/contributing/standards.md), and [patterns](../../../thrust/contributing/patterns.md)
- [Testing strategy](../../../thrust/testing/strategy.md), [change-based test selection](../../../thrust/testing/by-change.md), and [running suites](../../../thrust/testing/running.md)
- [Evidence and controls](../../../thrust/testing/evidence-and-controls.md), [test techniques](../../../thrust/testing/techniques/README.md), and [test glossary](../../../thrust/testing/glossary.md)
- [Contrast and colour blindness](../../../thrust/uiux/accessibility.md)
- [Historical evidence, handbook theme, and upstream references](../../../thrust/references.md)

The imported contributor and test procedures describe the pinned Thrust checkout. Read their test status, fixture paths, and commands in that checkout's context.
