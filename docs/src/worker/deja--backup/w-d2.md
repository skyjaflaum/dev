# Deja export data flow

![Deja export data flow](../../assets/diagrams/worker/deja--backup/w-d2.svg)

[Full-size SVG](../../assets/diagrams/worker/deja--backup/w-d2.svg) · [Editable Mermaid](diagrams/w-d2.mermaid)

The Workflow starts and finishes export. Finish validates the poll result and HTTPS URL, refuses redirects through manual redirect policy, and needs a successful body before the SQL put. A nonempty put result, separate same-bucket readback and matching sizes precede digest computation and manifest write. Failed readback skips that attempt's manifest, but the source does not establish rollback of the SQL object or comparison with a separately supplied export digest. Listing checks size; verify fetches and compares digest.

Node fixtures intercept export and download, including redirect refusal. Workerd uses intercepted download and local R2; failed post-write readback and hosted effects remain open.

The linked fixtures describe test coverage. This view documents the pinned source and leaves hosted behavior unverified.

## Source references

- [workers/deja--backup/apps/backup/src/core.ts (L88)](https://github.com/skyjaflaum/dev/blob/b0519f311dd75befc6628f3c5ca07ed392552ce6/workers/deja--backup/upstream/apps/backup/src/core.ts#L88)
- [workers/deja--backup/apps/backup/src/core.ts (L101)](https://github.com/skyjaflaum/dev/blob/b0519f311dd75befc6628f3c5ca07ed392552ce6/workers/deja--backup/upstream/apps/backup/src/core.ts#L101)
- [workers/deja--backup/apps/backup/src/core.ts (L122)](https://github.com/skyjaflaum/dev/blob/b0519f311dd75befc6628f3c5ca07ed392552ce6/workers/deja--backup/upstream/apps/backup/src/core.ts#L122)
- [workers/deja--backup/apps/backup/src/core.ts (L49)](https://github.com/skyjaflaum/dev/blob/b0519f311dd75befc6628f3c5ca07ed392552ce6/workers/deja--backup/upstream/apps/backup/src/core.ts#L49)
- [workers/deja--backup/apps/backup/src/core.ts (L77)](https://github.com/skyjaflaum/dev/blob/b0519f311dd75befc6628f3c5ca07ed392552ce6/workers/deja--backup/upstream/apps/backup/src/core.ts#L77)
- [workers/deja--backup/apps/backup/test/backup.test.ts (L96)](https://github.com/skyjaflaum/dev/blob/b0519f311dd75befc6628f3c5ca07ed392552ce6/workers/deja--backup/upstream/apps/backup/test/backup.test.ts#L96)
- [workers/deja--backup/apps/backup/test/backup.test.ts (L173)](https://github.com/skyjaflaum/dev/blob/b0519f311dd75befc6628f3c5ca07ed392552ce6/workers/deja--backup/upstream/apps/backup/test/backup.test.ts#L173)
