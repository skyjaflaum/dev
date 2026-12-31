# Tenjin T02 D1 offline lifecycle fixture

This opt-in archive preserves the original donor test and its two file-loaded dependencies from Tenjin donor `fdf5afc0ed755a925680283030ae3af04acc052a` (tree `92953efdd4caf47d61fd0523c497eccee5c3b92b`). The `scripts/t02-d1/` and `tests/t02-d1/` directories preserve the original relative paths directly under this fixture directory. The `.fixture` suffix keeps every archived source outside normal test discovery.

To replay, copy the three `.fixture` files to their original paths at the disposable checkout root, removing only the `.fixture` suffix, then run this command from that root:

```sh
python3 -I -B -m unittest discover -s tests/t02-d1 -p test_lifecycle_simulation.py -v
```

Run it inside the established restricted OS sandbox with network access and filesystem writes denied, and keep the process and SQLite audit guard active. First run and retain separate negative probes for network, file writes, subprocess creation, and SQLite access; confirm each is denied by the guard before the test. The execution work order and original packet guard steps are in `runs/worker-migration-20261227/tenjin-next-donor-search/terra/work-orders.md` (Execution work order).

The test uses a fake in-memory provider. The lifecycle module calls only `preflight.inspect_config`. The preflight command-line interface, SQLite, migrations, real Cloudflare providers, deployed resources, cleanup, and delivery are excluded. This fixture is a control-flow model only.
