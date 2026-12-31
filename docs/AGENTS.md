# Documentation instructions

- Start with the [documentation guide](README.md) and [book contents](src/SUMMARY.md). Find the chapter that owns the fact before editing. Use relative links between chapters and explicit repository URLs for files outside the published book.
- For a chapter or include change, rebuild the book. Inspect the build output for errors even when the command exits successfully. Confirm that each added or moved chapter appears in the navigation and that the changed page and its includes render. Use the [documentation checks](src/ci/documentation-lint.md) for bundle references and Markdown and rendered links.
- When editing a guide under `testing/`, label proposed scenarios and observed results separately. For claims about verification, record the tested revision, harness, and environment. Preserve the guide's synthetic data and disabled-role boundaries.
