# Fulcrum report ownership

![Fulcrum report ownership](../../assets/diagrams/worker/fulcrum--api/w-f1.svg)

[Full-size SVG](../../assets/diagrams/worker/fulcrum--api/w-f1.svg) · [Editable Mermaid](diagrams/w-f1.mermaid)

Authorized Admin admission submits idempotently to Catalog. A fresh submission requires a confirmed run with initialized ledger; success returns 202 with a status location. Runner dispatch is asynchronous; rejection is caught and logged as a bounded event. A guarded fixture can skip kickoff. Neither outcome establishes completion.

Catalog claim and update construct Jobs with Catalog storage, sync storage and return the result. Capture's fault-guarded testReport delegates with synthetic inputs; it does not own settlement. Runner-side RPC and completion need independent peer evidence.

The linked fixtures describe test coverage. This view documents the pinned source and leaves hosted behavior unverified.

## Source references

- [workers/fulcrum--api/workers/api/admin.ts (L158)](https://github.com/skyjaflaum/dev/blob/b0519f311dd75befc6628f3c5ca07ed392552ce6/workers/fulcrum--api/upstream/workers/api/admin.ts#L158)
- [workers/fulcrum--api/workers/api/jobs.ts (L118)](https://github.com/skyjaflaum/dev/blob/b0519f311dd75befc6628f3c5ca07ed392552ce6/workers/fulcrum--api/upstream/workers/api/jobs.ts#L118)
- [workers/fulcrum--api/workers/api/index.ts (L31)](https://github.com/skyjaflaum/dev/blob/b0519f311dd75befc6628f3c5ca07ed392552ce6/workers/fulcrum--api/upstream/workers/api/index.ts#L31)
- [workers/fulcrum--api/workers/api/index.ts (L79)](https://github.com/skyjaflaum/dev/blob/b0519f311dd75befc6628f3c5ca07ed392552ce6/workers/fulcrum--api/upstream/workers/api/index.ts#L79)
- [workers/fulcrum--api/workers/api/facts.ts (L64)](https://github.com/skyjaflaum/dev/blob/b0519f311dd75befc6628f3c5ca07ed392552ce6/workers/fulcrum--api/upstream/workers/api/facts.ts#L64)
- [workers/fulcrum--api/workers/api/index.ts (L205)](https://github.com/skyjaflaum/dev/blob/b0519f311dd75befc6628f3c5ca07ed392552ce6/workers/fulcrum--api/upstream/workers/api/index.ts#L205)
