# Deja Probe Worker

Probe runs approved HTTP checks. Its private test endpoint returns diagnostics without writing observations. The scheduled handler persists fenced results in D1, then processes configured transitions and retention.

- [TypeScript Worker entrypoint](upstream/apps/probe/src/index.ts)
- [Probe Worker specification](docs/deja-worker-probe.md)
- [Pinned upstream source](https://github.com/aRustyDev/status/tree/1d04ccca2b7407f7c498922dc1eb4970f8998972/apps/probe)
- [MIT license](LICENSE) and [BetterStatusPage notice](THIRD_PARTY_LICENSE_BetterStatusPage)

## Local verification

Run `npm ci` from the repository root, then `npm run check:product -- deja`. Run only the Probe package with `npm run test --workspace @skyaflaum/deja-probe`.

The three original suites cover HTTP-monitor units, the private handler and scheduler, and endpoint and storage policy. The tests use in-memory SQLite, synthetic credentials and local stubs for targets, delivery and the optional CAS helper. Node denies network access for the test process. The CAS access-policy test reads inert projections of the donor configuration. SQL files are fixture schema inputs.

## Private deployment gate

Keep schedules, external egress, dispatch and retention disabled until the authorized release owner reviews the exact bindings and observes the scheduled claim and fenced result. The monitoring caller needs the approved private Probe binding. CAS requires its own reviewed caller-side evidence. Configuration, storage migration and Cloudflare deployment are managed independently of this source package.
