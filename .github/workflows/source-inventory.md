# Workflow and action source inventory

Discovery used cached Git refs, registered worktrees, and retained migration workspaces.
Each copied file has source-object, digest, and mode evidence in the private inventory.
The intake is a snapshot. Verify current remote refs and independently approve exact source and notices before publication.

| Project | Workflow variants | Action variants | Captured workflows | Captured actions |
| --- | ---: | ---: | ---: | ---: |
| aethersprite | 10 | 0 | 3 | 0 |
| civn | 39 | 1 | 10 | 1 |
| cygnus | 1 | 0 | 1 | 0 |
| deja | 66 | 1 | 6 | 1 |
| fulcrum | 1 | 0 | 1 | 0 |
| mapi | 56 | 0 | 6 | 0 |
| melange | 1 | 0 | 1 | 0 |
| pande | 1 | 0 | 1 | 0 |
| tenjin | 5 | 0 | 4 | 0 |
| thrust | 104 | 25 | 23 | 7 |
| gud | 1 | 0 | 1 | 0 |
| flarebase | 1 | 0 | 1 | 0 |

Variants count distinct tracked descriptor path, mode, and Git object combinations.
The private intake also records alternate versions, referenced actions, script leads,
permissions, local changes, and license leads.

## Admission

- Lint, build, and local test candidates enter action and individual-job review before workflow assembly.
- Hosted jobs need a separate platform ownership review. Release jobs inform the shared npm publish contract.
- The source owner resolves unavailable worktrees and uncommitted leads when they affect a selected job.
  Inspect recursively called workflows, scripts, licenses, and local action links before activating each candidate.
- Use the shared Worker CI gate for activated checks. Existing migration checks continue during rollout.
