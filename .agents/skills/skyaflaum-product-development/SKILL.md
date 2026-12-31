---
name: skyaflaum-product-development
description: Develop, test, review, or migrate a Skyaflaum Worker, shared workspace, or product fixture. Use to find the owning entrypoint and effective configuration, select local checks, or qualify a product migration candidate.
---

# Skyaflaum product development

## Find the owning scope

- Identify the Worker and its callers from the owning package scripts, entrypoint, configuration, integration harness, and active plan. Follow wrappers to the actual command, working directory, configuration, environment, and endpoint. Check whether overrides select a local fixture or a hosted target. Trace any affected binding, datastore, and shared module to its owner.
- Use the product skill for its contracts and test topology. Read local `AGENTS.md` files along affected paths. Use the [TypeScript refinement skill](../typescript-worker-refinement/SKILL.md) when a review depends on resolved types, declaration consumers, or runtime artifacts.
- Use the candidate's implementation and commands to establish current behavior. A plan can describe a separate role that is embedded, fixture-only, or deferred in that candidate. Preserve the role's recorded scope and disabled features.

## Validate a change

- Use the toolchain and locked install in the [repository quickstart](../../../README.md#validation). Start with the affected workspace command, then run `npm run check:product -- <product>` for each affected product. Use `npm run check:global` for shared changes and global promotion.
- Use the [Worker CI guide](../../../.github/workflows/README.md) and [catalog](../../../ci/catalog.json) to distinguish workspace tests, Worker CI tests, and packed integration or E2E suites. Retain the exact fixture inputs, harness flags, permissions, and teardown that give a result its meaning. Use synthetic data and owned, disposable local storage.
- For a permissions review, trace the operation from the caller to the resource. Record the actor, operation, environment, and resource scope. Distinguish Cloudflare control-plane permissions, Worker runtime bindings, and application authorization.
- For a check that creates resources or persists data, identify the owner, expected lifetime, cleanup action, and readback before running it. Verify cleanup after success, failure, or interruption. Record ambiguous cleanup with redacted evidence before retrying.
- For work dispatched under implementation orchestration, use the assignment's OBS-v1 and evidence handoff. Prepare affected roles and verify the task, candidate, and configuration before refinement. Return redacted results, blockers, cleanup, and the next action even if preflight fails. Independent review determines coverage changes. At first hosted use and before Prototype exit for serving Workers, use authorized isolated evidence for deployed logs, traces, and metrics from the same release or approved substitutes. Platform owns deployment configuration. Hosted work requires a current scoped authorization.

## Migrate cleared source

- Use [`tools/discover_sources.py`](../../../tools/discover_sources.py) to inventory donor repositories, worktrees, and Worker leads. Check the pinned revision, entrypoint, import closure, tests, licenses, and publication decision. Treat uncommitted material as a lead until verified. Compare donor instructions with the current destination before adopting them. Keep source objects, private capture and approval details in the private intake.
- Before dispatching migration assignments, run `python3 -B tools/migration_queue.py /path/to/private/manifest.json --slots 3`. Use `product/worker/loop/assignment` IDs, `status`, and prerequisite `requires`. Reviewed items record `planner`, `reviewer`, `input`, `action`, `output`, `check`, and `fallback`. Claim destination paths relative to the repository root and name exclusive resources. The coordinator records dispatches, attempts, and outcome digests in that manifest.
- Open Worker migration PRs from `feat/<product>/<worker>-migration` against `migration/<product>` with title `feat(<product>/<worker>): migrating worker code`. Require **Product migration candidate** on the reviewed base and head. Freeze qualified product tips and promote through **Global migration candidate** against `main`. Record the tested base, head, merge candidate, and tree. Revalidate when inputs change and confirm the landed tree matches the tested tree. Preserve staging ancestry and fast-forward staging to the promoted base before admitting the next batch.
