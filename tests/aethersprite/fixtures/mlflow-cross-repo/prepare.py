"""Build a disposable donor-shaped overlay from exact local fixture inputs."""

import hashlib
import json
import os
from pathlib import Path, PurePosixPath
import shutil
import sys


def relative(value):
    path = PurePosixPath(value)
    if not path.parts or path.is_absolute() or ".." in path.parts or str(path) != value:
        raise ValueError("Invalid fixture path.")
    return path


def read(root, name):
    path = root.joinpath(relative(name))
    if path.resolve(strict=True) != path or not path.is_file():
        raise ValueError("Invalid fixture input.")
    return path.read_bytes()


def main():
    workspace, tenjin, output = (Path(value).absolute() for value in sys.argv[1:])
    fixture = Path(__file__).absolute().parent
    if any(path.resolve(strict=True) != path or not path.is_dir() for path in (workspace, tenjin, fixture, output.parent)):
        raise ValueError("Use canonical local input and output paths.")
    if any(output == root or output.is_relative_to(root) for root in (workspace, tenjin, fixture)):
        raise ValueError("Use output outside both source workspaces.")
    pins = json.loads(read(fixture, "input-pins.json"))
    contents = {}
    for root, rows in [(fixture, pins["fixtureFiles"]), (workspace, pins["workspaceFiles"]), (tenjin, pins["tenjinFiles"])]:
        for row in rows:
            target = relative(row["destination"])
            data = read(root, row["source"])
            if target in contents or hashlib.sha256(data).hexdigest() != row["sha256"]:
                raise ValueError("Fixture identity mismatch.")
            contents[target] = data
    if len(contents) != 17:
        raise ValueError("Incomplete fixture inputs.")
    os.umask(0o077)
    output.mkdir(mode=0o700)
    try:
        for target, data in contents.items():
            path = output.joinpath(target)
            path.parent.mkdir(parents=True, exist_ok=True)
            with path.open("xb") as stream:
                stream.write(data)
    except BaseException:
        shutil.rmtree(output)
        raise


if __name__ == "__main__":
    main()
