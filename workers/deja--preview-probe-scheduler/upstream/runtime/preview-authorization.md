# Preview Authorization

This private Worker exposes the original per-release boolean authorization check. It refreshes the matching private subscriber lease through the existing Fence and leaves lease and inventory operations with that boundary. The fixture uses two in-memory SQLite databases and in-process bindings.

Run the original two cases from the Scheduler workspace with Node 26.14.0:

```sh
cd workers/deja--preview-probe-scheduler
node --permission --allow-fs-read=. --test-isolation=none --test --test-reporter=tap upstream/runtime/preview-authorization.test.mjs
```

[Original Status source](https://github.com/aRustyDev/status/blob/1d04ccca2b7407f7c498922dc1eb4970f8998972/.github/actions/branch-previews/runtime/preview-authorization.mjs) · [MIT license](../../LICENSE)

Serving remains disabled. Before hosted use, verify the release-scoped private Fence and isolated subscriber database, and qualify exact Preview observations.
