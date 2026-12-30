"""Assemble the original opt-in transport ledger fixture from pinned source."""

import argparse
from hashlib import sha256
import json
import os
from pathlib import Path, PurePosixPath
import shutil
import stat


def relative(value):
    path = PurePosixPath(value)
    if path.is_absolute() or not path.parts or ".." in path.parts or str(path) != value:
        raise ValueError(f"Invalid fixture path: {value}")
    return path


def assemble(tenjin, aethersprite, destination):
    checkout = {"tenjin": tenjin, "aethersprite": aethersprite}
    fixture = Path(__file__).resolve().parent
    if fixture != tenjin / "tests/tenjin/fixtures/t05-transport-ledgers":
        raise ValueError("The assembler must belong to the supplied Tenjin input.")
    inputs = json.loads((fixture / "input-pins.json").read_bytes())["inputs"]
    material = {}
    for entry in inputs:
        product = entry["product"]
        source = checkout[product] / relative(entry["source"])
        target = relative(product) / relative(entry["destination"])
        if source.resolve() != source or not source.is_file() or source.stat().st_mode & 0o111:
            raise ValueError(f"Expected regular non-executable input: {entry['source']}")
        content = source.read_bytes()
        if sha256(content).hexdigest() != entry["sha256"] or entry["mode"] != "100644" or target in material:
            raise ValueError(f"Unexpected fixture input: {entry['source']}")
        material[target] = content
    if not destination.is_absolute() or destination.resolve() != destination:
        raise ValueError("Use an absolute, canonical scratch destination.")
    parent = destination.parent.stat()
    if parent.st_uid != os.getuid() or stat.S_IMODE(parent.st_mode) != 0o700:
        raise ValueError("The destination parent must be owned and mode 0700.")
    destination.mkdir(mode=0o700)
    try:
        for relative_path, content in material.items():
            path = destination / relative_path
            path.parent.mkdir(parents=True, exist_ok=True)
            with path.open("xb") as output:
                output.write(content)
    except BaseException:
        shutil.rmtree(destination)
        raise
    return len(material)


if __name__ == "__main__":
    os.umask(0o077)
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("tenjin", type=Path)
    parser.add_argument("aethersprite", type=Path)
    parser.add_argument("destination", type=Path)
    args = parser.parse_args()
    print(json.dumps({"verifiedFiles": assemble(args.tenjin, args.aethersprite, args.destination)}))
