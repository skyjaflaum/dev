# Deja CAS helper

![Deploy with Cloudflare status](https://img.shields.io/badge/Deploy%20with%20Cloudflare-awaiting%20platform%20configuration-lightgrey)

The private TypeScript CAS helper runs an approved, versioned HTTP check on behalf of Deja Probe. It reads the saved check from D1 and handles the CAS ticket exchange using the provider and target approved by the endpoint registry.

- [Worker entrypoint](upstream/apps/probe/src/cas-worker.ts)
- [Worker specification](docs/deja-worker-cas.md)
- [Privacy controls and caller evidence](docs/deja-cas-observability-local.md)
- [Pinned upstream source](https://github.com/aRustyDev/status/tree/1d04ccca2b7407f7c498922dc1eb4970f8998972)
- [MIT license](LICENSE) and [BetterStatusPage notice](THIRD_PARTY_LICENSE_BetterStatusPage)

## Local checks

From the repository root, install the locked workspace dependencies and run the product check.

```sh
npm ci
npm run check:product -- deja
```

To run only the helper's integration cases, use `npm run test --workspace @skyaflaum/deja-cas`. The tests use in-memory SQLite and mocked CAS provider, target and Probe bindings. They exercise manual and scheduled checks, the disabled default, caller-side outcome counts and redaction. The local test process has no network permission.

The test configuration files project the original privacy settings into synthetic fixtures. The type checker follows the real helper and its storage and request-policy imports. The additional Probe caller files support the integration fixture.

## Private deployment gate

Keep CAS disabled by default. The helper requires a reviewed private caller binding, D1 check storage, approved provider and target endpoints, and separate OBS-v1 evidence for the Probe caller. Keep the helper's own logs, traces and invocation capture disabled. Enable only the approved caller-side substitutes after review.
