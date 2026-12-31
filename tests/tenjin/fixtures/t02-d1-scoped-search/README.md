# Tenjin T02 D1 Scoped Search fixture

The opt-in fixture adapts one synthetic page-size query in the original Node driver and preserves the stock MLflow child, binding and credential helpers, migration manifest and SDK lock from Tenjin `fdf5afc0ed755a925680283030ae3af04acc052a` under the original MIT notice. The source files from `tests/` carry a `.fixture` suffix here to stay outside ordinary discovery. The assembler restores their original names and the staged Gateway/Core Worker modules and six SQL files from verified inputs.

The adapted query uses URLSearchParams to serialize the same numeric page size. The input manifest records the adapted driver digest and the original donor digest. The adapted driver requires fresh Workerd, D1 and stock SDK qualification.

Run `python3 -IB tests/tenjin/fixtures/t02-d1-scoped-search/prepare-scoped-search.py /absolute/path/to/scratch/project` under an owned mode-0700 scratch parent. From the assembled tree, run the original workflow command `node tests/t02-d1/scoped-search.mjs`. Set `MINIFLARE_MODULE` to the module resolved from Wrangler 4.170.0 and `PYTHON` to an isolated Python 3.12 executable using the included SDK lock. Stay disconnected except for local loopback.

The driver fixes binding mode to local. Its original fixture-only intermediate Worker delegates to the admitted Core. The SDK child validates the ephemeral IPv4 loopback origin and reads synthetic fixture inputs on stdin. The witness checks atomic grants, event and delivery rollback, scoped public/FTS and SDK search, duplicate handling, grant withdrawal and revocation, and one unsent local pending row. It performs no actual delivery and has no live Webhook binding.
