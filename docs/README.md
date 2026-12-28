# Skyaflaum Dev documentation

Run `mdbook build docs` from the repository root with mdBook 0.5.4 and Python 3. The rendered book is under `docs/book/`. Use `mdbook serve docs` to preview changes.

Add chapters under `src/` and list them in [the table of contents](src/SUMMARY.md). Keep relative links to tracked files in the Markdown. The HTML build turns links outside the book into links to the repository on GitHub. Run [documentation lint](src/ci/documentation-lint.md) to check the source links.
