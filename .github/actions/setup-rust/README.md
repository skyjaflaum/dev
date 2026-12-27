# Setup pinned Rust

This composite action installs the exact Rust version from the caller's toolchain file using rustup's minimal profile. It requires a runner with Rustup and Python 3.11 or newer. The caller checks out the repository first. Use the `toolchain` output with `cargo +VERSION` or `rustc +VERSION`.

| Input | Default | Behavior |
| --- | --- | --- |
| `toolchain-file` | `rust-toolchain.toml` | Path relative to the checkout. The channel must be an exact `MAJOR.MINOR.PATCH` version. |
| `targets` | Empty | Comma-separated Rust targets without spaces. |
| `components` | Empty | Comma-separated Rust components without spaces. |

The [fixture caller](../../workflows/migration-pilot.yml) uses only the runner's compiler and public Rust distribution. It has read-only repository access and installs the requested toolchain in the runner's Rustup directory. Compile the fixture locally with `rustup run 1.100.0 rustc --edition=2021 --test ci/pilot/toolchain-smoke.rs -o /tmp/skyaflaum-toolchain-smoke`, then run `/tmp/skyaflaum-toolchain-smoke`.

Skyaflaum modified the [Thrust setup action](https://github.com/aRustyDev/thrust/blob/6449cbaf1950cf1025762067de335fbb2c178b39/.github/actions/setup-rust/action.yml) on December 27, 2026 for the pinned compiler fixture. The modified action and setup script are licensed under the [GNU Affero General Public License version 3](LICENSE). Caching, nextest, and Worker build tools require separate caller qualification.
