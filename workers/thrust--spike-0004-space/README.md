# Thrust Spike 0004 Space fixture

![Deploy with Cloudflare status](https://img.shields.io/badge/Deploy%20with%20Cloudflare-local%20fixture-lightgrey)

Space is the JSON Worker used as the separate destination in the Spike 0004 topology experiment. It reports the request pathname, hostname, and presence of two Access indicators. The internal and gated fixture prefixes return HTTP 404. The original source is dependency-free.

## Local validation

Run the workspace check and test scripts with Node 26.14.0. The tests call the exact entrypoint with synthetic Requests under Node permission checks. They cover response shape, denied fixture prefixes, and application-level output redaction. The original hostname and Access integration cases belong to the topology experiment. The product W-EDGE runtime and platform release remain separately owned.

- [Worker entrypoint](src/index.js)
- [Direct fixture tests](tests/space.test.mjs)
- [Source provenance](NOTICE.md)
- [AGPL-3.0-only license](LICENSE)
- [Pinned topology harness documentation](https://github.com/aRustyDev/thrust/blob/6449cbaf1950cf1025762067de335fbb2c178b39/tools/spike-0004/README.md)

## CI build artifact

Run the workspace build from the monorepo root to stage the exact Worker bytes in dist/worker.mjs.

    npm run build --workspace ./workers/thrust--spike-0004-space

The affected Worker CI job verifies this output as a private fixture build. The fixture keeps its existing version and remains outside the publication catalog. The product Edge Worker and its release have their own gates.
