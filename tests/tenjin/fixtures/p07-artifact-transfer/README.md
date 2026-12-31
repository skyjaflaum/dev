# Tenjin P07 multipart transfer fixture

The original test covers scoped artifact uploads and downloads across Gateway, Core and Transfer. It verifies duplicate completion, abort, interrupted upload recovery, a lost completion reply, claim fencing, generation ordering and access after revocation. It uses synthetic identities, in-memory SQLite and a loopback storage fixture. [Input pins](input-pins.json) · [MIT license](LICENSE)

From the monorepo root, assemble into a new disposable directory. Use Node 26.14.0 in an environment that permits only loopback networking. The assembler verifies each input digest and restores the original module and test layout.

    python3 -B tests/tenjin/fixtures/p07-artifact-transfer/assemble.py "$workdir"
    cd "$workdir"
    node --test tests/p07/artifacts.test.mjs

The stored test uses a fixture suffix and must be explicitly selected. It requires no package install or Cloudflare credentials.
