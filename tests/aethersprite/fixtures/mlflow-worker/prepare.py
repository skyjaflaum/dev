"""Reconstruct the original Aethersprite fixture from verified checkout inputs."""
import argparse
from hashlib import sha256
import json
from pathlib import Path
from shutil import rmtree


def prepare(fixture, destination):
    repository = fixture.parents[3]
    manifest = json.loads((fixture / "input-pins.json").read_bytes())
    material = {}
    for relative, pin in manifest["inputs"].items():
        source = repository / pin["source"]
        target = Path(relative)
        if target.is_absolute() or ".." in target.parts:
            raise ValueError("Fixture destination contains an invalid relative path.")
        if source.resolve(strict=True) != source or not source.is_relative_to(repository) or not source.is_file():
            raise ValueError("Fixture input is missing or outside the checkout.")
        data = source.read_bytes()
        if sha256(data).hexdigest() != pin["sha256"]:
            raise ValueError(f"Aethersprite fixture input changed: {pin['source']}")
        material[target] = data

    destination.mkdir(mode=0o700)
    try:
        for relative, data in material.items():
            target = destination / relative
            target.parent.mkdir(parents=True, exist_ok=True)
            target.write_bytes(data)
    except BaseException:
        rmtree(destination)
        raise


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("destination", type=Path, help="New private scratch directory")
    args = parser.parse_args()
    prepare(Path(__file__).resolve().parent, args.destination)
