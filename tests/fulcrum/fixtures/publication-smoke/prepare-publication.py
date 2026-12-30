"""Verify and materialize the pinned Fulcrum publication smoke inputs."""

import argparse
from base64 import b64decode
from hashlib import file_digest, sha256
import json
import os
from pathlib import Path, PurePosixPath
import shutil
import stat


FIXTURE = Path(__file__).resolve().parent
REPOSITORY = FIXTURE.parents[3]


def relative_path(value):
    path = PurePosixPath(value)
    if not path.parts or path.is_absolute() or ".." in path.parts or str(path) != value:
        raise ValueError(f"Expected a canonical fixture-relative path: {value}")
    return path


def verified_input(root, spelling, expected):
    path = root / relative_path(spelling)
    if path.resolve() != path or not path.is_file():
        raise ValueError(f"Expected a regular, nonsymlink input: {spelling}")
    data = path.read_bytes()
    if sha256(data).hexdigest() != expected:
        raise ValueError(f"Input digest changed: {spelling}")
    return data


def fixture_inputs(manifest):
    inputs = {}
    for entry in manifest["inputs"]:
        destination = relative_path(entry["destination"])
        source = relative_path(entry["source"])
        if destination in inputs:
            raise ValueError(f"Duplicate donor destination: {destination}")
        if source.parts[:1] == ("original",):
            root = FIXTURE
        elif len(source.parts) > 2 and source.parts[0] == "workers" and source.parts[1].startswith("fulcrum--"):
            root = REPOSITORY
        else:
            raise ValueError(f"Fixture input is outside the staged Fulcrum roles: {source}")
        data = verified_input(root, str(source), entry["sha256"])
        for mirror in entry.get("mirrors", []):
            if not mirror.startswith("workers/fulcrum--"):
                raise ValueError(f"Mirror is outside the staged Fulcrum roles: {mirror}")
            verified_input(REPOSITORY, mirror, entry["sha256"])
        inputs[destination] = data
    return inputs


def verify_cache(root, package_names, lock):
    if root.resolve(strict=True) != root or not root.is_dir():
        raise ValueError("Provide an absolute, canonical directory for the Linux npm cache.")
    packages = json.loads(lock)["packages"]
    missing = []
    for name in package_names:
        integrity = packages[name]["integrity"]
        algorithm, encoded = integrity.split("-", 1)
        if algorithm != "sha512":
            raise ValueError(f"Unsupported lock integrity for {name}")
        pin = b64decode(encoded, validate=True).hex()
        if len(pin) != 128:
            raise ValueError(f"Invalid SHA-512 lock pin for {name}")
        archive = root / "_cacache/content-v2/sha512" / pin[:2] / pin[2:4] / pin[4:]
        if not archive.is_file() or archive.resolve() != archive:
            missing.append(f"{name}@{packages[name]['version']}")
            continue
        with archive.open("rb") as source:
            if file_digest(source, "sha512").hexdigest() != pin:
                raise ValueError(f"Cached archive digest changed for {name}")
    if missing:
        raise ValueError("Missing pinned Linux archives: " + ", ".join(missing))


def materialize(destination, inputs):
    if not destination.is_absolute() or destination.resolve() != destination:
        raise ValueError("Provide a new absolute, canonical output path within private scratch.")
    parent = destination.parent.stat()
    if not stat.S_ISDIR(parent.st_mode) or parent.st_uid != os.getuid() or stat.S_IMODE(parent.st_mode) != 0o700:
        raise ValueError("The output parent must be a caller-owned mode-0700 scratch directory.")
    destination.mkdir(mode=0o700)
    try:
        for relative, data in inputs.items():
            output = destination / relative
            output.parent.mkdir(mode=0o700, parents=True, exist_ok=True)
            with output.open("xb") as file:
                file.write(data)
    except BaseException:
        shutil.rmtree(destination)
        raise


def main():
    os.umask(0o077)
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("destination", type=Path)
    parser.add_argument("--npm-cache", type=Path, help="Verify the complete historical Linux ARM64 cache before copying.")
    args = parser.parse_args()
    manifest = json.loads((FIXTURE / "input-pins.json").read_bytes())
    inputs = fixture_inputs(manifest)
    cache = manifest["linuxArm64Archives"]
    if args.npm_cache is not None:
        verify_cache(args.npm_cache, cache, inputs[PurePosixPath("package-lock.json")])
    materialize(args.destination, inputs)
    print(json.dumps({"donor": manifest["donor"], "verifiedFiles": len(inputs),
                      "verifiedLinuxArm64Archives": len(cache) if args.npm_cache is not None else None}))


if __name__ == "__main__":
    try:
        main()
    except (OSError, ValueError, KeyError) as exc:
        raise SystemExit(str(exc)) from None
