# MaPi Kratos IdentityOwner

![Deploy with Cloudflare status](https://img.shields.io/badge/Deploy%20with%20Cloudflare-awaiting%20platform%20configuration-lightgrey)

The private `IdentityOwner.lookup` RPC resolves a password identifier to an owned identity ID for a scope supplied by the trusted Kratos Browser caller. The default HTTP handler returns 404. The [pinned JavaScript source](https://github.com/aRustyDev/MaPi/blob/45afa4f7c7f115bb88be002035e4c7be387645aa/src/workers/kratos/identity-owner-service.mjs) is preserved under `upstream/src/workers/kratos/` with its [MIT license](LICENSE).

The caller owns verified scope selection. The MaPi database owner owns the organization, database, network and project mapping and the Hyperdrive and PostgreSQL grants. The lookup uses bounded ASCII normalization and excludes non-ASCII identifiers. The serving configuration and deployment remain in the owning project.

Run these checks from the repository root.

```sh
npm run check --workspace workers/mapi--identity-owner
npm run test --workspace workers/mapi--identity-owner
```

The workspace tests cover normalization, default HTTP denial and rejection before database access in a local platform stub. The [original native integration test](https://github.com/aRustyDev/MaPi/blob/45afa4f7c7f115bb88be002035e4c7be387645aa/src/workers/kratos/identity-owner-native.test.mjs) covers the private RPC and stock Kratos with disposable PostgreSQL. The [upstream boundary and local proof](https://github.com/aRustyDev/MaPi/blob/45afa4f7c7f115bb88be002035e4c7be387645aa/docs/src/reports/kratos-owner-binding-local.md) document the authority, lookup and version requirements.
