# Skyaflaum Dev documentation

Run `mdbook build docs` from the repository root with mdBook 0.5.4. The rendered book is under `docs/book/`. Use `mdbook serve docs` to preview changes.

Add chapters under `src/` and list them in [the table of contents](src/SUMMARY.md). Use relative links between chapters and explicit GitHub links for repository files outside the book. Run [documentation lint](src/ci/documentation-lint.md) to check the source and rendered links.

The [architecture pilot](src/documentation-pilot.md) keeps editable Mermaid beside the chapters and pre-rendered SVGs under `src/assets/diagrams/`. When changing an included figure, update the Mermaid and SVG together. Keep the accessible title, description, and adjacent text explanation. mdBook serves the checked-in SVG directly.
