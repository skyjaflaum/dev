# P01 upstream oracle fixture

This copy preserves the original Tenjin P01 oracle source for local fixture replay. It is covered by the repository MIT license in `../../../../LICENSE`.

Run it only from a disposable scratch copy of the repository, using the current hash-locked inputs and a no-NIC environment. Keep any generated files and test state inside that scratch directory, then remove it after verification.

Do not put synthetic secret contents in this README, fixtures, captures, logs, or reports. This fixture documentation does not enable delivery, hosted execution, or production use.

## Private local fixture input

Set `TENJIN_P01_FIXTURE_KEY_FILE` to a private file containing only the synthetic fixture key, with no trailing newline. The generator reads the file as UTF-8 bytes and refuses missing, unreadable, invalid, or empty input before entering `main`. Keep the file outside the repository and use it only in disposable local scratch with no network interface. Keep generated files and test state in that scratch directory and remove them after replay.

See the pinned original P01 guide at [oracle.json](oracle.json) (Git blob `fe5c817e3f8cd8518ba28ebf4f7f5faefc7086`) and the [repository MIT license](../../../../LICENSE). This adaptation does not enable delivery, hosted execution, or production use.
