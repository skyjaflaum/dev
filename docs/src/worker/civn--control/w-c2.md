# Civ n migration schema

![Civ n migration schema](../../assets/diagrams/worker/civn--control/w-c2.svg)

[Full-size SVG](../../assets/diagrams/worker/civn--control/w-c2.svg) · [Editable Mermaid](diagrams/w-c2.mermaid)

The upgrade fixture sorts full filenames lexically, applies an initial 0004 cut and then later migrations. A separate fixture explicitly selects through 0015 and then applies 0016. Both files at each prefix must be retained: 0034 configure and VCS connections; 0035 configure handoff and VCS runs; 0036 configure start and drift. These are distinct tracks, not a serving order claim.

The checked-in declarations include the version-to-workspace and transfer-to-version references, unique staging key, configuration_transfer_cleanup partial index on expires_at for rows where cleaned_at IS NULL, nullable selected transfer ID without a declared FK, and distinct nullable archive_transfer_id and archive_configuration_id FK columns on configure runs, with no reverse uniqueness implied. The in-memory fixture asserts retained rows and schema integrity with foreign keys enabled. The serving runner, its configuration and applied-version record remain open.

The linked fixtures describe test coverage. This view documents the pinned source and leaves hosted behavior unverified.

## Source references

- [workers/civn--control/test/migration-upgrade.test.mjs (L30)](https://github.com/skyjaflaum/dev/blob/b0519f311dd75befc6628f3c5ca07ed392552ce6/workers/civn--control/test/migration-upgrade.test.mjs#L30)
- [workers/civn--control/migrations/0007_configuration_versions.sql (L1)](https://github.com/skyjaflaum/dev/blob/b0519f311dd75befc6628f3c5ca07ed392552ce6/workers/civn--control/migrations/0007_configuration_versions.sql#L1)
- [workers/civn--control/migrations/0021_configuration_transfers.sql (L1)](https://github.com/skyjaflaum/dev/blob/b0519f311dd75befc6628f3c5ca07ed392552ce6/workers/civn--control/migrations/0021_configuration_transfers.sql#L1)
