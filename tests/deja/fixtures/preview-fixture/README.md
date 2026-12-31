# Deja Preview Fixture

Run the original fixture on Node.js 26.14.0 from the repository root with sockets denied.

```sh
node --test tests/deja/fixtures/preview-fixture/preview.fixture.mjs
```

The original test calls the fixture handler directly with an in-memory SQLite database and synthetic inputs. It checks the isolated monitor control row, hashed and deduplicated Actions receipts, and deterministic synthetic CAS and OAuth responses. The fixture has no package installation, service binding or serving setup.

The original Worker, SQL schema, and assertions come from Status commit `1d04ccca2b7407f7c498922dc1eb4970f8998972`. The [original MIT license](LICENSE) accompanies the fixture. The test filename keeps it opt-in under Deja’s recursive test discovery.
