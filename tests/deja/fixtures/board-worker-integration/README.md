# Deja Board browser fixtures

These two browser suites are opt-in and run separately from ordinary Deja Product CI. The first runs the original 11 Board cases with intercepted status and management responses. The second runs one original integration case through the staged Shared API Worker and disposable D1. Both use synthetic inputs in a local test environment.

## Run locally

Use macOS ARM64, Python 3.12 or later, Node 26.14.0, npm 11.21.3, and the Chromium headless shell revision 1228 selected by Playwright 1.61.1. The Chromium executable must have SHA-256 `11e393326c7d20a7c56641a7c65def33ea9c280da3b0b74cf8563b07989a0ee3`. Provide an existing local Status Git checkout containing commit `1d04ccca2b7407f7c498922dc1eb4970f8998972`, the absolute Chromium path, and one or more populated npm cache roots containing `_cacache`. The caches must collectively hold the pinned lockfile archives; the runner verifies each archive and installs offline.

From the monorepo root, pass absolute physical input paths. Repeat `--npm-cache` for each cache root. The runner reads the selected commit or tree from Git objects. Pass its full ID with `--candidate`, or use the default `HEAD` to replay the current commit.

```sh
python3 -I -B tests/deja/fixtures/board-worker-integration/run.py \
  --status-checkout /absolute/path/to/status \
  --chromium /absolute/path/to/chrome-headless-shell \
  --npm-cache /absolute/path/to/npm-cache \
  --npm-cache /absolute/path/to/second-npm-cache \
  --candidate HEAD
```

The runner checks the pinned donor, fixture blobs, runtime inputs, lockfiles, toolchain, Chromium, and named cases before assembling a fresh workspace under a private temporary directory. It seeds a private npm cache from the supplied caches, runs offline installation without lifecycle scripts, then runs the two Playwright specs separately. Every workload process runs under a Seatbelt profile that allows loopback and denies other network traffic. The runner checks TCP and UDP loopback and verifies denied non-loopback IPv4 and IPv6 before and after the suites. It uses a scrubbed environment and checks process groups before removing scratch files.

The final stdout line is a compact JSON receipt with the candidate tree, toolchain and archive counts, command/process-group checks, exact case results, network checks, and cleanup status. A non-passing or incomplete run exits nonzero. If process cleanup cannot be verified, the receipt identifies retained scratch for manual recovery. Ordinary Deja Product CI runs its existing suite separately.

The fixture uses the donor's MIT-licensed assets and retains the original third-party notice.

[MIT license](LICENSE) · [BetterStatusPage notice](THIRD_PARTY_LICENSE_BetterStatusPage)
