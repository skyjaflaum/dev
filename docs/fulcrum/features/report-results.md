# Report results and checks

The latest complete snapshot reports assigned units, mature units, converters, per-arm rates, and absolute lift. It uses each subject's first eligible exposure and one qualifying conversion inside the configured window. Subjects whose windows are still open are reported separately.

Interim snapshots are descriptive. A final snapshot includes a 95% interval when minimum data, launch, sample ratio mismatch, and crossover checks pass. Every snapshot records the policy and engine versions, cutoff, fact watermark, and applicable checks so readers can trace the result to its inputs.

See the [attribution and output contract](https://github.com/aRustyDev/cflag/blob/515bdb5a269d53a62860b32acc1b89834c903e4fa28056cbf4d92aa81e1acc53/docs/implementation-spec.md#attribution-and-output) and the [Data Quality Check Operator](https://github.com/aRustyDev/cflag/blob/515bdb5a269d53a62860b32acc1b89834c903e4fa28056cbf4d92aa81e1acc53/docs/src/workers/data-quality-check-operator.md). Parity scope covers [D18](https://github.com/aRustyDev/cflag/blob/515bdb5a269d53a62860b32acc1b89834c903e4fa28056cbf4d92aa81e1acc53/docs/parity/data.md) and [S01, S11–S13, S24](https://github.com/aRustyDev/cflag/blob/515bdb5a269d53a62860b32acc1b89834c903e4fa28056cbf4d92aa81e1acc53/docs/parity/statistics.md) as defined by the spec.
