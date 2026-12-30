# Thrust Spike 0004 Worker B

![Deploy with Cloudflare status](https://img.shields.io/badge/Deploy%20with%20Cloudflare-local%20fixture-lightgrey)

Worker B is a private JavaScript fixture for comparing the Edge caller's in-process calculation with service-binding fetch and RPC. Edge binds `B` to the named `Compute` entrypoint. Both binding methods use the same [shared logic](worker/shared/logic.js). The [default entrypoint](worker/b/src/index.js) returns 404. The [original Wrangler configuration](worker/b/wrangler.jsonc) disables workers.dev and preview URLs and defines no public route.

The unchanged source is pinned to Thrust `6449cbaf1950cf1025762067de335fbb2c178b39`. The [license](LICENSE) and [source attribution](NOTICE.md) accompany the fixture. This fixture does not require Cargo, in-process Wasm, an npm workspace package or npm dependencies. The Worker runtime provides `cloudflare:workers`.

## Static check

From the monorepo root, use Node.js 26.14.0.

```sh
cd workers/thrust--spike-0004-b
node --permission --allow-fs-read="$PWD/worker/b/src/index.js" \
  --check worker/b/src/index.js
node --permission --allow-fs-read="$PWD/worker/shared/logic.js" \
  --check worker/shared/logic.js
```

These commands parse the files without importing the Worker or opening a listener.

## Local service-binding comparison

Use a separate local checkout of the exact [Thrust source revision](https://github.com/aRustyDev/thrust/tree/6449cbaf1950cf1025762067de335fbb2c178b39) for the [original Edge/B harness](https://github.com/aRustyDev/thrust/blob/6449cbaf1950cf1025762067de335fbb2c178b39/tools/spike-0004/dev.sh). It requires a preinstalled Wrangler/workerd runner, Python 3.10 or newer, an isolated credential-free environment, and a sandbox that allows only loopback networking. The original Edge harness and its static fixture assets stay in that checkout. Select an unused local port and private scratch, then start only the local Edge/B harness from the upstream root.

```sh
spike_state=$(mktemp -d)
env -i PATH="$PATH" ROLE=edge PORT=8787 SPIKE_SCRATCH="$spike_state" \
  tools/spike-0004/dev.sh --ip 127.0.0.1
```

In that same isolated environment, use another terminal at the upstream root to select the existing X1 comparison. The scoped call uses Python's standard library, no Access credentials and no platform hostname.

```sh
python3 -I -B - <<'PY'
from pathlib import Path
import sys

sys.path.insert(0, str(Path('tools/spike-0004/tests').resolve()))
from checks import Ctx, check_binding
from rawhttp import Target

context = Ctx(Target.parse('http://127.0.0.1:8787'),
              expect_gate=False, cid=None, csec=None)
check_binding(context)
observed = [(result.id, result.status) for result in context.results]
print(observed)
assert observed == [('X1', 'PASS'), ('X2', 'SKIP')]
PY
```

The [X1 comparison](https://github.com/aRustyDev/thrust/blob/6449cbaf1950cf1025762067de335fbb2c178b39/tools/spike-0004/tests/checks.py#L587-L609) checks equality across in-process, binding fetch and RPC, and checks that a different input changes the result. X2 is a platform assertion and stays skipped under this recipe. Stop the local harness and remove its private scratch after the run. The full topology suite, deployment and access checks are outside this fixture package. The loopback comparison supplies functional integration evidence. The Thrust Edge OBS-v1 gate requires separate qualification.
