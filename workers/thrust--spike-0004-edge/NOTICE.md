# Source attribution

The original Thrust Spike 0004 README identifies this fixture as AGPL-3.0-only and records the archive import from aRustyDev/plane commit dd575509c4a0227e7a4027ea79c7fa830a0281a5, source tree d85476e4b284bec38d5239673bedf32734371f2d. The Thrust import is documented as issue #55. [Pinned upstream provenance](https://github.com/aRustyDev/thrust/blob/6449cbaf1950cf1025762067de335fbb2c178b39/tools/spike-0004/README.md#provenance)

The Edge source, shared computation and license retain their exact bytes from Thrust commit 6449cbaf1950cf1025762067de335fbb2c178b39. The direct Node tests exercise this retained source with synthetic bindings. [License](LICENSE)

The opt-in Workerd verifier, its local launcher, and both test configuration inputs retain their exact bytes from the same Thrust commit. They live under `tests/workerd/inputs` and run with the existing Worker B workspace.
