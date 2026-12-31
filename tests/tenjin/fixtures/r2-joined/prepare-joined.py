"""Materialize the exact opt-in joined R2 fixture using existing staged source."""

import argparse
from hashlib import sha256
import json
import os
from pathlib import Path, PurePosixPath
import shutil
import stat


FIXTURE = Path(__file__).resolve().parent
REPOSITORY = FIXTURE.parents[3]


def relative(name):
    path = PurePosixPath(name)
    if not path.parts or path.is_absolute() or ".." in path.parts or str(path) != name:
        raise ValueError(f"Invalid fixture path: {name}")
    return path


def read_pinned(name, expected):
    path = REPOSITORY / relative(name)
    if path.resolve() != path or not path.is_file():
        raise ValueError(f"Expected regular fixture input: {name}")
    content = path.read_bytes()
    if sha256(content).hexdigest() != expected:
        raise ValueError(f"Fixture input digest changed: {name}")
    return content


def assemble(destination):
    inputs = json.loads((FIXTURE / "input-pins.json").read_bytes())["inputs"]
    material = {}
    own_prefix = FIXTURE.relative_to(REPOSITORY).as_posix() + "/"
    allowed_workers = tuple(f"workers/tenjin--{worker}/" for worker in ("core", "gateway", "transfer", "r2-storage-fixture"))
    for entry in inputs:
        source, target, digest = entry["source"], relative(entry["destination"]), entry["sha256"]
        if target in material or not source.startswith((own_prefix, *allowed_workers)):
            raise ValueError(f"Unexpected source or duplicate destination: {source}")
        material[target] = read_pinned(source, digest)
        for mirror in entry.get("mirrors", []):
            if not mirror.startswith(allowed_workers):
                raise ValueError(f"Unexpected runtime mirror: {mirror}")
            read_pinned(mirror, digest)

    if not destination.is_absolute() or destination.resolve() != destination:
        raise ValueError("Use an absolute, canonical destination in private scratch.")
    parent = destination.parent.stat()
    if parent.st_uid != os.getuid() or stat.S_IMODE(parent.st_mode) != 0o700:
        raise ValueError("The destination parent must be an owned mode-0700 directory.")
    destination.mkdir(mode=0o700)
    try:
        for name, contents in material.items():
            path = destination / name
            path.parent.mkdir(parents=True, exist_ok=True)
            with path.open("xb") as stream:
                stream.write(contents)
    except BaseException:
        shutil.rmtree(destination)
        raise
    return len(material)


def main():
    os.umask(0o077)
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("destination", type=Path)
    args = parser.parse_args()
    print(json.dumps({"verifiedFiles": assemble(args.destination)}))


if __name__ == "__main__":
    main()
