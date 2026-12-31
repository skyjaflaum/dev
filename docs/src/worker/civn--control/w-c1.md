# Civ n configuration model

![Civ n configuration model](../../assets/diagrams/worker/civn--control/w-c1.svg)

[Full-size SVG](../../assets/diagrams/worker/civn--control/w-c1.svg) · [Editable Mermaid](diagrams/w-c1.mermaid)

Each version declares a required workspace reference; each transfer declares a required version reference. Multiple transfers may refer to a version. Conditional commit may record one nullable selected transfer ID; the selected column declares no foreign key and SQL does not specify reverse uniqueness. Staging keys are unique.

Workspace lookup filters deleted workspaces, and version retrieval joins an undeleted workspace; missing versions and versions under deleted workspaces return 404 at that lookup. Routes check workspace capability. Conditional creation can return 409 when state or authority changes; transfer insertion also checks pending version, live grant, undeleted workspace and live matching user authorization. These are source outcomes, not separately pinned fixture observations.

The linked fixtures describe test coverage. This view documents the pinned source and leaves hosted behavior unverified.

## Source references

- [workers/civn--control/migrations/0007_configuration_versions.sql (L1)](https://github.com/skyjaflaum/dev/blob/b0519f311dd75befc6628f3c5ca07ed392552ce6/workers/civn--control/migrations/0007_configuration_versions.sql#L1)
- [workers/civn--control/migrations/0021_configuration_transfers.sql (L1)](https://github.com/skyjaflaum/dev/blob/b0519f311dd75befc6628f3c5ca07ed392552ce6/workers/civn--control/migrations/0021_configuration_transfers.sql#L1)
- [workers/civn--control/src/configuration-versions.ts (L49)](https://github.com/skyjaflaum/dev/blob/b0519f311dd75befc6628f3c5ca07ed392552ce6/workers/civn--control/src/configuration-versions.ts#L49)
- [workers/civn--control/src/configuration-transfer.ts (L42)](https://github.com/skyjaflaum/dev/blob/b0519f311dd75befc6628f3c5ca07ed392552ce6/workers/civn--control/src/configuration-transfer.ts#L42)
- [workers/civn--control/src/configuration-transfer.ts (L54)](https://github.com/skyjaflaum/dev/blob/b0519f311dd75befc6628f3c5ca07ed392552ce6/workers/civn--control/src/configuration-transfer.ts#L54)
