# Deja failure and recovery

![Deja failure and recovery](../../assets/diagrams/worker/deja--backup/w-d3.svg)

[Full-size SVG](../../assets/diagrams/worker/deja--backup/w-d3.svg) · [Editable Mermaid](diagrams/w-d3.mermaid)

The two policies are source declarations, not observed call counts or timers. Export failure can leave no newly published manifest; a later storage failure can leave SQL behind. Both read routes return 404 for missing or invalid manifest and 409 for missing data or size mismatch. Verify rejects same-size corruption through its digest check; download applies the size predicate.

The Node fixture includes negative reads and unavailable export. Its restore creates a simulated export from populated migrations and restores into separate in-memory SQLite under a no-network preload. It does not establish a serving restore route, remote D1 export correctness or hosted recovery.

The linked fixtures describe test coverage. This view documents the pinned source and leaves hosted behavior unverified.

## Source references

- [workers/deja--backup/apps/backup/src/index.ts (L4)](https://github.com/skyjaflaum/dev/blob/b0519f311dd75befc6628f3c5ca07ed392552ce6/workers/deja--backup/upstream/apps/backup/src/index.ts#L4)
- [workers/deja--backup/apps/backup/src/core.ts (L77)](https://github.com/skyjaflaum/dev/blob/b0519f311dd75befc6628f3c5ca07ed392552ce6/workers/deja--backup/upstream/apps/backup/src/core.ts#L77)
- [workers/deja--backup/apps/backup/src/core.ts (L101)](https://github.com/skyjaflaum/dev/blob/b0519f311dd75befc6628f3c5ca07ed392552ce6/workers/deja--backup/upstream/apps/backup/src/core.ts#L101)
- [workers/deja--backup/apps/backup/test/backup.test.ts (L96)](https://github.com/skyjaflaum/dev/blob/b0519f311dd75befc6628f3c5ca07ed392552ce6/workers/deja--backup/upstream/apps/backup/test/backup.test.ts#L96)
- [workers/deja--backup/apps/backup/test/backup.test.ts (L144)](https://github.com/skyjaflaum/dev/blob/b0519f311dd75befc6628f3c5ca07ed392552ce6/workers/deja--backup/upstream/apps/backup/test/backup.test.ts#L144)
- [workers/deja--backup/apps/backup/test/backup.test.ts (L183)](https://github.com/skyjaflaum/dev/blob/b0519f311dd75befc6628f3c5ca07ed392552ce6/workers/deja--backup/upstream/apps/backup/test/backup.test.ts#L183)
