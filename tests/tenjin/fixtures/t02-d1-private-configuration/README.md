# Tenjin T02 private configuration fixture

These six archived paths preserve the original five `unittest` cases and their exact Python import closure from Tenjin commit `fdf5afc0ed755a925680283030ae3af04acc052a`. All material needed for a replay is in this monorepo; use a disposable scratch directory and copy the four `.fixture` files to the original names shown below. Do not fetch or clone the donor repository. `LICENSE` is the donor's MIT notice.

| Archived path in this monorepo | Restored path in disposable scratch |
| --- | --- |
| `tests/tenjin/fixtures/t02-d1-private-configuration/tests/t02-d1/test_deployed_config.py.fixture` | `tests/t02-d1/test_deployed_config.py` |
| `tests/tenjin/fixtures/t02-d1-private-configuration/scripts/t02-d1/deployed_config.py.fixture` | `scripts/t02-d1/deployed_config.py` |
| `tests/tenjin/fixtures/t02-d1-private-configuration/scripts/t02-d1/runner.py.fixture` | `scripts/t02-d1/runner.py` |
| `tests/tenjin/fixtures/t02-d1-private-configuration/scripts/t02-d1/preflight.py.fixture` | `scripts/t02-d1/preflight.py` |

The five cases are `test_private_graph_and_observability`, `test_opt_in_fault_graph_is_private_and_scoped`, `test_invalid_or_enabled_targets_fail`, `test_names_use_full_database_identity`, and `test_local_caller_targets_private_gateway`. They build synthetic dictionaries and check private Core/Gateway/Fault/caller configuration, identity matching, and rejection of invalid or enabled targets. They do not deploy Workers or invoke provider commands.

From the disposable scratch root, run only this isolated, no-bytecode entry point:

```sh
python3 -B -I -S -m unittest discover -s tests/t02-d1 -p test_deployed_config.py
```

For this packet's replay evidence, run that entry point inside the packet guard that denies outbound networking, filesystem writes, SQLite connection attempts, and child-process creation, and retain its negative guard probes. The test import chain is `test_deployed_config.py` → `deployed_config.py` → `runner.py` → `preflight.py`; only `preflight.inspect_config` is reached. Although the archived `preflight.py` has a separate `prepare` CLI that can use in-memory SQLite, that entry point is not called by these five tests. No SQLite connection or child process is part of this suite's executed path. These guard checks are conditions for this packet's evidence; ordinary local test runs do not require the packet guard.
