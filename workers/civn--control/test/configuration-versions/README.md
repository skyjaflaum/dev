# CIV n configuration-version test

With Node 26.14.0 and npm 11.21.3 preinstalled, run from the monorepo root with the populated npm lockfile cache:

```sh
npm ci --offline --ignore-scripts --no-audit --no-fund --workspace workers/civn--control
export CIVN_ESBUILD="$PWD/node_modules/@esbuild/darwin-arm64/bin/esbuild"
workers/civn--control/test/configuration-versions/run-configuration-versions.sh
```

Use the matching locked native package path on another platform, such as `@esbuild/linux-x64/bin/esbuild` or `@esbuild/linux-arm64/bin/esbuild`. `CIVN_ESBUILD` must name the installed platform binary for esbuild 0.27.7.

The wrapper compiles only `src/configuration-versions.ts` into a private temporary directory. It then starts Node with an empty environment and permissions limited to this selector, fixture, compiled bundle, and six named migration files. The test process runs from the physical `workers/civn--control` directory, accepts no name filter, and requires exactly four passes with no failure, skip, todo, or extra case. A successful run prints `Ambient fetch calls: 0`. The wrapper removes the temporary bundle directory on success, failure, and handled signal. Fixture state uses in-memory SQLite and a synthetic in-memory artifact bucket; it creates no persistent data or hosted resources.

The existing [configuration-r2.test.mjs](../configuration-r2.test.mjs) Miniflare case already covers a successful signed configuration upload. This focused suite adds grant read-scope and one-use checks, revocation during upload, workspace deletion during upload, and concurrent uploads with only one commit.

The fixture’s test body is adapted from Hestia’s [configuration-versions.test.mjs](https://github.com/aRustyDev/terrapod/blob/45257031c7e3a568147af6ff154d0b0cb689fdac/cloudflare-poc/test/configuration-versions.test.mjs) at revision `45257031c7e3a568147af6ff154d0b0cb689fdac`. The Worker’s [local MPL-2.0 license](../../LICENSE) applies.
