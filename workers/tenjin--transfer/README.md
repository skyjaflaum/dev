# Tenjin Transfer Worker

Transfer is a private JavaScript Worker that accepts an operation scoped by a Core-issued grant and forwards it to the selected storage binding. Core owns authorization and publication pointers. Storage owns provider operations and the R2 adapter. The same upstream shared grant and observation modules keep their respective owners.

## Local checks

Use Node 26.14.0. From the monorepo root:

```sh
npm ci --offline --ignore-scripts --no-audit --no-fund
npm run check:product -- tenjin
```

The unchanged profile tests use synthetic grants and in-memory storage bindings. They verify profile selection, refusal when the operation changes, and validation of credential-free fixture references. The test entrypoint denies network access, filesystem writes and subprocesses. The joined Workerd fixture remains with its Core, Gateway and storage owners.

## Deployment

![Deploy with Cloudflare status](https://img.shields.io/badge/Deploy%20with%20Cloudflare-awaiting%20platform%20configuration-lightgrey)

Deployment is owned by `aRustyDev/platform`. A serving configuration requires approved private bindings and the exact Transfer observation of multipart reservation, R2 verification and publication pointer.

- [Transfer entrypoint](workers/artifacts/transfer.mjs)
- [Profile test](tests/t04/profile.test.mjs)
- [Pinned R2 fixture and ownership](https://github.com/aRustyDev/tenjin/blob/fdf5afc0ed755a925680283030ae3af04acc052a/docs/fixtures/p07-r2/README.md)
- [MIT notice](LICENSE)
