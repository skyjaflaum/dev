# Deja gateway tests

From the monorepo root, use Node 26.14.0, npm 11.21.3 and the checked-in package lock.

```sh
npm test --workspace workers/deja--gateway
```

The workspace test command runs `preview.test.mts` and `observability.test.mts` with Node's permission model, the local fixture resolver and test isolation disabled. Keep that resolver in place because the Worker entrypoint is imported directly by the tests. The test process needs filesystem read access to this workspace only.

The preview cases check authenticated branch dispatch, malformed and retired selectors, identity denial, missing dispatcher behavior, and stale or forged release identifiers. The observability cases check reader and admin outcomes, recovery after an upstream error, a client error, the exact bounded event shape, and absence of synthetic secrets, hostnames and authorization values from captured events. They also check that a failing console sink does not change the successful response. The `finally` block restores the original `console.log` even when an assertion fails.

Success is a passing Node test report for both named files. No network endpoint or persistent fixture is created. Confirm the test process exits and the original console sink is restored by the test. This does not establish hosted signals, deployed behavior or independent OBS-v1 review.
