# Tenjin MLflow Gateway

![Deploy with Cloudflare status](https://img.shields.io/badge/Deploy%20with%20Cloudflare-awaiting%20platform%20configuration-lightgrey)

This package preserves the Gateway source at Tenjin revision `fdf5afc0ed755a925680283030ae3af04acc052a` and its exact [MIT license](LICENSE). The Gateway admits its scoped SDK route shapes, checks the bearer format, and forwards the supplied authorization and content type through the private service binding. Caller-supplied identity and forwarding headers do not establish identity. The receiving service owns credential validation, scope, and authorized effects.

The exact Gateway entrypoint in `workers/gateway/` imports a single [shared observability helper](workers/observability.mjs), whose upstream Tenjin owner retains responsibility for the canonical source. The `workers/t02-caller/` entrypoint and `tests/t02-d1/local-caller.test.mjs` are preserved as a synthetic test fixture. This package carries no Core or Transfer source, deployment configuration, routes or credentials. Optional provider and webhook paths are outside this fixture.

## Local replay

From this Worker directory with Node.js 26.14.0, run the original two direct handler tests. The replay loads the [permission guard](no-network.mjs) before invoking the test file. The test uses in-memory service bindings and has no listener.

```sh
fixture=$(pwd -P)
test "$(node --version)" = v26.14.0
env -i "$(command -v node)" --permission \
  --allow-fs-read="$fixture/no-network.mjs" \
  --allow-fs-read="$fixture/workers/gateway/index.mjs" \
  --allow-fs-read="$fixture/workers/observability.mjs" \
  --allow-fs-read="$fixture/workers/t02-caller/index.mjs" \
  --allow-fs-read="$fixture/tests/t02-d1/local-caller.test.mjs" \
  --import "$fixture/no-network.mjs" "$fixture/tests/t02-d1/local-caller.test.mjs"
```

Expect two passing cases with zero ambient fetch calls. The cases check the caller's loopback and route filters, forwarding to a mock service, rejection of a short bearer value, and exclusion of the supplied identity header. Complete SDK admission, actual Core authorization and effects, runtime tracing and OBS-v1 require separate qualification.
