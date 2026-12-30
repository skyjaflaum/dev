# Configured Registry Runner fixture

- `run-configured.mjs` is the local harness. The retained `smoke.mjs` is source evidence. Keep the original hosted config outside this harness.
- Before running the configured guest witness, use its reviewed custody manifest and verify the sealed guest, AMD64 runner image, sidecar index and selected child, and the Docker socket proxy restrictions. Keep toolchain and vendor inputs read-only. Use independent Docker state and events to verify a denial started no Container.
- Scope evidence to Civ n Transfer and Runner at PoC. Preserve the S5 Runner hold and keep the hosted path disabled. Report the result and cleanup through the assigned OBS-v1 handoff.
