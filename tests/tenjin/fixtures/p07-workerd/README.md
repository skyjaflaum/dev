# Original Tenjin P07 Worker transfer fixture

The opt-in fixture preserves the original Tenjin donor `fdf5afc0ed755a925680283030ae3af04acc052a` under its MIT notice. The driver, SDK and loopback byte storage helper retain their exact original contents. Their `.fixture` names keep them outside ordinary discovery.

In an owned mode-0700 scratch parent, run `python3 -IB tests/tenjin/fixtures/p07-workerd/prepare-p07.py /absolute/path/to/scratch/project`. The assembler restores the original tested layout from verified existing #58 Gateway, Core, Transfer and D1 inputs and the supplied original fixture files.

From the assembled project, run the original documented default command `node tests/p07/workerd.mjs` with `MINIFLARE_MODULE` resolved from the pinned Wrangler toolkit and `P07_PYTHON` pointed to an isolated Python 3.12 environment using the included SDK lock. Keep the runtime disconnected and leave `P03_LARGE` unset. The original uses real local Workerd Gateway, Core, Transfer and D1, synthetic authentication and loopback byte storage. It checks upload, listing, downloaded bytes and stock SDK fallback rejection. It does not invoke Export, hosted R2, Webhook or any live service.
