# Melange Admission

This workspace contains the owner-selected TypeScript source for the SpiceDB gateway. The Worker entrypoint is `src/index.ts`. The gateway uses a Durable Object-managed container or a configured nonproduction HTTP upstream. Melange Admission remains disabled at PoC. Graph, Evaluation, Control and Machine Intake have separate qualification gates.

## Source and license

The released source is pinned by the owner-approved immutable manifest SHA-256 `22ee3ede336731627bcc3f7cc02833afb75632e4879f3fe8d0861d17c80b7e4a`. Apache-2.0 applies to the released first-party material included here. Third-party packages and images retain their own terms and notices. Dependencies are resolved through the root npm lock and are installed separately.

SpiceDB (AuthZed) and PostgreSQL are independent upstreams. Historical native qualification used SpiceDB v1.57.1 and PostgreSQL 17.11. Container image selection, image licenses and notices, private bindings, secret configuration and Cloudflare container-pool behavior are prerequisites for runtime qualification.

## Checks

Install with the root package manager, then run `npm run typecheck --workspace workers/melange--admission` and `npm run test --workspace workers/melange--admission`. The ordinary command selects the unit project and is expected to run 57 cases. The private historical replay passed 57 original cases, including the rewrite case that reads the retained operational Wrangler configuration. In this candidate, that case uses the inert JSONC fixture in `test/fixtures/` and keeps both assertions. The immutable source snapshot preserves the original test. The private v2 projection passed all 57 unit cases with the synthetic fixture and both TypeScript checks through the Product checker. Integration, differential, shell, hosted, and OBS-v1 qualification remain open. Verify this documentation update on the exact v3 tree.

The original integration and differential selectors are `npm run test:integration --workspace workers/melange--admission` and `npm run test:differential --workspace workers/melange--admission`. They require approved disposable local backends and synthetic credentials. Preserve the suite's destructive-test guard and confirm the exact endpoints and teardown before execution. The original shell suite requires the separately retained operational scripts and an independent isolation review.

Deployment configuration is pending an inert, reviewed binding and image projection. Hosted use additionally requires exact OBS-v1 evidence for the approved release and environment.
