# Fulcrum report settlement and recovery

![Fulcrum report settlement and recovery](../../assets/diagrams/product/fulcrum/p-f.svg)

[Full-size SVG](../../assets/diagrams/product/fulcrum/p-f.svg) · [Editable Mermaid](diagrams/p-f.mermaid)

API Catalog records the report job and owns its settlement. Runner coordinates claims and reverse calls; run-scoped Facts owns the sequence cut, final gate and aggregate.

**Text equivalent.** API checks Access, operator or service identity, mutation origin, an idempotency key, blank or empty-object intent, an existing run and initialized ledger. Catalog transactionally records the job, audit and replay mapping. After synchronization API dispatches Runner asynchronously and returns 202; a rejected dispatch is logged, while a synchronous invocation error is distinct. A 202 does not prove execution. Scheduled recovery can run up to 20 eligible jobs. Runner claims before the ten-second execution race; without a token it stops before Facts. A successful claim carries a fresh two-minute lease. With a pinned watermark Runner goes directly to aggregation; otherwise it requests a Facts cut, with a receipt gate for final jobs, and asks Catalog to pin that fresh cut under the token. A rejected pin stops aggregation. Facts aggregates using the job cutoff and watermark; its final gate is separate from Catalog's transaction. Runner submits the aggregate and token to Catalog, which rejects stale, expired or mismatched updates. A successful transaction writes or reuses a snapshot, conditionally advances latest and completes the job; a transaction failure can roll back snapshot and job. After a live claim, an execution exception or timeout causes Runner to attempt a failure update; a false result need not persist anything and submission can itself fail. Claim errors are outside the execution race. Timeout does not cancel late calls. Accepted failure updates requeue after 30 then 60 seconds or mark failed on the third failure; a subsequent claim after third expiry can also mark failed. Expiry alone does not write terminal state.

The inspected fixtures include stubs whose counters are not persisted-state evidence; the original smoke's separate local readback is a distinct fixture path. Standalone Runner imports, serving configuration, hosted wiring and execution remain unresolved.

## Source references

- [workers/fulcrum--api/workers/report/index.ts (L1–16)](https://github.com/skyjaflaum/dev/blob/b0519f311dd75befc6628f3c5ca07ed392552ce6/workers/fulcrum--api/upstream/workers/report/index.ts#L1-L16)
- [workers/fulcrum--report-runner/workers/report/index.ts (L1–16)](https://github.com/skyjaflaum/dev/blob/b0519f311dd75befc6628f3c5ca07ed392552ce6/workers/fulcrum--report-runner/upstream/workers/report/index.ts#L1-L16)
- [workers/fulcrum--report-runner/workers/report/index.ts (L18–35)](https://github.com/skyjaflaum/dev/blob/b0519f311dd75befc6628f3c5ca07ed392552ce6/workers/fulcrum--report-runner/upstream/workers/report/index.ts#L18-L35)
- [workers/fulcrum--report-runner/workers/report/index.ts (L51–59)](https://github.com/skyjaflaum/dev/blob/b0519f311dd75befc6628f3c5ca07ed392552ce6/workers/fulcrum--report-runner/upstream/workers/report/index.ts#L51-L59)
- [workers/fulcrum--api/workers/names.ts (L1–17)](https://github.com/skyjaflaum/dev/blob/b0519f311dd75befc6628f3c5ca07ed392552ce6/workers/fulcrum--api/upstream/workers/names.ts#L1-L17)
- [workers/fulcrum--report-runner/workers/report/index.ts (L18–49)](https://github.com/skyjaflaum/dev/blob/b0519f311dd75befc6628f3c5ca07ed392552ce6/workers/fulcrum--report-runner/upstream/workers/report/index.ts#L18-L49)
- [workers/fulcrum--report-runner/workers/report/index.ts (L53–82)](https://github.com/skyjaflaum/dev/blob/b0519f311dd75befc6628f3c5ca07ed392552ce6/workers/fulcrum--report-runner/upstream/workers/report/index.ts#L53-L82)
- [workers/fulcrum--api/README.md (L12–20)](https://github.com/skyjaflaum/dev/blob/b0519f311dd75befc6628f3c5ca07ed392552ce6/workers/fulcrum--api/README.md#L12-L20)
- [workers/fulcrum--report-runner/README.md (L1–18)](https://github.com/skyjaflaum/dev/blob/b0519f311dd75befc6628f3c5ca07ed392552ce6/workers/fulcrum--report-runner/README.md#L1-L18)
- [workers/fulcrum--report-runner/scripts/runner-observability-test.mjs (L5–33)](https://github.com/skyjaflaum/dev/blob/b0519f311dd75befc6628f3c5ca07ed392552ce6/workers/fulcrum--report-runner/upstream/scripts/runner-observability-test.mjs#L5-L33)
- [workers/fulcrum--report-runner/scripts/scheduled-observability-test.mjs (L5–60)](https://github.com/skyjaflaum/dev/blob/b0519f311dd75befc6628f3c5ca07ed392552ce6/workers/fulcrum--report-runner/upstream/scripts/scheduled-observability-test.mjs#L5-L60)
- [workers/fulcrum--api/workers/api/admin.ts (L101–130)](https://github.com/skyjaflaum/dev/blob/b0519f311dd75befc6628f3c5ca07ed392552ce6/workers/fulcrum--api/upstream/workers/api/admin.ts#L101-L130)
- [workers/fulcrum--api/workers/api/admin.ts (L146–174)](https://github.com/skyjaflaum/dev/blob/b0519f311dd75befc6628f3c5ca07ed392552ce6/workers/fulcrum--api/upstream/workers/api/admin.ts#L146-L174)
- [workers/fulcrum--api/workers/api/jobs.ts (L118–133)](https://github.com/skyjaflaum/dev/blob/b0519f311dd75befc6628f3c5ca07ed392552ce6/workers/fulcrum--api/upstream/workers/api/jobs.ts#L118-L133)
- [workers/fulcrum--api/workers/api/index.ts (L66–80)](https://github.com/skyjaflaum/dev/blob/b0519f311dd75befc6628f3c5ca07ed392552ce6/workers/fulcrum--api/upstream/workers/api/index.ts#L66-L80)
- [workers/fulcrum--api/workers/api/index.ts (L46–80)](https://github.com/skyjaflaum/dev/blob/b0519f311dd75befc6628f3c5ca07ed392552ce6/workers/fulcrum--api/upstream/workers/api/index.ts#L46-L80)
- [workers/fulcrum--api/workers/api/facts.ts (L129–143)](https://github.com/skyjaflaum/dev/blob/b0519f311dd75befc6628f3c5ca07ed392552ce6/workers/fulcrum--api/upstream/workers/api/facts.ts#L129-L143)
- [workers/fulcrum--api/workers/api/facts.ts (L83–119)](https://github.com/skyjaflaum/dev/blob/b0519f311dd75befc6628f3c5ca07ed392552ce6/workers/fulcrum--api/upstream/workers/api/facts.ts#L83-L119)
- [workers/fulcrum--report-runner/workers/report/index.ts (L22–35)](https://github.com/skyjaflaum/dev/blob/b0519f311dd75befc6628f3c5ca07ed392552ce6/workers/fulcrum--report-runner/upstream/workers/report/index.ts#L22-L35)
- [workers/fulcrum--report-runner/workers/report/index.ts (L23–35)](https://github.com/skyjaflaum/dev/blob/b0519f311dd75befc6628f3c5ca07ed392552ce6/workers/fulcrum--report-runner/upstream/workers/report/index.ts#L23-L35)
- [workers/fulcrum--api/workers/api/index.ts (L77–80)](https://github.com/skyjaflaum/dev/blob/b0519f311dd75befc6628f3c5ca07ed392552ce6/workers/fulcrum--api/upstream/workers/api/index.ts#L77-L80)
- [workers/fulcrum--api/workers/api/jobs.ts (L168–189)](https://github.com/skyjaflaum/dev/blob/b0519f311dd75befc6628f3c5ca07ed392552ce6/workers/fulcrum--api/upstream/workers/api/jobs.ts#L168-L189)
- [workers/fulcrum--api/workers/api/jobs.ts (L34–40)](https://github.com/skyjaflaum/dev/blob/b0519f311dd75befc6628f3c5ca07ed392552ce6/workers/fulcrum--api/upstream/workers/api/jobs.ts#L34-L40)
- [workers/fulcrum--api/workers/api/jobs.ts (L63–76)](https://github.com/skyjaflaum/dev/blob/b0519f311dd75befc6628f3c5ca07ed392552ce6/workers/fulcrum--api/upstream/workers/api/jobs.ts#L63-L76)
- [workers/fulcrum--api/scripts/report-jobs-smoke.mjs (L9–74)](https://github.com/skyjaflaum/dev/blob/b0519f311dd75befc6628f3c5ca07ed392552ce6/workers/fulcrum--api/upstream/scripts/report-jobs-smoke.mjs#L9-L74)
- [workers/fulcrum--api/scripts/report-jobs-smoke.mjs (L217–228)](https://github.com/skyjaflaum/dev/blob/b0519f311dd75befc6628f3c5ca07ed392552ce6/workers/fulcrum--api/upstream/scripts/report-jobs-smoke.mjs#L217-L228)
- [workers/fulcrum--api/scripts/report-jobs-smoke.mjs (L282–315)](https://github.com/skyjaflaum/dev/blob/b0519f311dd75befc6628f3c5ca07ed392552ce6/workers/fulcrum--api/upstream/scripts/report-jobs-smoke.mjs#L282-L315)
- [workers/fulcrum--api/scripts/report-jobs-smoke.mjs (L329–346)](https://github.com/skyjaflaum/dev/blob/b0519f311dd75befc6628f3c5ca07ed392552ce6/workers/fulcrum--api/upstream/scripts/report-jobs-smoke.mjs#L329-L346)
- [workers/fulcrum--api/package.json (L6–9)](https://github.com/skyjaflaum/dev/blob/b0519f311dd75befc6628f3c5ca07ed392552ce6/workers/fulcrum--api/package.json#L6-L9)
- [tests/fulcrum/fixtures/recovery-admission/input-pins.json (L1–16)](https://github.com/skyjaflaum/dev/blob/b0519f311dd75befc6628f3c5ca07ed392552ce6/tests/fulcrum/fixtures/recovery-admission/input-pins.json#L1-L16)
- [tests/fulcrum/fixtures/recovery-admission/original/cloudflare.config.ts (L32–40)](https://github.com/skyjaflaum/dev/blob/b0519f311dd75befc6628f3c5ca07ed392552ce6/tests/fulcrum/fixtures/recovery-admission/original/cloudflare.config.ts#L32-L40)
- [tests/fulcrum/fixtures/recovery-admission/original/cloudflare.config.ts (L84–110)](https://github.com/skyjaflaum/dev/blob/b0519f311dd75befc6628f3c5ca07ed392552ce6/tests/fulcrum/fixtures/recovery-admission/original/cloudflare.config.ts#L84-L110)
- [workers/fulcrum--api/workers/api/jobs.ts (L147–189)](https://github.com/skyjaflaum/dev/blob/b0519f311dd75befc6628f3c5ca07ed392552ce6/workers/fulcrum--api/upstream/workers/api/jobs.ts#L147-L189)
- [workers/fulcrum--api/scripts/report-jobs-smoke.mjs (L247–280)](https://github.com/skyjaflaum/dev/blob/b0519f311dd75befc6628f3c5ca07ed392552ce6/workers/fulcrum--api/upstream/scripts/report-jobs-smoke.mjs#L247-L280)
- [workers/fulcrum--api/scripts/report-jobs-smoke.mjs (L282–307)](https://github.com/skyjaflaum/dev/blob/b0519f311dd75befc6628f3c5ca07ed392552ce6/workers/fulcrum--api/upstream/scripts/report-jobs-smoke.mjs#L282-L307)
