# Fulcrum report lease

![Fulcrum report lease](../../assets/diagrams/worker/fulcrum--api/w-f2.svg)

[Full-size SVG](../../assets/diagrams/worker/fulcrum--api/w-f2.svg) · [Editable Mermaid](diagrams/w-f2.mermaid)

Claim rejects missing or terminal rows, active running leases and pending jobs before retry time. A claimable row with three prior attempts is persisted failed without a lease. Otherwise claim increments attempts and sets a fresh token and two-minute lease. Updates require a matching token and running lease strictly later than now. Watermark is set once or repeated unchanged; completion with stored watermark and aggregate saves snapshot and job in one transaction. Failure clears the token, scheduling the first retry after 30 seconds and later retries after 60 seconds, or fails when exhausted.

Smoke assertions patch timestamps and exercise stale tokens and update-side exhaustion. They do not prove natural expiry or hosted timing. The method does not establish aggregate-shape validation or explicit rejection of unknown runtime action strings.

The linked fixtures describe test coverage. This view documents the pinned source and leaves hosted behavior unverified.

## Source references

- [workers/fulcrum--api/workers/api/jobs.ts (L147)](https://github.com/skyjaflaum/dev/blob/b0519f311dd75befc6628f3c5ca07ed392552ce6/workers/fulcrum--api/upstream/workers/api/jobs.ts#L147)
- [workers/fulcrum--api/workers/api/jobs.ts (L168)](https://github.com/skyjaflaum/dev/blob/b0519f311dd75befc6628f3c5ca07ed392552ce6/workers/fulcrum--api/upstream/workers/api/jobs.ts#L168)
