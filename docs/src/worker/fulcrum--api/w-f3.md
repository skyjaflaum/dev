# Fulcrum storage scopes

![Fulcrum storage scopes](../../assets/diagrams/worker/fulcrum--api/w-f3.svg)

[Full-size SVG](../../assets/diagrams/worker/fulcrum--api/w-f3.svg) · [Editable Mermaid](diagrams/w-f3.mermaid)

Catalog stores jobs, snapshots, latest pointers and migration state; Facts separately stores run contract, ledger and receipt gate. Snapshot identity is a required unique serialized composite of run, revision, engine, phase, cutoff and watermark. The latest-to-snapshot relationship is an explicit SQL join; run and job associations are application lookups or serialized logical references, not inferred foreign keys. No cross-object SQLite join is implied.

Batch backfill saves cursor and finish writes transactionally; lazy job-read backfill and completion each use separate transactions. Empty-store migration has a separate fast path. Synthetic legacy and abort-trigger assertions exercise interrupted batches and completion rollback, not serving migration state.

The linked fixtures describe test coverage. This view documents the pinned source and leaves hosted behavior unverified.

## Source references

- [workers/fulcrum--api/workers/api/index.ts (L46)](https://github.com/skyjaflaum/dev/blob/b0519f311dd75befc6628f3c5ca07ed392552ce6/workers/fulcrum--api/upstream/workers/api/index.ts#L46)
- [workers/fulcrum--api/workers/api/facts.ts (L64)](https://github.com/skyjaflaum/dev/blob/b0519f311dd75befc6628f3c5ca07ed392552ce6/workers/fulcrum--api/upstream/workers/api/facts.ts#L64)
- [workers/fulcrum--api/workers/api/jobs.ts (L42)](https://github.com/skyjaflaum/dev/blob/b0519f311dd75befc6628f3c5ca07ed392552ce6/workers/fulcrum--api/upstream/workers/api/jobs.ts#L42)
- [workers/fulcrum--api/workers/api/jobs.ts (L57)](https://github.com/skyjaflaum/dev/blob/b0519f311dd75befc6628f3c5ca07ed392552ce6/workers/fulcrum--api/upstream/workers/api/jobs.ts#L57)
- [workers/fulcrum--api/workers/api/jobs.ts (L78)](https://github.com/skyjaflaum/dev/blob/b0519f311dd75befc6628f3c5ca07ed392552ce6/workers/fulcrum--api/upstream/workers/api/jobs.ts#L78)
- [workers/fulcrum--api/workers/api/jobs.ts (L96)](https://github.com/skyjaflaum/dev/blob/b0519f311dd75befc6628f3c5ca07ed392552ce6/workers/fulcrum--api/upstream/workers/api/jobs.ts#L96)
