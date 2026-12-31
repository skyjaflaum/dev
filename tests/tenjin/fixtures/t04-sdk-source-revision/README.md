# Tenjin T04 stock SDK source revisions

This opt-in fixture preserves the three original client checks from Tenjin commit `fdf5afc0ed755a925680283030ae3af04acc052a`. With MLflow 3.18.0, the S3 and WASBS parsers omit requested `versionId` values, the mocked S3 download omits the version argument, and the stock repository registry rejects the `hf`, `az`, and `abfs` schemes. The ordinary Core registry suite separately verifies that the Worker rejects revision queries. The joined multipart abort and browser recovery scenarios require separate qualification.

Use a disconnected disposable environment with Python 3.12 and install from the [original SDK lock](../t02-d1-original-witness/scripts/p01/requirements.lock) using a verified offline wheelhouse. The shell below starts in the `t04-sdk-source-revision` fixture directory after the locked SDK is installed in that environment.

```sh
(
  set -eu
  fixture_dir=$(pwd)
  scratch=$(mktemp -d)
  trap 'rm -r -- "$scratch"' EXIT
  mkdir -p "$scratch/tests/t04"
  cp "$fixture_dir/original/tests/t04/test_sdk_source_revision.py.fixture" \
    "$scratch/tests/t04/test_sdk_source_revision.py"
  cd "$scratch"
  MLFLOW_ENABLE_TELEMETRY=false python -B -m unittest discover \
    -s tests/t04 -p 'test_sdk_source_revision.py' -v
)
```

The `.fixture` suffix keeps the original Python test out of ordinary discovery. The test is distributed under its [original MIT license](LICENSE).
