# Deja documentation links

Run `node --test ci/deja/check-doc-links.test.mjs` to verify the link checker with disposable source and generated HTML fixtures. The [pilot workflow](../../.github/workflows/deja-docs-links.yml) runs this command on changes to the checker and its tests.

With the Deja site's inputs and built HTML available, pass both roots to `node ci/deja/check-doc-links.mjs <source-checkout> <built-docs>`. The source checkout needs guides in `docs/src/`. TypeScript files under `apps/` and `packages/` also participate when present. The checker reads local files and verifies links to `docs.betterstatuspage.dev`.

The original build uses the Deja docs package's lockfile and Astro configuration, including the Markdown plugin, pages, guides, and public assets. It generates HTML and the Pagefind index in `docs/dist`. The monorepo pilot verifies the checker with synthetic HTML. A later docs import must provide the admitted site inputs and an output path before adding the full build to CI.

Skyaflaum adapted the [Deja link checker](https://github.com/aRustyDev/status/blob/1d04ccca2b7407f7c498922dc1eb4970f8998972/scripts/check-doc-links.mjs) on 27 December 2026 for explicit roots and local fixture checks. [MIT license](LICENSE) · [BetterStatusPage notice](THIRD_PARTY_LICENSE_BetterStatusPage)
