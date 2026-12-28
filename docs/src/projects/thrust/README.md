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

The documentation index says to build with mdBook. This first capsule includes the app architecture, flow, and testing entry pages; linked source pages remain pinned to the original repository until separately imported.
