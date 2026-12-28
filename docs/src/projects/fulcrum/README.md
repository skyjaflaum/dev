# Fulcrum

Fulcrum is documented here through the `cflag` source project as a local-first experiment system with a Flagship-compatible fixed two-arm A/B slice. The design keeps flag evaluation in the application Worker and uses a private API and Worker services for catalog, capture, facts, and reporting responsibilities.

An operator creates and publishes a run with a flag key, enrollment window, coverage, and conversion event. Publication reserves the flag and reconciles its live definition before enrollment. The feature guide describes stable targeting, coverage-based eligibility, control/treatment assignment, and a baseline path for missing identity or invalid policy.

Reports can be requested through the API or scheduled by Cron. The design records a job before dispatch, pins its phase and cutoff, and reuses pinned input watermarks across retries. Report results distinguish interim descriptive snapshots from final inference, which includes an interval only when the documented data-quality checks pass. Prior complete reports remain readable during refresh or after a failed job.

The imported docs describe design and local behavior; this chapter makes no claim of hosted qualification or production readiness. No application path or Worker was exercised during the documentation migration.

See the [design overview](../../../fulcrum/README.md), [feature index](../../../fulcrum/features/README.md), [Flagship-managed A/B](../../../fulcrum/features/flagship-managed-ab.md), [report generation](../../../fulcrum/features/report-generation.md), [report results](../../../fulcrum/features/report-results.md), and [source README](../../../fulcrum/source-README.md). These files were staged from public commit `515bdb5a269d53a62860b32acc1b89834c903e4fa28056cbf4d92aa81e1acc53`; the import result records source and output hashes and link rewrites.
