# cflag features

The [implementation spec](https://github.com/aRustyDev/cflag/blob/515bdb5a269d53a62860b32acc1b89834c903e4fa28056cbf4d92aa81e1acc53/docs/implementation-spec.md) defines the first shippable backend slice. These pages describe what operators and application developers can do with it and point to the corresponding contracts.

| Feature | Outcome |
|---|---|
| [Flagship-managed A/B](flagship-managed-ab.md) | Publish and observe a fixed two-arm run. |
| [Exposure and outcome capture](https://github.com/aRustyDev/cflag/blob/515bdb5a269d53a62860b32acc1b89834c903e4fa28056cbf4d92aa81e1acc53/docs/src/features/exposure-and-outcome-capture.md) | Record actual enrollment and conversion with retry-safe delivery. |
| [Report generation](report-generation.md) | Run the same analysis on demand or on its Cron schedule. |
| [Report results and checks](report-results.md) | Read reproducible results, including the quality checks that govern final inference. |

The [GrowthBook parity inventory](https://github.com/aRustyDev/cflag/blob/515bdb5a269d53a62860b32acc1b89834c903e4fa28056cbf4d92aa81e1acc53/docs/parity/README.md) tracks the broader roadmap, dependencies, and estimates.
