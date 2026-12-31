# Tenjin P07 R2 safety fixtures

These original cases come from Tenjin `fdf5afc0ed755a925680283030ae3af04acc052a`. The preflight suite tests private bucket and scoped credential checks, lifecycle and notification guards, and complete object and multipart inventories. It injects synthetic Cloudflare and S3 responses. The Python suite verifies that the local peer receives exactly 1 MiB of a declared 8 MiB second part before the simulated disconnect.

Use a disposable copy of the staged R2 storage fixture's `upstream/` directory with its npm lock. Copy `original/tests/p07-r2/preflight.mjs.fixture` and `preflight.test.mjs.fixture` from the parent fixture into its `tests/p07-r2/` directory, removing both `.fixture` suffixes. Install the locked dependencies offline and disable network access before running `node --test tests/p07-r2/preflight.test.mjs`.

For the Python case, install the parent fixture's `original/scripts/p01/requirements.lock` with Python 3.12 and a verified offline wheel cache. Copy both archived Python modules into one temporary directory and remove their `.fixture` suffixes. Run `python -B test_sdk_interruption.py` with only loopback available. Both commands are opt-in and need only synthetic inputs.
