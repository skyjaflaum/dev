# Cygnus

Cygnus is an experimental Workers-native, KV v2-compatible secret service. Its documentation describes versioned secret values held in an isolated 1Password vault, with Cloudflare Durable Objects maintaining version pointers and service state. The proposed Worker system includes an external gateway and internal services for identity, secret access, rotation, and audit delivery.

The intended contract covers JWT login, token lookup and revocation, KV v2 put/get/list/delete, version reads, and compare-and-set. The project documentation explicitly excludes OpenBao storage compatibility, seal/unseal, additional auth methods, Transit, and dynamic leases. Those boundaries are part of the current proposal and should not be read as qualification evidence.

Rotation and recovery depend on provider receipts, consumer adoption acknowledgements, and reconciliation of uncertain effects. The source README describes cases that remain blocked for operator reconciliation rather than replaying an uncertain provider action. Treat these as design requirements; the local import does not establish that they are implemented or deployed.

The pinned source README also calls out staging verification still required for real 1Password, Cloudflare Access, recovery, and upstream CLI integration. No deployment or runtime exercise was performed in this documentation migration.

See the imported [initial seam inventory](../../../cygnus/design/initial-seams.md), [Worker specifications](../../../cygnus/design/worker-specifications.md), and [source README](../../../cygnus/source-README.md). These files were staged from public commit `854f2b840b50d712b81111707ab00afe19af8fb8`; the import result records source and output hashes and link rewrites.
