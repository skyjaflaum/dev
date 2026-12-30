"""Validate documentation bundles and their repository-relative references."""

import json
import os
from pathlib import Path, PurePosixPath
import posixpath
import subprocess
from urllib.parse import unquote, urlsplit


DOC_ROOTS = {"docs", "diagrams"}


def is_documentation_bundle(path):
    return path.name == "bundle.json" and (
        path.parts[0] in DOC_ROOTS
        or path.parts[:2] == (".agents", "plans")
        or path.parts[:2] == (".github", "workflows")
    )


def relative_target(document, destination):
    url = urlsplit(destination)
    if url.scheme or url.netloc or not url.path or url.path.startswith("/"):
        return None
    return PurePosixPath(posixpath.normpath(posixpath.join(document.parent.as_posix(), unquote(url.path))))


def main():
    entries = subprocess.check_output(["git", "ls-files", "-z"]).split(b"\0")
    files = {PurePosixPath(os.fsdecode(entry)) for entry in entries if entry}
    targets = files | {parent for path in files for parent in path.parents}
    problems = []
    bundles = 0
    for document in sorted(path for path in files if is_documentation_bundle(path)):
        path = Path(document)
        if path.is_symlink():
            continue
        bundles += 1
        try:
            data = json.loads(path.read_text(encoding="utf-8"))
            if not isinstance(data, dict):
                raise ValueError("bundle must be a JSON object")
            for name in ("inputs", "artifacts"):
                destinations = data.get(name, [])
                if not isinstance(destinations, list) or any(
                    not isinstance(url, str) or not url.strip() for url in destinations
                ):
                    raise ValueError(f"{name} must contain nonempty reference strings")
                for destination in destinations:
                    target = relative_target(document, destination)
                    if target is not None and target not in targets:
                        problems.append(f"{document}: missing {name} reference {destination}")
        except (OSError, ValueError) as error:
            problems.append(f"{document}: {error}")

    print(f"Checked {bundles} documentation bundles.")
    for problem in problems:
        print(problem)
    return 1 if problems else 0


if __name__ == "__main__":
    raise SystemExit(main())
