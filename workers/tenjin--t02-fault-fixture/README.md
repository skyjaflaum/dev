# Tenjin T02 Lost-Reply Fault Fixture

![Deploy with Cloudflare status](https://img.shields.io/badge/Deploy%20with%20Cloudflare-local%20fixture-lightgrey)

This synthetic JavaScript Worker exercises a lost reply after a selected Core operation commits. It is pinned to Tenjin commit `fdf5afc0ed755a925680283030ae3af04acc052a`; the donor carries the MIT License, copyright 2026 aRustyDev.

From the repository root, run the four original unit cases with:

```sh
npm run test --workspace workers/tenjin--t02-fault-fixture
```

The separate original stock SDK witness runs the synthetic Caller, Gateway, Fault and Core chain against disposable local D1. It checks fail-closed fault counters, a single SDK attempt after a lost reply, and one committed version, pin, audit and event with zero deliveries. It also checks an unaffected neighboring scope and verifies fixture credential revocation. Run it in an isolated offline guest with loopback available and the approved pinned dependencies. Its results establish local fixture behavior, with no hosted execution.

The Tenjin Core owner retains the serving hold, and the Gateway owner retains the affected caller boundary. Before refinement, prepare the affected roles and verify the exact task, candidate and configuration against OBS-v1. Resume the affected slice after independent review of the local results and cleanup and a matching gate pass. First hosted use requires separately authorized isolation and deployed logs, traces and metrics for the same release; serving Workers require an isolated Cloudflare witness before Prototype exit. Preserve disabled delivery, privacy controls and the Cygnus hold, and record outcomes and cleanup through the implementation evidence handoff.
