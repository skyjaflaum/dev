# Tenjin T02 original Caller lifecycle

This opt-in fixture preserves the original Tenjin stock SDK lost-create case through Caller, Gateway, Fault and Core. It checks the failed reply, one SDK attempt, one durable version, file pin, audit and event rows, an unaffected neighbor, revoked reads and writes, and zero deliveries. The source files and MIT notice come from Tenjin `fdf5afc0ed755a925680283030ae3af04acc052a`. [Original fixture](https://github.com/aRustyDev/tenjin/blob/fdf5afc0ed755a925680283030ae3af04acc052a/tests/t02-d1/caller-lifecycle.mjs)

Use a private fixture root. Restore the archived files from the parent directory's `original/` tree, removing each `.fixture` suffix. Copy the exact staged Gateway and Core modules and migration SQL into their original paths, along with the staged Caller and Fault entrypoints. Verify their bytes against the donor pin. Install the archived SDK lock and pinned toolchain offline.

Run `node tests/t02-d1/caller-lifecycle.mjs` with `MINIFLARE_MODULE` and `PYTHON` set to the pinned local tools, disposable Workerd D1, and loopback as the only available network. Keep R2 and webhook delivery disabled. Preserve the separate OBS-v1 evidence and the open opaque-reference correlation check.
