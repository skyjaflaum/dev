# Tenjin P03 Core operator fixture

This opt-in fixture couples the original P03 reconciliation client to the existing JavaScript Core, Gateway and Transfer Workers. The original client retains its donor bytes and MIT notice. It sends its requests through a test-only in-process transport, using private SQLite state, synthetic storage results and ephemeral fixture keys.

From the repository root, give the runner the absolute path to the Node 26.14.0 executable.

```sh
python3 -IB tests/tenjin/fixtures/p03-core-operator/check.py /absolute/path/to/node
```

The runner checks completion, replay, expiry, scope denial, a missing upload, an uncertain provider result and both private paths through Gateway. It checks the client’s original stdout, redacted HTTP failure and local argument handling. An independent SQLite readback checks the final rows and counts storage calls. The fixture uses subprocess pipes and leaves default Worker test discovery intact.

[Core](../../../../workers/tenjin--core/README.md) · [Gateway](../../../../workers/tenjin--gateway/README.md) · [Transfer](../../../../workers/tenjin--transfer/README.md) · [MIT notice](LICENSE)
