# Deja launch and listing

![Deja launch and listing](../../assets/diagrams/worker/deja--backup/w-d1.svg)

[Full-size SVG](../../assets/diagrams/worker/deja--backup/w-d1.svg) · [Editable Mermaid](diagrams/w-d1.mermaid)

Every valid POST attempts Workflow create. A successful status call after a create exception permits the marker path; if both calls fail the response is 503. A marker-write exception reaches the outer 503 even after possible admission. Identical timestamp and ID reuse the marker key; a changed valid timestamp can produce another listing row for the same Workflow ID. On absent manifest, complete, errored and terminated status map to failed, while lookup failure maps to unavailable.

The fixed-timestamp Node case asserts two 202 responses, one distinct mock ID and one running row. The workerd case has local R2 and intercepted export traffic but no Workflow binding. Independent Workflow effect count, zero second export and duplicate telemetry are open. Export execution is outside this sequence.

The linked fixtures describe test coverage. This view documents the pinned source and leaves hosted behavior unverified.

## Source references

- [workers/deja--backup/apps/backup/src/core.ts (L61)](https://github.com/skyjaflaum/dev/blob/b0519f311dd75befc6628f3c5ca07ed392552ce6/workers/deja--backup/upstream/apps/backup/src/core.ts#L61)
- [workers/deja--backup/apps/backup/src/index.ts (L11)](https://github.com/skyjaflaum/dev/blob/b0519f311dd75befc6628f3c5ca07ed392552ce6/workers/deja--backup/upstream/apps/backup/src/index.ts#L11)
- [workers/deja--backup/apps/backup/src/core.ts (L41)](https://github.com/skyjaflaum/dev/blob/b0519f311dd75befc6628f3c5ca07ed392552ce6/workers/deja--backup/upstream/apps/backup/src/core.ts#L41)
