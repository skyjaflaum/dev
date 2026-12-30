# Deja Backup Worker

![Deploy with Cloudflare status](https://img.shields.io/badge/Deploy%20with%20Cloudflare-awaiting%20platform%20configuration-lightgrey)

The private Backup Worker manages D1 export jobs. `D1BackupWorkflow` starts the export, stores the SQL and manifest in R2, and verifies the stored bytes before completion.

- [Worker and Workflow entrypoints](upstream/apps/backup/src/index.ts)
- [Worker specification and rollout gates](docs/deja-worker-backup.md)
- [MIT license](LICENSE) and [BetterStatusPage notice](THIRD_PARTY_LICENSE_BetterStatusPage)

## Local checks

Install the root lock with `npm ci --ignore-scripts`, then run `npm run check:product -- deja`. This type-checks both entrypoints and executes nine original cases. The restore case populates synthetic application data in SQLite, exports and verifies it through the Backup core, then checks the restored rows in a second in-memory database. The test process uses an empty environment and denies network access.

The original Workerd suite runs as a separate opt-in check. It bundles the Backup core, uses a simulated R2 binding and intercepts the export requests. Run it in a local loopback-only environment.

```sh
npm --prefix workers/deja--backup/tools/workerd ci --ignore-scripts
npm --prefix workers/deja--backup/tools/workerd test
```

## Private deployment gate

Keep Backup disabled until the release owner reviews the private caller binding, Workflow and bucket bindings, export permissions, and evidence for the exact launch-to-restore operation. Hosted qualification requires separate approval, effective grant readback, and OBS-v1 evidence. The SQL migrations here support the synthetic test and stay under their upstream owners.
