# Deja Fallback Worker

The Fallback Worker proxies the live Gateway and can serve a protected R2 snapshot when an eligible status request fails or times out. It validates Access before reading the saved copy and bypasses the shared snapshot for requests carrying a preview selector.

- [Worker entrypoint](upstream/apps/fallback/index.ts) and [original assertion fixture](upstream/apps/fallback/test/fallback.test.mts)
- [Fallback design and rollout gates](docs/deja-worker-fallback.md)
- [MIT license](LICENSE) and [BetterStatusPage notice](THIRD_PARTY_LICENSE_BetterStatusPage)

Run `npm ci --ignore-scripts` from the root and then `npm run check:product -- deja`. The direct fixture generates ephemeral Access keys and mocks Gateway, assets and the bucket. It checks denial, preview bypass, protected snapshots, timeout and live recovery with Node's network permission disabled. The snapshot producer and frontend integration fixtures retain their own scope.

The Deja Fallback owner must verify the private Gateway, R2, asset and Access bindings on the exact candidate before serving traffic. Keep the optional Worker disabled while its operating and observation gates are open.

[![Deploy with Cloudflare](https://img.shields.io/badge/Deploy%20with-Cloudflare-F38020?logo=cloudflare&logoColor=white)](https://developers.cloudflare.com/workers/)
