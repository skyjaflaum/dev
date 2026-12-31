# Aethersprite Background Worker

- Use the [local test inventory](tests/README.md) to select the exact case and runner. Preserve the six default cases in the workspace test and the additional receipt and outbound cases selected by Worker CI.
- For dispatch changes, trace the current scope, signer decision, durable send start, and receiver acknowledgement through the selected fixture. Keep optional MLflow paths off in the default configuration.
- For an edit to a pinned shared outbound helper, follow the [Aethersprite skill](../../.agents/skills/skyaflaum-aethersprite/SKILL.md) and check both Producer and Background before updating the pinned copy.
