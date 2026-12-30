# Aethersprite joined PostgreSQL fixture

Run the original Producer, Queue dispatch, and scheduled repair smoke suite against the pinned Worker files in this checkout. The fixture starts disposable PostgreSQL databases on loopback, uses a synthetic signer and HTTPS receiver, and independently verifies the persisted effects.

Use a disposable Linux ARM64 guest with a single loopback interface, an unprivileged user, Node 26.14.0, PostgreSQL 16.14, OpenSSL, and GNU coreutils. Reserve loopback port `55432` for this run. Supply the verified offline npm cache for the original fixture lockfile and the PostgreSQL bin directory. For an extracted PostgreSQL distribution, set `LD_LIBRARY_PATH` to the matching libraries before running the command. The guest supervisor should verify shutdown and remove its disposable disk and any owned process groups on interruption.

```sh
AETHERSPRITE_FIXTURE_PG_BIN=/path/to/postgresql/16/bin \
  AETHERSPRITE_FIXTURE_NPM_CACHE=/path/to/offline/npm-cache \
  sh tests/aethersprite/fixtures/producer-background-postgres/run-joined.sh
```

The runner verifies the pinned Worker and fixture inputs, copies the npm cache into owned scratch, installs from the original lockfile with lifecycle scripts disabled, and runs the original Wrangler dry build. The original four assertion groups exercise scoped admission and atomic rollback, byte-exact Queue delivery and duplicate handling, Cron repair after a lost hint and acknowledgment, and recovery from an unavailable pinned signing version. The proof includes five passing TAP entries and a database count of three succeeded attempts, zero rolled-back events, three published outbox rows and three receiver effects.

The runner reports the failing phase and removes its scratch after the fixture database stops. If stop fails, use the reported path to verify and recover the owned database before discarding the guest. The original fixtures and notice are retained under `original/`. The original `check-readback.mjs` is included because the dry-build configuration imports its validator during module linking. The dry build does not invoke its hosted readback command. The opt-in preparer restores their original filenames only in temporary scratch. See [input pins](input-pins.json) and the [original MIT notice](original/LICENSE).
