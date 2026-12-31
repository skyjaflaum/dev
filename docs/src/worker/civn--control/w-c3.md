# Civ n transfer admission

![Civ n transfer admission](../../assets/diagrams/worker/civn--control/w-c3.svg)

[Full-size SVG](../../assets/diagrams/worker/civn--control/w-c3.svg) · [Editable Mermaid](diagrams/w-c3.mermaid)

Registration is conditional on the internal transfer configuration. The guarded insert checks pending version, live grant, undeleted workspace and, for user actors, live identity authorization. URL formation follows insertion, so its failure can leave an admitted row. Local staging uses an only-if-absent write when enabled; signed staging is a separate path. A separate commit checks for an existing settlement before writing: matching size and digest metadata returns 200, and changed content returns 409. A fresh commit checks encrypted size and ETag, puts a candidate and attempts guarded settlement. Success triggers best-effort staging cleanup. On zero rows it first checks whether the same transfer won. A matching size and digest returns 200; changed content returns 409 without deleting the winner object. If no same-transfer winner exists, it attempts candidate deletion and returns 409. Scheduled cleanup addresses expired uncleaned staging entries and is skipped in maintenance mode.

The synthetic Broker fixture directly invokes the transfer handler and exercises grant revocation after staging. Broker peer behavior, failed wrap, pre-insert authorization changes, signer failure and serving configuration remain open. Reaping does not establish removal of every artifact residue.

The linked fixtures describe test coverage. This view documents the pinned source and leaves hosted behavior unverified.

## Source references

- [workers/civn--control/src/control.ts (L948)](https://github.com/skyjaflaum/dev/blob/b0519f311dd75befc6628f3c5ca07ed392552ce6/workers/civn--control/src/control.ts#L948)
- [workers/civn--control/src/configuration-transfer.ts (L37)](https://github.com/skyjaflaum/dev/blob/b0519f311dd75befc6628f3c5ca07ed392552ce6/workers/civn--control/src/configuration-transfer.ts#L37)
- [workers/civn--control/src/configuration-transfer.ts (L69)](https://github.com/skyjaflaum/dev/blob/b0519f311dd75befc6628f3c5ca07ed392552ce6/workers/civn--control/src/configuration-transfer.ts#L69)
- [workers/civn--control/src/configuration-versions.ts (L90)](https://github.com/skyjaflaum/dev/blob/b0519f311dd75befc6628f3c5ca07ed392552ce6/workers/civn--control/src/configuration-versions.ts#L90)
- [workers/civn--control/src/configuration-transfer.ts (L127)](https://github.com/skyjaflaum/dev/blob/b0519f311dd75befc6628f3c5ca07ed392552ce6/workers/civn--control/src/configuration-transfer.ts#L127)
