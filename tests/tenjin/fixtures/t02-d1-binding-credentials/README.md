# Tenjin T02 D1 binding and credential fixtures

The original test and support files come from Tenjin `fdf5afc0ed755a925680283030ae3af04acc052a`. Five binding cases exercise target and receipt validation, refusal before proxy setup, real local Gateway and Core through D1, injected proxy configuration, and unresolved fixture cleanup. The credential fixture exercises failed and lost-response transactions, scoping, expiration, and revocation in disposable D1.

Assemble the fixture's `original/` paths in private scratch, removing the `.fixture` suffixes. Use the staged Tenjin Gateway entrypoint, the identical Gateway and Core observation helper, the matching Core entrypoint, tracking, registry and artifact modules, the artifact grant helper, and the six schema, tracking, artifacts, registry, transaction and lineage SQL files. Copy those to the original `workers/` paths and compare them with the donor.

Run in a disposable Linux ARM64 environment with no network interface beside loopback. Use Node 26.14.0, Miniflare 5.20261208.1 and Workerd 1.20261208.1. Set `MINIFLARE_MODULE` to the installed Miniflare entrypoint and run from the assembled root.

```sh
node --test tests/t02-d1/binding.test.mjs
node tests/t02-d1/credentials.mjs
```

Use fixture identities only. The original remote adapter cases use injected responses and session doubles. Preserve the MIT notice and retain the ordinary product as a separate check.
