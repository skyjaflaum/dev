# MaPi Kratos Stage A fixed-input fixture

- Start at the [fixed-input Worker](upstream/src/workers/kratos/race-stage-input.mjs). Preserve the fixed scope and active identity and session checks around reads. Keep the raw handle in instance memory and preserve expiry behavior when an older timer fires after a new pin.
- Keep the example descriptor inert. Use the workspace check for syntax and the [Workerd witness](upstream/src/workers/kratos/race-stage-input.test.mjs) for binding and session behavior. Follow the [Workerd procedure](README.md) with its offline toolkit, synthetic bindings, disposable SQLite, and loopback-only networking.
