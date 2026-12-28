# Civ n Broker configuration profile

The exact TerraPod fixture-profile test from commit `45257031c7e3a568147af6ff154d0b0cb689fdac` evaluates the original Control, Broker and Compute configuration objects. The profile requires an explicitly named fixture, keeps Broker and Compute private, and checks the expected Control exposure in the returned fixture metadata. The files under `profile/` retain their original bytes and MPL-2.0 license. [Donor test](https://github.com/aRustyDev/terrapod/blob/45257031c7e3a568147af6ff154d0b0cb689fdac/cloudflare-poc/test/fixture-profile.test.mjs) · [License](LICENSE)

Run `npm ci` from the repository root, then `npm test --workspace @skyaflaum/civn-broker-config-profile` with Node 26.14.0. The test-only resolver maps the three original `cf/config` imports to the same public `@cloudflare/config` export used by the donor. The root lock pins `@cloudflare/config` to 1.0.0-rc.5 and its Zod dependency to 4.6.6. References to Worker sources and container recipes are metadata during this test.

This test covers fixture configuration. Real Broker S4 authorization, scoped lease, and hosted observation remain pending.
