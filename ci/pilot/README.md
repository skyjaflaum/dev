# Migration CI pilot

Run `python3 -I ci/pilot/check-docs.py` from the repository root to check tracked Markdown links and documentation bundle references. The pilot uses the [Aethersprite docs checker](https://github.com/aRustyDev/cHook0f/blob/3d203b4b9dc1435ff72830118588cab55b270a32/.github/scripts/check-docs.py) with its [MIT notice](LICENSE-aethersprite).

See [Setup pinned Rust](../../.github/actions/setup-rust/README.md) for the compiler fixture. The [pilot workflow](../../.github/workflows/migration-pilot.yml) exercises each job independently. Both jobs use read-only repository access.

## Tracked JSON lint

Run `python3 -I ci/pilot/check-json.py` to check tracked monorepo JSON, including lockfiles. The checker runs built-in controls and rejects duplicate object keys, invalid JSON, symlink inputs, and an empty set of files. It skips npm dependency directories. JSONC stays outside this strict JSON check.

The [Thrust JSON lint pilot](../../.github/workflows/thrust-json-lint.yml) runs the same command on JSON changes. Skyaflaum adapted [Thrust's original checker](https://github.com/aRustyDev/thrust/blob/6449cbaf1950cf1025762067de335fbb2c178b39/.github/scripts/check-json.py) on 27 December 2026 for the monorepo's tracked paths and symlink checks. The modified checker and caller are licensed under the [GNU Affero General Public License version 3](../../.github/actions/setup-rust/LICENSE).
