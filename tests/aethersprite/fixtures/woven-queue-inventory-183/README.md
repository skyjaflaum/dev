# Aethersprite Woven Queue inventory source projection

Packet `SF-MIG-AETHERSPRITE-WOVEN-QUEUE-INVENTORY-183-20261229-01`; coordinator `/root`; reviewer pending.

This is a source-only, opt-in Queue inventory closure for exact Aethersprite #183. The source base is the actual staging commit `6e96c958b98047ef39f8e8e160499d6f55f9462f`; the prior Woven projection is replayed byte-for-byte and verified at tree `838255640f74b284c5757b5448d1288cd2e4b07e`. The added tree lives only under `tests/aethersprite/fixtures/woven-queue-inventory-183/`. The existing `woven-expanded-smoke` tree remains unchanged and is retained byte-identically.

`source-projection.patch` applies to the pinned #183 commit. `source-archive.tar` contains the complete projected fixture tree. `projection.json` pins the candidate tree, exact changed paths, source identities, digests, and cleanup. `project.py` reproduces the patch and archive in a disposable bare Git index using read-only object alternates.

## Source layout and inputs

`queue/aethersprite/experiments` preserves the original relative paths from the private Aethersprite donor at `0ec054d6c192f933a63f0e8e7718d7a6371bcc93`, including the exact Woven Queue inventory, wrapper, integrated runner, recursively resolved static and explicit dynamic imports, file-read inputs, bundle inputs, SQL, and local support. `queue/tenjin` preserves the 15 Worker/SQL/license inputs from the exact Tenjin commit `de7e56ec3f70a859a1a5a620fa986317d0c319df` and the original T05 inventory, controls, and uncertain-evidence checkers. `input-pins.json` records each source path, destination, Git blob, byte count, and SHA-256, plus the three generated Worker bundle outputs and their pinned source inputs. The queue wrapper's `background.js` is generated from the pinned `background.mjs` during a later local build and is intentionally not a source file in the projection. Both donor MIT notices are present.

The prepared source can be assembled only from clean genuine checkouts with those exact HEADs. The parent coordinator has separately verified reproducible offline checkouts and an offline ARM64 Git executable; those prerequisites do not constitute runtime evidence. The recipe uses a private scratch parent outside both checkouts, does not install packages or run tests, and refuses dirty or mismatched inputs. After independent review, an owner can assemble the pinned source with:

```sh
node tests/aethersprite/fixtures/woven-queue-inventory-183/prepare-joined.mjs \
  --aethersprite-checkout /absolute/path/to/pinned-aethersprite \
  --tenjin-checkout /absolute/path/to/pinned-tenjin \
  --scratch-parent /absolute/path/to/private-scratch
```

The caller owns cleanup of the emitted private source directory. For a later separately authorized offline native qualification, `MLFLOW_QUEUE_INVENTORY` must name a new owner-only file under `/private/tmp`; `MLFLOW_DRAIN_JOURNAL` must be unset.

For the separate offline native qualification, keep all flags exactly: `TENJIN_R2_LIVE=0`, `TENJIN_LOCAL_POSITIVE_REPLAY=0`, `TENJIN_REPLAY_ENABLED=0`, `TENJIN_HOSTED_WEBHOOKS=0`, and `TENJIN_D1_MODE=local`. Use local `/fixture` PostgreSQL and the previously retained 94 offline locked npm archives. Do not invoke the recipe or guest in this source-projection packet.

The native checker is expected to establish four publications, five attempts, four local batch ACKs, one retry, one repair, two effects, two open sender outcomes, and zero unmatched attempts, with three independent cleanup/runner/journal signals. These are expected assertions only; this packet establishes no historical or current execution. First-hosted-use and Prototype-exit Cloudflare Logs, Traces, and Metrics readbacks remain required for serving Workers. Preserve disabled-role negative proofs and the Cygnus OBS-v1 hold.
