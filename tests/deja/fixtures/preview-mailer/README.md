# Deja Preview Mailer fixture

This private fixture preserves the controller-owned Mailer and its two original tests from Status commit `1d04ccca2b7407f7c498922dc1eb4970f8998972`, under `.github/actions/branch-previews/runtime/`. The [MIT license](LICENSE) is the original controller license. The module accepts an injected private execution fence, database and email provider. The fixture supplies mocks and in-memory SQLite. It carries no deployment wrapper, provider binding, recipient configuration or scheduler.

The six [Mailer cases](runtime/preview-mailer.test.fixture.mjs) check fixed templates and recipients, oversized input, inactive or stale execution, quota and provider failures, and the private proxy and inherited lease. The three [boundary cases](runtime/preview-mailer-boundary.test.fixture.mjs) check concurrent reservation, revoked delivery or confirmation authorization, and replay after an ambiguous mock send. The test bytes are unchanged. The `.fixture.mjs` suffix keeps these tests out of ordinary Deja discovery.

Run from this fixture directory with Node 26.14.0 and npm 11.21.3 under a host profile that denies all sockets. On macOS:

```sh
/usr/bin/sandbox-exec -p '(version 1) (allow default) (deny network*)' \
  /usr/bin/env -i PATH="$PATH" LANG=C.UTF-8 npm run test:mock
```

The package has no dependencies to install. The tests use only Node built-ins and the [original module](runtime/preview-mailer.mjs).
