# Preview Subscriber Scheduler

The original scheduled Worker leases the current Preview execution and calls the isolated subscriber feature through its private service binding. Dispatch verifies the signed invocation and limits the feature's capabilities. The [original Status controller](https://github.com/aRustyDev/status/blob/1d04ccca2b7407f7c498922dc1eb4970f8998972/.github/actions/branch-previews/runtime/preview-subscriber-scheduler.mjs) and [MIT license](../../LICENSE) cover this source. The Mailer fixture supplies the exact original provider boundary.

With both the Preview Probe Scheduler/Fence and the Mailer fixture present, run from the monorepo root under an all-socket-denied sandbox using Node 26.14.0:

```sh
(
  set -eu
  overlay="$(mktemp -d)"
  trap 'rm -r "$overlay"' EXIT
  mkdir "$overlay/runtime" "$overlay/src"
  controller=workers/deja--preview-probe-scheduler/upstream
  for name in scheduler dispatch dispatch.test; do
    cp "$controller/runtime/preview-subscriber-$name.mjs" "$overlay/runtime/"
  done
  cp "$controller"/runtime/branch-preview-fence.mjs "$controller"/runtime/preview-fence.mjs "$overlay/runtime/"
  cp tests/deja/fixtures/preview-mailer/runtime/preview-mailer.mjs "$overlay/runtime/"
  cp "$controller"/src/execution-fence.mjs "$controller"/src/preview-execution-fence.sql "$overlay/src/"
  cd "$overlay"
  node --permission --allow-fs-read=. --test-isolation=none --test --test-reporter=tap runtime/preview-subscriber-dispatch.test.mjs
)
```

The original cases call the scheduled handler directly and use in-memory SQLite and in-process bindings. They check independent Scheduler and Mailer leases, maintenance drain, and rejection of unsigned or overprivileged calls. Keep this fixture opt-in. No schedule, provider binding or delivery is enabled.
