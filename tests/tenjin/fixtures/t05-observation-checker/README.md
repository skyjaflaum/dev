# Tenjin T05 observation checker

The original Tenjin checker verifies synthetic T05 observation records against a pinned manifest. Its local test checks attempt joins, retry timing, malformed evidence, and redaction. The test fixture finds the receiver-attempt join and leaves independent receiver-attempt proof open.

Run this opt-in test using stock Node in a disposable checkout with network egress denied. The test creates and removes its own temporary files.

```sh
node --test tests/tenjin/fixtures/t05-observation-checker/check-observations.fixture.mjs
```

The test uses a synthetic manifest and logs. Webhook delivery and replay remain disabled.
