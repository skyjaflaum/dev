# GitHub Actions

[Worker CI](workflows/release-candidate.yml) selects checks from changed paths and the [catalog](../ci/catalog.json). Pull requests and pushes to main run CI on the selected candidate.

- [Workflow operation and release handoff](workflows/README.md)
- [Project source inventory](workflows/source-inventory.md)
- [Existing migration candidate checks](workflows/migration.yml)
- [Local actions](actions/README.md)
