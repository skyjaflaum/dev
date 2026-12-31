# Tenjin qualification runner

## Offline Gateway Metrics diagnostics

Run the same check as Worker CI from the repository root with Python 3.11+.

```sh
env -i PATH="$PATH" python3 -B -S -m unittest -v ci.tenjin.metrics.test_diagnostics
```

The required lint job runs these standard-library tests on pull requests, merge groups and pushes to main. They need no account, credentials, SDK, Worker runtime or provider connection.

The [window fixtures](metrics/windows.json) contain elapsed seconds from two Tracking runs. Trace starts and native buckets were projected separately for each role. The first Gateway population matches 17/17. The second must report missing ledger rows 7 and 12 with the Core control intact. Scripts, versions, absolute times, transport and credentials are synthetic or omitted. A passing replay confirms that the diagnostic identifies the gap. Hosted acceptance requires a separate run.

[Diagnostics](metrics/diagnostics.py) compares each bucket with the pinned script, version, provider outcome and trace second. [Receipt review](metrics/settlement.py) verifies the indexed reads against an independent scope and ledger. Keep the [queries](metrics/queries.graphql) and test fixtures free of live identifiers. The collector accepts an injected transport and the reviewer accepts a byte loader, so failures can be reproduced offline.

## Packed Worker qualification

Worker CI selects Linux ARM64 for the Tenjin tracking response-loss and P02 SDK cases. Those jobs install the dedicated Miniflare 5.20261208.1 and workerd 1.20261208.1 toolkit from the retained qualification lock. P02 installs the 89 reviewed Linux ARM64 wheels by exact version and SHA-256 using CPython 3.12.13. The package manifests and wheel hashes come from the zero-NIC witness inputs. [GitHub runner labels](https://docs.github.com/en/actions/reference/runners/github-hosted-runners) · [Python build availability](https://github.com/actions/python-versions/blob/main/versions-manifest.json)

After provisioning, the launcher creates a new Linux network namespace with loopback as its only interface. It drops back to the runner's UID and GID, clears capabilities, prevents privilege escalation, and runs with a fresh environment and a process deadline. If namespace entry or the in-process checks fail, the case fails. It uses the existing verified artifact and readback commands against synthetic inputs.

The launcher captures fixture and verifier output in private scratch and emits only validated count verdicts. It removes that scratch on exit. The reviewed local configuration uses the 2026-12-06 compatibility date and keeps live R2, hosted webhooks, and hosted positive replay disabled. Hosted Cloudflare observation remains a separate qualification step.
