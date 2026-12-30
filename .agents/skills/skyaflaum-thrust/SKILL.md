---
name: skyaflaum-thrust
description: Develop, review, or migrate the landed Thrust Worker fixtures in Skyaflaum. Use for the Spike 0004 Edge, Worker B and Space topology, local Access verification, or the packed Space HTTP suite.
---

# Thrust

- The migrated Spike 0004 topology has three scopes. [Edge](../../../workers/thrust--spike-0004-edge/README.md) owns same-origin routing and selects local or bound compute. [Worker B](../../../workers/thrust--spike-0004-b/README.md) exposes the named Compute service binding. [Space](../../../workers/thrust--spike-0004-space/README.md) is the separate HTTP fixture. Check the shared computation in Edge and B together if a calculation changes.
- Use `npm run check:product -- thrust` for normal local validation. Pick the direct test or opt-in Edge verifier by the behavior under review. On branches with the packed Space suite, follow `tests/thrust/README.md` for artifact HTTP validation. Keep the artifact and its harness paired with the tested candidate.
- Keep fixture evidence scoped to its local behavior. Product Edge serving, Access routing, and platform release require their own qualification. Retain the fixture source notices and AGPL attribution when changing a migrated source boundary.
