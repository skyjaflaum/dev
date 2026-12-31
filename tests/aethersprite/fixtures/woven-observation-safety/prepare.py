"""Materialize only the pinned local inputs for the original opt-in fixture."""

from hashlib import sha256
import json
import os
from pathlib import Path, PurePosixPath
import shutil
import sys


def relative(root, value):
    tail = PurePosixPath(value)
    if not tail.parts or tail.is_absolute() or str(tail) != value or ".." in tail.parts:
        raise ValueError("Invalid relative fixture path.")
    return root.joinpath(tail)


def content(path):
    if path.resolve(strict=True) != path or not path.is_file():
        raise ValueError("Use regular files under canonical parent paths.")
    return path.read_bytes()


def main():
    workspace, output = (Path(arg).absolute() for arg in sys.argv[1:])
    metadata = Path(__file__).absolute().parent
    for path in (workspace, metadata, output.parent):
        if path.resolve(strict=True) != path or not path.is_dir():
            raise ValueError("Use canonical local workspaces and output parent.")
    if output.is_relative_to(workspace):
        raise ValueError("Place the overlay outside the source workspace.")
    pins = json.loads(content(metadata / "input-pins.json"))
    checked = {}
    for row in pins["files"]:
        target = relative(output, row["destination"])
        raw = content(relative(workspace, row["source"]))
        if target in checked or sha256(raw).hexdigest() != row["sha256"]:
            raise ValueError("Fixture input does not match the pinned source.")
        checked[target] = raw
    if len(checked) != 14:
        raise ValueError("The exact module and notice inputs are required.")
    os.umask(0o077)
    output.mkdir(mode=0o700)
    try:
        for target, raw in checked.items():
            target.parent.mkdir(parents=True, exist_ok=True)
            with target.open("xb") as stream:
                stream.write(raw)
    except BaseException:
        shutil.rmtree(output)
        raise


if __name__ == "__main__":
    main()
