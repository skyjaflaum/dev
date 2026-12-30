# Civ n Broker Worker

![Deploy with Cloudflare status](https://img.shields.io/badge/Deploy%20with%20Cloudflare-awaiting%20platform%20configuration-lightgrey)

This directory contains the three-file TypeScript source closure of Terrapod’s private key-broker Worker, pinned to `45257031c7e3a568147af6ff154d0b0cb689fdac`. The upstream Control Worker calls the Broker over a service binding. The source and MPL-2.0 license are preserved byte for byte.

The Civ n design assigns scoped C4 credential issuance and issuance audit to S4 Broker after S2 Control records phase intent and acquires permits. Control retains run-state authority. The mapping from this source to the planned authorization and scoped lease still needs independent qualification. Live provider issuance remains gated.

## Local type check

From the repository root, use Node 26.14.0 and npm 11.21.3 with the pinned packages available in the local npm cache.

```sh
npm ci --offline --ignore-scripts --no-audit --no-fund
npm run typecheck --workspace @skyaflaum/civn-broker
```

The package contains source and static check settings. The upstream configuration profile test separately confirmed that the fixture Broker remains private. The optional native Go helper and provider issuance are outside this source package. Runtime qualification requires the upstream Broker integration suites and a reviewed Control authorization and lease mapping.

- [Worker entrypoint](src/broker.ts)
- [Pinned upstream fixture documentation](https://github.com/aRustyDev/terrapod/blob/45257031c7e3a568147af6ff154d0b0cb689fdac/cloudflare-poc/README.md)
- [Pinned upstream configuration profile test](https://github.com/aRustyDev/terrapod/blob/45257031c7e3a568147af6ff154d0b0cb689fdac/cloudflare-poc/test/fixture-profile.test.mjs)
- [Civ n Broker specification](../../.agents/plans/civn/broker/worker-broker.md)
- [PoC observation requirements](https://github.com/aRustyDev/hestia/blob/3a28131b75153c5c9e9e19ab2530cf62bb84d5da/docs/src/civ-n/observability.md#obs-broker-poc)
- [Upstream source license](LICENSE)
