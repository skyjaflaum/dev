# Tenjin MLflow Gateway

- Keep route admission scoped to the supported methods and paths. For the current private binding, forward only the bearer credential and content type. Core owns credential validation and authorization. Keep caller-supplied identity and forwarding headers out of the forwarded request.
- Preserve the SDK error envelope and retry class when a run or model-version create loses its response. Never repeat an allocation automatically after an ambiguous result. For artifact discovery changes, exercise the SDK fallback and keep unsupported byte-proxy routes explicitly rejected.
- Use the [direct caller tests](tests/t02-d1/local-caller.test.mjs) for the synthetic forwarding boundary. For actual Core authorization and effects after response loss, use the [Tenjin evidence workflow](../../.agents/skills/skyaflaum-tenjin/SKILL.md#choose-evidence-for-the-operation). Keep the optional webhook binding isolated to its fixture.
