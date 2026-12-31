# Four separate effect ownership partitions

![Four separate effect ownership partitions](../assets/diagrams/platform/x-own.svg)

[Full-size SVG](../assets/diagrams/platform/x-own.svg) · [Editable Mermaid](diagrams/x-own.mermaid)

Source-level responsibilities for four disconnected operations; the diagram establishes no shared store, cross-product request, human grantor or access right.

**Deja backup.** Shared API embeds Authority and checks POST origin, idempotency, admin and readiness before calling Backup. Separate Authority and Machine Intake cutovers remain disabled. Backup attempts Workflow creation on each valid launch and checks status on a thrown creation; it writes a timestamped bucket marker before returning 202. Shared API then attempts the audit D1 write. Either write can obscure earlier progress. Workflow starts and polls the export source and retries bookmark-based storage; it writes SQL and a manifest to the bucket. Backup reads the bucket for listing, download or verification. Listing uses manifest and size; digest verification is separate. Audit D1 and export source have distinct roles; their physical identity is unverified. Fixture bindings and intercepted traffic do not independently establish effect or export-request counts.

**Fulcrum report.** Admin submits to the Catalog owner, which persists job state, and dispatches the Runner; fixture faults can suppress dispatch. Runner claims from Catalog, requests a missing watermark and bounded aggregation from the Facts owner, and reports completion or failure to Catalog. Facts owns the final receipt gate after end, attribution and delivery grace. Catalog owns job watermark, guarded settlement and snapshots with conditional latest advancement. Without a lease token, Runner stops. When a watermark is missing, Catalog must accept the new watermark before aggregation. Timeout begins after claim and cannot cancel late work; failure reporting can fail. Runner configuration remains unresolved. Source fixture actions do not prove hosted scheduling or independent custody.

**Civ n configuration.** Control invokes Broker for wrap and unwrap, records authorized transfer metadata in Control DB, stages bytes and conditionally commits an archive object before final DB settlement. The transfer route is skipped without its URL; broker failure precedes insert. A failed conditional authorization after wrap returns 409, while later signer failure may leave a row. The local staging PUT requires its flag. Signed staging is separate. Control checks staged size and ETag before conditional archive storage, then rechecks authorization and expiry in SQL. Matching retries, attempted cleanup and separate staging reaping are distinct. Encrypted reads require metadata and unwrap. Fixture substitutions do not establish deployed schema history or post-wrap race coverage.

**Tenjin managed artifacts.** Core creates authorized metadata in Core DB and issues operation-bound grants to Transfer. Transfer validates the signed operation before selecting storage; unknown profile gives 400, digest mismatch 403 and missing selected binding 503 for well-shaped requests. Only omission selects the default. Profile routing uses catalog classification and migrated columns. Core independently inspects completion and fences availability in Core DB; separate registration writes model versions. Managed pins are distinct from external references. The readiness guard applies to ordinary managed routes. Test doubles do not prove deployed bindings or migrations.

Each arrow denotes a source-level request, read or write within its named partition, including the return and settlement actions described above; it does not assert hosted identity or independent effect evidence. Preserve

## Source references

- [workers/fulcrum--api/workers/api/facts.ts (L65–155)](https://github.com/skyjaflaum/dev/blob/b0519f311dd75befc6628f3c5ca07ed392552ce6/workers/fulcrum--api/upstream/workers/api/facts.ts#L65-L155)
- [workers/fulcrum--api/workers/api/index.ts (L46–80)](https://github.com/skyjaflaum/dev/blob/b0519f311dd75befc6628f3c5ca07ed392552ce6/workers/fulcrum--api/upstream/workers/api/index.ts#L46-L80)
- [workers/fulcrum--api/workers/api/admin.ts (L118–161)](https://github.com/skyjaflaum/dev/blob/b0519f311dd75befc6628f3c5ca07ed392552ce6/workers/fulcrum--api/upstream/workers/api/admin.ts#L118-L161)
- [workers/fulcrum--api/workers/api/jobs.ts (L42–191)](https://github.com/skyjaflaum/dev/blob/b0519f311dd75befc6628f3c5ca07ed392552ce6/workers/fulcrum--api/upstream/workers/api/jobs.ts#L42-L191)
- [workers/fulcrum--report-runner/workers/report/index.ts (L20–44)](https://github.com/skyjaflaum/dev/blob/b0519f311dd75befc6628f3c5ca07ed392552ce6/workers/fulcrum--report-runner/upstream/workers/report/index.ts#L20-L44)
- [workers/fulcrum--api/workers/report/index.ts (L20–44)](https://github.com/skyjaflaum/dev/blob/b0519f311dd75befc6628f3c5ca07ed392552ce6/workers/fulcrum--api/upstream/workers/report/index.ts#L20-L44)
- [workers/fulcrum--api/scripts/report-jobs-smoke.mjs (L90–121)](https://github.com/skyjaflaum/dev/blob/b0519f311dd75befc6628f3c5ca07ed392552ce6/workers/fulcrum--api/upstream/scripts/report-jobs-smoke.mjs#L90-L121)
- [workers/civn--control/src/index.ts (L127–139)](https://github.com/skyjaflaum/dev/blob/b0519f311dd75befc6628f3c5ca07ed392552ce6/workers/civn--control/src/index.ts#L127-L139)
- [workers/civn--control/src/control.ts (L948–950)](https://github.com/skyjaflaum/dev/blob/b0519f311dd75befc6628f3c5ca07ed392552ce6/workers/civn--control/src/control.ts#L948-L950)
- [workers/civn--control/src/configuration-transfer.ts (L39–132)](https://github.com/skyjaflaum/dev/blob/b0519f311dd75befc6628f3c5ca07ed392552ce6/workers/civn--control/src/configuration-transfer.ts#L39-L132)
- [workers/civn--broker/src/broker.ts (L42–70)](https://github.com/skyjaflaum/dev/blob/b0519f311dd75befc6628f3c5ca07ed392552ce6/workers/civn--broker/src/broker.ts#L42-L70)
- [workers/civn--control/src/configure-archive.ts (L14–46)](https://github.com/skyjaflaum/dev/blob/b0519f311dd75befc6628f3c5ca07ed392552ce6/workers/civn--control/src/configure-archive.ts#L14-L46)
- [workers/civn--control/test/configuration-transfer.fixture.mjs (L26–105)](https://github.com/skyjaflaum/dev/blob/b0519f311dd75befc6628f3c5ca07ed392552ce6/workers/civn--control/test/configuration-transfer.fixture.mjs#L26-L105)
- [workers/civn--control/migrations/0001_control.sql](https://github.com/skyjaflaum/dev/blob/b0519f311dd75befc6628f3c5ca07ed392552ce6/workers/civn--control/migrations/0001_control.sql)
- [workers/civn--control/migrations/0002_managed_runs.sql](https://github.com/skyjaflaum/dev/blob/b0519f311dd75befc6628f3c5ca07ed392552ce6/workers/civn--control/migrations/0002_managed_runs.sql)
- [workers/civn--control/migrations/0007_configuration_versions.sql](https://github.com/skyjaflaum/dev/blob/b0519f311dd75befc6628f3c5ca07ed392552ce6/workers/civn--control/migrations/0007_configuration_versions.sql)
- [workers/civn--control/migrations/0010_identity.sql](https://github.com/skyjaflaum/dev/blob/b0519f311dd75befc6628f3c5ca07ed392552ce6/workers/civn--control/migrations/0010_identity.sql)
- [workers/civn--control/migrations/0015_configuration_identity_fence.sql](https://github.com/skyjaflaum/dev/blob/b0519f311dd75befc6628f3c5ca07ed392552ce6/workers/civn--control/migrations/0015_configuration_identity_fence.sql)
- [workers/civn--control/migrations/0018_deleted_workspaces.sql](https://github.com/skyjaflaum/dev/blob/b0519f311dd75befc6628f3c5ca07ed392552ce6/workers/civn--control/migrations/0018_deleted_workspaces.sql)
- [workers/civn--control/migrations/0021_configuration_transfers.sql](https://github.com/skyjaflaum/dev/blob/b0519f311dd75befc6628f3c5ca07ed392552ce6/workers/civn--control/migrations/0021_configuration_transfers.sql)
- [workers/deja--shared-api/apps/worker/src/index.ts (L1001–1018)](https://github.com/skyjaflaum/dev/blob/b0519f311dd75befc6628f3c5ca07ed392552ce6/workers/deja--shared-api/upstream/apps/worker/src/index.ts#L1001-L1018)
- [workers/deja--shared-api/apps/worker/test/api.test.ts (L368–400)](https://github.com/skyjaflaum/dev/blob/b0519f311dd75befc6628f3c5ca07ed392552ce6/workers/deja--shared-api/upstream/apps/worker/test/api.test.ts#L368-L400)
- [workers/deja--authority/README.md (L3–7)](https://github.com/skyjaflaum/dev/blob/b0519f311dd75befc6628f3c5ca07ed392552ce6/workers/deja--authority/README.md#L3-L7)
- [workers/deja--shared-api/README.md (L5)](https://github.com/skyjaflaum/dev/blob/b0519f311dd75befc6628f3c5ca07ed392552ce6/workers/deja--shared-api/README.md#L5)
- [workers/deja--shared-api/apps/worker/src/storage/d1-auxiliary.ts (L31–34)](https://github.com/skyjaflaum/dev/blob/b0519f311dd75befc6628f3c5ca07ed392552ce6/workers/deja--shared-api/upstream/apps/worker/src/storage/d1-auxiliary.ts#L31-L34)
- [workers/deja--backup/apps/backup/src/core.ts (L33–129)](https://github.com/skyjaflaum/dev/blob/b0519f311dd75befc6628f3c5ca07ed392552ce6/workers/deja--backup/upstream/apps/backup/src/core.ts#L33-L129)
- [workers/deja--backup/apps/backup/src/index.ts (L4–11)](https://github.com/skyjaflaum/dev/blob/b0519f311dd75befc6628f3c5ca07ed392552ce6/workers/deja--backup/upstream/apps/backup/src/index.ts#L4-L11)
- [workers/deja--backup/apps/backup/test/backup.test.ts (L69–183)](https://github.com/skyjaflaum/dev/blob/b0519f311dd75befc6628f3c5ca07ed392552ce6/workers/deja--backup/upstream/apps/backup/test/backup.test.ts#L69-L183)
- [workers/deja--backup/apps/backup/test/workerd.test.ts (L7)](https://github.com/skyjaflaum/dev/blob/b0519f311dd75befc6628f3c5ca07ed392552ce6/workers/deja--backup/upstream/apps/backup/test/workerd.test.ts#L7)
- [workers/tenjin--core/workers/core/index.mjs (L42–62)](https://github.com/skyjaflaum/dev/blob/b0519f311dd75befc6628f3c5ca07ed392552ce6/workers/tenjin--core/workers/core/index.mjs#L42-L62)
- [workers/tenjin--core/workers/core/artifacts.mjs (L42–330)](https://github.com/skyjaflaum/dev/blob/b0519f311dd75befc6628f3c5ca07ed392552ce6/workers/tenjin--core/workers/core/artifacts.mjs#L42-L330)
- [workers/tenjin--core/workers/core/registry.mjs (L158–205)](https://github.com/skyjaflaum/dev/blob/b0519f311dd75befc6628f3c5ca07ed392552ce6/workers/tenjin--core/workers/core/registry.mjs#L158-L205)
- [workers/tenjin--core/workers/artifacts/grant.mjs (L14–38)](https://github.com/skyjaflaum/dev/blob/b0519f311dd75befc6628f3c5ca07ed392552ce6/workers/tenjin--core/workers/artifacts/grant.mjs#L14-L38)
- [workers/tenjin--transfer/workers/artifacts/transfer.mjs (L4–37)](https://github.com/skyjaflaum/dev/blob/b0519f311dd75befc6628f3c5ca07ed392552ce6/workers/tenjin--transfer/workers/artifacts/transfer.mjs#L4-L37)
- [workers/tenjin--transfer/workers/artifacts/grant.mjs (L22–38)](https://github.com/skyjaflaum/dev/blob/b0519f311dd75befc6628f3c5ca07ed392552ce6/workers/tenjin--transfer/workers/artifacts/grant.mjs#L22-L38)
- [workers/tenjin--transfer/tests/t04/profile.test.mjs (L8–34)](https://github.com/skyjaflaum/dev/blob/b0519f311dd75befc6628f3c5ca07ed392552ce6/workers/tenjin--transfer/tests/t04/profile.test.mjs#L8-L34)
- [workers/tenjin--core/tests/t04/external-registry.test.mjs (L7–48)](https://github.com/skyjaflaum/dev/blob/b0519f311dd75befc6628f3c5ca07ed392552ce6/workers/tenjin--core/tests/t04/external-registry.test.mjs#L7-L48)
- [workers/tenjin--core/workers/core/artifacts.sql](https://github.com/skyjaflaum/dev/blob/b0519f311dd75befc6628f3c5ca07ed392552ce6/workers/tenjin--core/workers/core/artifacts.sql)
- [workers/tenjin--core/workers/core/registry.sql](https://github.com/skyjaflaum/dev/blob/b0519f311dd75befc6628f3c5ca07ed392552ce6/workers/tenjin--core/workers/core/registry.sql)
- [workers/tenjin--core/workers/core/migrations/0006_storage_profiles.sql](https://github.com/skyjaflaum/dev/blob/b0519f311dd75befc6628f3c5ca07ed392552ce6/workers/tenjin--core/workers/core/migrations/0006_storage_profiles.sql)
