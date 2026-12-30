# Deja controller Branch Preview Dispatcher

![Deploy with Cloudflare status](https://img.shields.io/badge/Deploy%20with%20Cloudflare-local%20fixture-lightgrey)

This Worker evaluates preview selectors against the controller’s flag catalog. The two original tests exercise the distinction between an absent selector (404) and a failed evaluation (503). They also check that a synthetic verification request cannot succeed when the active flag is absent.

After installing the repository’s frozen lock, Product CI discovers this workspace with `npm run check:product -- deja`. The workspace `test` command runs the two original Dispatcher tests. Use `test:original` for the focused invocation.

```sh
npm run test:original --workspace @skyaflaum/deja-branch-preview-dispatcher
```

The tests call the Worker directly with synthetic requests and in-memory flag bindings. Node’s permission mode grants reads only to the test, its runtime and helper, package metadata, and either locked `jose` installation path. Network, child-process, and filesystem-write permissions remain denied. The runtime supports private service authentication. This workspace contains no serving configuration.

The [original entrypoint](upstream/runtime/dispatcher.ts), [tests](upstream/runtime/dispatcher.test.mjs) and [test helper](upstream/src/verify-candidate.mjs) are from Status commit `1d04ccca2b7407f7c498922dc1eb4970f8998972`. The [original component MIT license](LICENSE) applies.
