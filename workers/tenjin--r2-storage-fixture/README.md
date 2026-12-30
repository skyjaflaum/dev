# Tenjin P07 R2 storage adapter fixture

![Deploy with Cloudflare status](https://img.shields.io/badge/Deploy%20with%20Cloudflare-local%20fixture-lightgrey)

This JavaScript fixture exercises the Tenjin Artifact Transfer storage adapter against an in-memory R2 endpoint. The adapter, test, fixture configuration and npm lock are copied from `aRustyDev/tenjin` at `fdf5afc0ed755a925680283030ae3af04acc052a`. Their relative paths are preserved under `upstream/`. The nested lock belongs to the fixture.

- [Adapter source](upstream/workers/artifacts/r2-storage.mjs)
- [Synthetic multipart test](upstream/tests/p07-r2/local.mjs)
- [Original fixture documentation](https://github.com/aRustyDev/tenjin/blob/fdf5afc0ed755a925680283030ae3af04acc052a/docs/fixtures/p07-r2/README.md)
- [Artifact Transfer observation requirements](https://github.com/aRustyDev/tenjin/blob/fdf5afc0ed755a925680283030ae3af04acc052a/.agents/plans/tenjin/observability.md#obs-transfer-poc)
- [Original MIT license](LICENSE)

## Local test

Product CI validates the fixture directory and its documentation. Run the multipart test explicitly with Node 26.14.0, Wrangler 4.170.0 and its bundled Miniflare 5.20261129.0-beta.

Copy `upstream/` into disposable scratch and run from that copy. Give the process a clean environment with `PATH` and scratch-owned `HOME`, `TMPDIR`, `XDG_CONFIG_HOME` and `NPM_CONFIG_CACHE`. Seed the scratch npm cache with the cached package tarballs matching the `integrity` values in `package-lock.json`. Stop if an exact tarball is unavailable. Enforce loopback-only networking at the process boundary and set `WRANGLER_SEND_METRICS=false` and `NO_UPDATE_NOTIFIER=1` for every command.

Set `MINIFLARE_MODULE` to a local wrapper module in scratch. Import Wrangler’s bundled Miniflare from its absolute module path and export the following class so metadata lookup and telemetry stay disabled.

```js
import { Miniflare as Runtime } from '/absolute/path/to/miniflare/dist/src/index.js';

export class Miniflare extends Runtime {
  constructor(options) {
    super({ ...options, host: '127.0.0.1', port: 0, cf: false, telemetry: { enabled: false } });
  }
}
```

With `SCRATCH` and `MINIFLARE_MODULE` set to absolute paths, run these commands from the copied `upstream/` directory.

```sh
npm ci --workspaces=false --offline --ignore-scripts --no-audit --no-fund
wrangler deploy --dry-run --config tests/p07-r2/wrangler.jsonc --outdir "$SCRATCH/bundle"
MINIFLARE_MODULE="$MINIFLARE_MODULE" P07_R2_BUNDLE="$SCRATCH/bundle/r2-storage.js" \
  node tests/p07-r2/local.mjs
```

Expect `PASS local R2 S3 create, presign, upload, complete, inspect and download`. The test also verifies abort, expiration and rejection cases. Remove scratch after the run.

The fixture uses synthetic credentials and keeps all traffic on loopback. Its configuration serves local testing only. Artifact Transfer’s joined reservation, R2 verification and publication pointer are outside this fixture.
