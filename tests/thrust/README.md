# Thrust Space artifact integration

The [Worker CI catalog](../../ci/catalog.json) selects this suite when the Space Worker, test, or harness changes. The harness reads the verified build artifact and starts workerd on an ephemeral loopback port using the locked Miniflare version. The HTTP checks exercise the public response and the gated-path denial with synthetic headers. The fixture config disables Cloudflare request metadata fetching and denies outbound Worker traffic. The harness disposes of the local runtime when the suite ends.

From the repository root with the locked dependencies installed, build the artifact and run the same suite entry point used by CI.

    temp=$(mktemp -d)
    export GITHUB_SHA=$(git rev-parse HEAD)
    CI_PUBLISH='[]' node ci/worker-artifact.mjs build thrust--spike-0004-space "$temp/worker-thrust--spike-0004-space"
    node ci/run-suite.mjs integration thrust-space-http "$temp"
    rm -r "$temp"

This fixture verifies local Worker HTTP behavior. Hosted Access routing and the product Edge Worker have separate acceptance evidence.
