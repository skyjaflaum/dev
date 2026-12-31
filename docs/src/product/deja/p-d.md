# Deja backup launch and status

![Deja backup launch and status](../../assets/diagrams/product/deja/p-d.svg)

[Full-size SVG](../../assets/diagrams/product/deja/p-d.svg) · [Editable Mermaid](diagrams/p-d.mermaid)

The source describes an admitted launch crossing from Shared API to Backup, followed by separate audit, marker and Workflow effects. List status, digest verification and download are different operations. The diagram describes conditional source behavior, not a hosted deployment.

**Text equivalent.** Shared API authenticates the caller, requires admin, checks origin for POST and requires the service binding and literal readiness. It validates an empty idempotent intent, then forwards a bodyless POST with two derived headers. Backup independently validates ID and timestamp and attempts Workflow creation; after a rejected create it requires a successful status lookup for the same ID. A failed lookup returns 503. Backup writes the marker after creation or successful lookup and returns 202; a marker failure can yield 503 after Workflow admission. Shared API inserts or ignores the application audit after a 202; an audit exception can yield 500 after the remote effect. These writes are not atomic. The Workflow controls export. Authorized GET requests forward list queries and recognized verify or download paths. List checks markers and manifest/size, falling back to Workflow state when there is no valid manifest; complete without manifest maps to failed. Verify checks the digest separately; download has a size gate. Returned Backup refusals pass through. Backup bounds its own service exceptions to 503; unexpected Shared API service or audit errors map to 500.

The inspected fixtures use stubs or doubles for the duplicate launch. Stable IDs and an audit row, or a distinct-ID set and listing, do not establish one Workflow effect or absence of a second export. Hosted binding and physical store identity are unresolved.

## Source references

- [workers/deja--shared-api/apps/worker/src/index.ts (L156–190)](https://github.com/skyjaflaum/dev/blob/b0519f311dd75befc6628f3c5ca07ed392552ce6/workers/deja--shared-api/upstream/apps/worker/src/index.ts#L156-L190)
- [workers/deja--shared-api/apps/worker/src/index.ts (L987–1004)](https://github.com/skyjaflaum/dev/blob/b0519f311dd75befc6628f3c5ca07ed392552ce6/workers/deja--shared-api/upstream/apps/worker/src/index.ts#L987-L1004)
- [workers/deja--shared-api/apps/worker/src/index.ts (L845–849)](https://github.com/skyjaflaum/dev/blob/b0519f311dd75befc6628f3c5ca07ed392552ce6/workers/deja--shared-api/upstream/apps/worker/src/index.ts#L845-L849)
- [workers/deja--shared-api/apps/worker/src/idempotency.ts (L23–49)](https://github.com/skyjaflaum/dev/blob/b0519f311dd75befc6628f3c5ca07ed392552ce6/workers/deja--shared-api/upstream/apps/worker/src/idempotency.ts#L23-L49)
- [workers/deja--shared-api/apps/worker/src/idempotency.ts (L57–76)](https://github.com/skyjaflaum/dev/blob/b0519f311dd75befc6628f3c5ca07ed392552ce6/workers/deja--shared-api/upstream/apps/worker/src/idempotency.ts#L57-L76)
- [workers/deja--shared-api/apps/worker/src/index.ts (L1004–1015)](https://github.com/skyjaflaum/dev/blob/b0519f311dd75befc6628f3c5ca07ed392552ce6/workers/deja--shared-api/upstream/apps/worker/src/index.ts#L1004-L1015)
- [workers/deja--shared-api/apps/worker/src/index.ts (L999–1019)](https://github.com/skyjaflaum/dev/blob/b0519f311dd75befc6628f3c5ca07ed392552ce6/workers/deja--shared-api/upstream/apps/worker/src/index.ts#L999-L1019)
- [workers/deja--shared-api/apps/worker/src/index.ts (L1047–1060)](https://github.com/skyjaflaum/dev/blob/b0519f311dd75befc6628f3c5ca07ed392552ce6/workers/deja--shared-api/upstream/apps/worker/src/index.ts#L1047-L1060)
- [workers/deja--shared-api/apps/worker/src/index.ts (L183–190)](https://github.com/skyjaflaum/dev/blob/b0519f311dd75befc6628f3c5ca07ed392552ce6/workers/deja--shared-api/upstream/apps/worker/src/index.ts#L183-L190)
- [workers/deja--shared-api/apps/worker/test/api.test.ts (L19–30)](https://github.com/skyjaflaum/dev/blob/b0519f311dd75befc6628f3c5ca07ed392552ce6/workers/deja--shared-api/upstream/apps/worker/test/api.test.ts#L19-L30)
- [workers/deja--shared-api/apps/worker/test/api.test.ts (L100–118)](https://github.com/skyjaflaum/dev/blob/b0519f311dd75befc6628f3c5ca07ed392552ce6/workers/deja--shared-api/upstream/apps/worker/test/api.test.ts#L100-L118)
- [workers/deja--shared-api/apps/worker/test/api.test.ts (L367–401)](https://github.com/skyjaflaum/dev/blob/b0519f311dd75befc6628f3c5ca07ed392552ce6/workers/deja--shared-api/upstream/apps/worker/test/api.test.ts#L367-L401)
- [workers/deja--backup/apps/backup/src/core.ts (L9–16)](https://github.com/skyjaflaum/dev/blob/b0519f311dd75befc6628f3c5ca07ed392552ce6/workers/deja--backup/upstream/apps/backup/src/core.ts#L9-L16)
- [workers/deja--backup/apps/backup/src/core.ts (L61–72)](https://github.com/skyjaflaum/dev/blob/b0519f311dd75befc6628f3c5ca07ed392552ce6/workers/deja--backup/upstream/apps/backup/src/core.ts#L61-L72)
- [workers/deja--backup/apps/backup/src/index.ts (L11–15)](https://github.com/skyjaflaum/dev/blob/b0519f311dd75befc6628f3c5ca07ed392552ce6/workers/deja--backup/upstream/apps/backup/src/index.ts#L11-L15)
- [workers/deja--shared-api/apps/worker/src/index.ts (L1015–1019)](https://github.com/skyjaflaum/dev/blob/b0519f311dd75befc6628f3c5ca07ed392552ce6/workers/deja--shared-api/upstream/apps/worker/src/index.ts#L1015-L1019)
- [workers/deja--shared-api/apps/worker/src/storage/config.ts (L22–37)](https://github.com/skyjaflaum/dev/blob/b0519f311dd75befc6628f3c5ca07ed392552ce6/workers/deja--shared-api/upstream/apps/worker/src/storage/config.ts#L22-L37)
- [workers/deja--shared-api/apps/worker/src/storage/d1-auxiliary.ts (L31–34)](https://github.com/skyjaflaum/dev/blob/b0519f311dd75befc6628f3c5ca07ed392552ce6/workers/deja--shared-api/upstream/apps/worker/src/storage/d1-auxiliary.ts#L31-L34)
- [workers/deja--backup/apps/backup/src/core.ts (L1–8)](https://github.com/skyjaflaum/dev/blob/b0519f311dd75befc6628f3c5ca07ed392552ce6/workers/deja--backup/upstream/apps/backup/src/core.ts#L1-L8)
- [workers/deja--backup/apps/backup/src/index.ts (L4–8)](https://github.com/skyjaflaum/dev/blob/b0519f311dd75befc6628f3c5ca07ed392552ce6/workers/deja--backup/upstream/apps/backup/src/index.ts#L4-L8)
- [workers/deja--backup/apps/backup/src/core.ts (L19–26)](https://github.com/skyjaflaum/dev/blob/b0519f311dd75befc6628f3c5ca07ed392552ce6/workers/deja--backup/upstream/apps/backup/src/core.ts#L19-L26)
- [workers/deja--backup/apps/backup/src/core.ts (L41–59)](https://github.com/skyjaflaum/dev/blob/b0519f311dd75befc6628f3c5ca07ed392552ce6/workers/deja--backup/upstream/apps/backup/src/core.ts#L41-L59)
- [workers/deja--backup/apps/backup/src/core.ts (L74–85)](https://github.com/skyjaflaum/dev/blob/b0519f311dd75befc6628f3c5ca07ed392552ce6/workers/deja--backup/upstream/apps/backup/src/core.ts#L74-L85)
- [workers/deja--backup/apps/backup/test/backup.test.ts (L20–48)](https://github.com/skyjaflaum/dev/blob/b0519f311dd75befc6628f3c5ca07ed392552ce6/workers/deja--backup/upstream/apps/backup/test/backup.test.ts#L20-L48)
- [workers/deja--backup/apps/backup/test/backup.test.ts (L69–77)](https://github.com/skyjaflaum/dev/blob/b0519f311dd75befc6628f3c5ca07ed392552ce6/workers/deja--backup/upstream/apps/backup/test/backup.test.ts#L69-L77)
- [workers/deja--backup/apps/backup/test/backup.test.ts (L155–171)](https://github.com/skyjaflaum/dev/blob/b0519f311dd75befc6628f3c5ca07ed392552ce6/workers/deja--backup/upstream/apps/backup/test/backup.test.ts#L155-L171)
- [workers/deja--backup/apps/backup/test/workerd.test.ts (L7–46)](https://github.com/skyjaflaum/dev/blob/b0519f311dd75befc6628f3c5ca07ed392552ce6/workers/deja--backup/upstream/apps/backup/test/workerd.test.ts#L7-L46)
