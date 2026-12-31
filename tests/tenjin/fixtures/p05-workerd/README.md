# Original Tenjin P05 Workerd fixture

The [original fixture](original/tests/p05/workerd.mjs.fixture) exercises Gateway-to-Core service binding and D1. It checks a permitted write, denied writes and grants across experiment scope, the absence of out-of-scope writes, and denial after credential revocation. Its bytes and [MIT license](LICENSE) come from Tenjin commit `fdf5afc0ed755a925680283030ae3af04acc052a`. This runtime fixture runs separately from the P05 identity unit cases.

Run the preparation command from a matching monorepo checkout. The destination must be new and its parent must be an owned temporary directory with mode `0700`. The preparation script verifies the original test, license and staged inputs against [the manifest](input-pins.json) and restores their original paths.

```sh
python3 -I -B tests/tenjin/fixtures/p05-workerd/prepare-p05-workerd.py /absolute/private/scratch/project
```

Inside the reviewed disconnected Linux ARM64 environment, set `MINIFLARE_MODULE` to the absolute path of the local loopback-only adapter for Miniflare `5.20261129.0-beta` and Workerd `1.20261129.1`. With the pinned Node `26.14.0` runtime and libatomic installed, enter the materialized directory and run `node tests/p05/workerd.mjs`. Keep its D1 state disposable. The fixture adds no test to ordinary product discovery. Local fixture evidence leaves the hosted Core and Gateway observation requirements open.
