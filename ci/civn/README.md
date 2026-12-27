# Civ n workspace conformance fixture

Run `node --test ci/civn/workspace-cases.test.mjs`. The fixture installs an in-memory HTTP mock and exercises workspace lookup by name and ID, pagination, malformed requests, missing workspaces, and the lock lifecycle. It checks that a duplicate result across pagination pages is recognized. The [fixture workflow](../../.github/workflows/civn-workspace-conformance.yml) runs the same command on changes to this slice.

The test and case module are verbatim copies of [Terrapod's workspace cases](https://github.com/aRustyDev/terrapod/tree/45257031c7e3a568147af6ff154d0b0cb689fdac/scripts/conformance) at the source pin. This pilot uses the workspace portion of the [upstream conformance job](https://github.com/aRustyDev/terrapod/blob/45257031c7e3a568147af6ff154d0b0cb689fdac/.github/workflows/conformance.yml). [MPL-2.0 license](LICENSE)

The repository's product migration check runs TypeScript checks for the Civ n Control and Broker workspaces.
