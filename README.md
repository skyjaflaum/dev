# Skyaflaum development monorepo

This repository contains Skyaflaum’s TypeScript and JavaScript Cloudflare Workers, their local tests, and their implementation plans. Deployment is managed by `aRustyDev/platform`.

## Layout

| Path | Content |
| --- | --- |
| `workers/<product>--<worker>/` | Worker source, configuration, local tests, docs and README. For a plans-only Worker the README records its implementation status and links to its plans. |
| `packages/` | Shared workspace dependencies with a designated owner. |
| `tests/<product>/` and `tests/shared/` | Product and shared integration scenarios, participating Workers, and fixture requirements. |
| `.agents/plans/<product>/<worker>/` | Worker-specific plans and their supporting material. |
| [`docs/`](docs/README.md) | The mdBook for repository CI and TypeScript tooling. |

## Validation

Use Node.js 26.14.0 and npm 11.21.3. Install from the committed lockfile with `npm ci --ignore-scripts --no-audit --no-fund`.

Run `npm run ast-grep:lint` for advisory TypeScript findings and `npm run ast-grep:search` for opt-in searches. Run `npm run ast-grep:partial` and `npm run ast-grep:partial:search` for the opt-in Partial review. Run `npm run ast-grep:check` to validate the rule sets and their tests. The [ast-grep guide](.github/config/ast-grep/README.md) covers enrollment, exclusions and authoring.

Run `npm run type-refinement:check` to validate the Poor AST-Grep routing and synthetic compiler fixtures. Run `npm run type-refinement:review -- --project <tsconfig>` for the opt-in resolved-`any` return advisory on a selected Worker or shared-package project. See the [TypeScript refinement guide](docs/src/ast-grep/typescript/index.md) for the assessment categories.

```sh
npm run check:product -- cygnus
npm run check:global
```

The product check validates the selected product and its shared workspaces. The global check validates the full workspace. Both run the available workspace `check`, `typecheck`, `build`, and `test` scripts and check relative Markdown links in the included documentation. Root integration directories without a package manifest run conventionally named Node test files. Projects using another runner can supply a `tests/<product>/package.json` with a `test` script. Use local fixtures for these commands and keep any hosted verification separate.

## Merge trains

Worker migrations qualify on `migration/<product>` through the **Product migration candidate** check. Qualified product tips enter the global queue for promotion to `main` through **Global migration candidate**. Both checks run on the GitHub merge candidate. The [Worker CI guide](.github/workflows/README.md) explains the jobs and where their results appear.
