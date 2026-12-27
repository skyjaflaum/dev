# Migration CI pilot

Run `python3 -I ci/pilot/check-docs.py` from the repository root to check tracked Markdown links and documentation bundle references. The pilot uses the [Aethersprite docs checker](https://github.com/aRustyDev/cHook0f/blob/3d203b4b9dc1435ff72830118588cab55b270a32/.github/scripts/check-docs.py) with its [MIT notice](LICENSE-aethersprite).

See [Setup pinned Rust](../../.github/actions/setup-rust/README.md) for the compiler fixture. The [pilot workflow](../../.github/workflows/migration-pilot.yml) exercises each job independently. Both jobs use read-only repository access.
