# Skyaflaum development monorepo

This repository contains Skyaflaum’s TypeScript and JavaScript Cloudflare Workers, their local tests, and their implementation plans. Deployment is managed by `aRustyDev/platform`.

## Layout

| Path | Content |
| --- | --- |
| `workers/<product>--<worker>/` | Worker source, configuration, local tests, docs and README. For a plans-only Worker the README records its implementation status and links to its plans. |
| `packages/` | Shared workspace dependencies with a designated owner. |
| `tests/<product>/` and `tests/shared/` | Product and shared integration scenarios. Record the participating Workers and required fixtures. |
| `.agents/plans/<product>/<worker>/` | Worker-specific plans and their supporting material. |
| [`docs/`](docs/README.md) | The mdBook for repository CI and TypeScript tooling. |

Keep local inventories, raw source captures and publication decisions in private storage outside this repository. Only cleared source, plans and redacted evidence belong in public history.

## Migration coordination

Use `python3 -B tools/discover_sources.py --help` to inventory source repositories, worktrees and Worker leads. Treat discovered entrypoints and plan references as candidates for review.

Run `python3 -B tools/migration_queue.py /path/to/private/manifest.json --slots 3` before dispatch. The JSON manifest contains an `assignments` array. Each item has an `id` in `product/worker/loop/assignment` form, a `status`, and a `requires` array of prerequisite IDs. Reviewed items also carry `planner`, `reviewer`, `input`, `action`, `output`, `check`, and `fallback`. Use repository-relative `paths` for destination ownership and named `resources` for other exclusive claims. The coordinator records dispatches, attempts and outcome digests in the private manifest. The queue lists reviewed assignments whose prerequisites are verified and whose claims fit the available slots.

## Validation

Use Node.js 26.14.0 and npm 11.21.3. Install from the committed lockfile with `npm ci --ignore-scripts --no-audit --no-fund`.

Run `npm run ast-grep:lint` for advisory TypeScript findings and `npm run ast-grep:search` for opt-in searches. Run `npm run ast-grep:partial` and `npm run ast-grep:partial:search` for the opt-in Partial review. Run `npm run ast-grep:check` to validate the rule sets and their tests. The [ast-grep guide](.github/config/ast-grep/README.md) covers enrollment, exclusions and authoring.

Run `npm run type-refinement:check` to validate the Poor AST-Grep routing and synthetic compiler fixtures. Run `npm run type-refinement:review -- --project <tsconfig>` for the opt-in resolved-`any` return advisory on a selected Worker or shared-package project. See the [TypeScript Worker refinement skill](.agents/skills/typescript-worker-refinement/SKILL.md) for the compiler, package and runtime procedures.

```sh
npm run check:product -- cygnus
npm run check:global
```

The product check validates the selected product and its shared workspaces. The global check validates the full workspace. Both run the available workspace `check`, `typecheck`, `build`, and `test` scripts and check relative Markdown links in the included documentation. Root integration directories without a package manifest run conventionally named Node test files. Projects using another runner can supply a `tests/<product>/package.json` with a `test` script. Use local fixtures for these commands and keep any hosted verification separate.

## Merge trains

Open each Worker PR against `migration/<product>` from `feat/<product>/<worker>-migration`. Use `feat(<product>/<worker>): migrating worker code` as the title. Require the **Product migration candidate** job against the current staging base.

Freeze qualified product tips and open promotion PRs to `main` through the global queue. Require **Global migration candidate** against the current `main` base. Tests run against the GitHub PR merge checkout. Record the tested base and head, revalidate when either changes, and verify the merged tree matches the tested candidate. Preserve staging ancestry during promotion and fast-forward staging to the promoted base before admitting the next batch.
