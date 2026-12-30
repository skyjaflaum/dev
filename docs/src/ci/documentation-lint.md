# Documentation lint

The [Documentation workflow](https://github.com/skyjaflaum/dev/blob/main/.github/workflows/documentation-lint.yml) runs on PRs into `main` and `migration/*` and again on `main` after a merge. It checks the entire candidate so a change that deletes a link target can fail even when the PR edits no Markdown.

A `bundle.json` records the inputs to a documentation packet and the artifacts it contains. Run `python3 -I docs/src/ci/check-docs.py` from the repository root to validate bundle references under `docs/`, `diagrams/`, `.agents/plans/`, and `.github/workflows/`. Relative references in `inputs` and `artifacts` must point to tracked files or directories.

Lychee checks links and anchors in the rendered book, root Markdown, Worker READMEs, scoped `AGENTS.md` files, and Markdown under `docs/`, `diagrams/`, `.agents/plans/`, `.agents/skills/`, and `.github/workflows/`. CI checks this repository's GitHub `blob/main` and `tree/main` links against the checked-out commit and reports results in the job summary. The [Lychee configuration](https://github.com/skyjaflaum/dev/blob/main/.github/config/lychee.toml) controls input exclusions and the one-day response cache. To check rendered links locally without network requests, build the book and run Lychee 0.25.0 from the repository root.

```sh
mdbook build docs
lychee --config .github/config/lychee.toml --offline --no-ignore --extensions html \
  --root-dir "$PWD/docs/book" --fallback-extensions html --index-files index.html docs/book
```

## Project enrollment

Bring the shared check into the current product staging candidate before recording product qualification. Per-project enrollment requires a tracked project page or bundle on that branch. Add approved documentation under the mapped roots when the staging branch has none. Put book chapters under `docs/src/<project>/` and list them in `docs/src/SUMMARY.md`. Use `diagrams/<project>/` for repository diagrams.

| Project | Staging branch | Documentation scope | Staging baseline |
| --- | --- | --- | --- |
| Aethersprite | `migration/aethersprite` | `.agents/plans/aethersprite/`, `workers/aethersprite--*/README.md` | Plans and Worker READMEs |
| Civ n | `migration/civn` | `.agents/plans/civn/`, `workers/civn--*/README.md` | Plans and Worker READMEs |
| Cygnus | `migration/cygnus` | `.agents/plans/cygnus/`, `workers/cygnus--*/README.md` | Add approved project documentation when available |
| Fulcrum | `migration/fulcrum` | `.agents/plans/fulcrum/`, `workers/fulcrum--*/README.md` | Plans and Worker READMEs |
| Melange | `migration/melange` | `.agents/plans/melange/`, `workers/melange--*/README.md` | Add approved project documentation when available |
| Pande | `migration/pande` | `.agents/plans/pande/`, `workers/pande--*/README.md` | Add approved project documentation when available |
| Tenjin | `migration/tenjin` | `.agents/plans/tenjin/`, `workers/tenjin--*/README.md` | Worker READMEs |
| GuD | `migration/gud` | `.agents/plans/gud/`, `workers/gud--*/README.md` | Add approved project documentation when available |
| Flarebase | `migration/flarebase` | `.agents/plans/flarebase/`, `workers/flarebase--*/README.md` | Add approved project documentation when available |

The bundle checker and [MIT notice](LICENSE-aethersprite) come from the [staged pilot](https://github.com/skyjaflaum/dev/tree/f9beeafda31f363dc6748b06ef98956128d30784/ci/pilot). Fix a broken link in the candidate that broke it and rerun the lint. The [source inventory](https://github.com/skyjaflaum/dev/blob/99ebbe91dd03f25801cebbdb125bac735c18d655/.github/workflows/source-inventory.md) records the broader workflow migration.
