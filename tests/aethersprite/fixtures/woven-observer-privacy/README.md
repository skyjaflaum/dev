# Original Aethersprite Woven observer tests

These opt-in fixtures preserve the original observer and protected comparison tests from retained cHook0f revision `0ec054d6c192f933a63f0e8e7718d7a6371bcc93`, with the original [MIT notice](LICENSE). The revision records the Woven producer source baseline. The files in this directory cover only synthetic tests of observer clocks, event correlation, bounded memory and suppression of sensitive comparison values.

From the repository root, run both suites with the pinned test Node and a socket-denied local test profile:

```sh
node --test --test-concurrency=1 tests/aethersprite/fixtures/woven-observer-privacy/runtime/*.test.fixture.mjs
```

Both suites launch a local Node child to verify diagnostic output. No test needs database credentials, Cloudflare bindings or a running service. The `.fixture.mjs` suffix keeps the original bytes outside ordinary test discovery.
