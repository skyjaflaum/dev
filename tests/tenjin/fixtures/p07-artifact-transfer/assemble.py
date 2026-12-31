"""Assemble the original P07 multipart transfer fixture."""

import argparse
from hashlib import sha256
import json
from pathlib import Path
from shutil import rmtree


FIXTURE = Path(__file__).resolve().parent
ROOT = FIXTURE.parents[3]


def assemble(destination):
    pins = json.loads((FIXTURE / "input-pins.json").read_bytes())
    material = {}
    for row in pins["inputs"]:
        source = ROOT / row["source"]
        if source.resolve() != source or not source.is_file():
            raise ValueError(f"Missing regular input {row['source']}")
        contents = source.read_bytes()
        if sha256(contents).hexdigest() != row["sha256"]:
            raise ValueError(f"Input digest changed for {row['source']}")
        target = Path(row["destination"])
        if target.is_absolute() or ".." in target.parts or target in material:
            raise ValueError(f"Invalid destination {target}")
        material[target] = contents

    destination.mkdir(mode=0o700)
    try:
        for name, contents in material.items():
            path = destination / name
            path.parent.mkdir(parents=True, exist_ok=True)
            path.write_bytes(contents)
    except BaseException:
        rmtree(destination)
        raise
    return len(material)


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("destination", type=Path, help="A new disposable directory whose parent already exists")
    args = parser.parse_args()
    print(json.dumps({"verifiedFiles": assemble(args.destination.resolve())}))
