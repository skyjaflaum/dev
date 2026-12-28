# MaPi Keto control test

Run the workspace test from the monorepo root with Node 26.14.0, npm 11.21.3 and the checked-in package lock.

```sh
npm test --workspace workers/mapi--keto-control
```

Node's permission option limits reads to this Worker package. The script calls the handler directly with synthetic route, registry and binding objects. It does not start a Worker, contact a service or create credentials.

The assertions check that a wrong operator token returns 404 without invoking the downstream control, an invalid action returns 400, and a valid user audit forwards the pinned generation and control token and returns the synthetic result. Grant audit stays unavailable until the admin owner flag is set, rejects a malformed grant identifier without a downstream call, then returns the synthetic granted and revoked counts. Moving the route state makes both audit operations return 404 without another downstream call. The script exits zero and prints `Private phase 1 control authorization and route checks passed.` on success. The [test script](test-phase1-control.mjs) uses in-memory fixtures. Hosted authorization and recovery need separate evidence.
