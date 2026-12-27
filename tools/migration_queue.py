#!/usr/bin/env python3
"""Validate a private assignment manifest and list work ready for dispatch."""

import argparse
import json
from collections import Counter
from graphlib import TopologicalSorter
from pathlib import Path, PurePosixPath


def claims(item):
    paths = [PurePosixPath(path) for path in item.get("paths", [])]
    if any(path.is_absolute() or ".." in path.parts or not path.parts for path in paths):
        raise ValueError(f"invalid destination path in {item['id']}")
    return paths, set(item.get("resources", []))


def conflicts(left, right):
    left_paths, left_resources = left
    right_paths, right_resources = right
    return bool(left_resources & right_resources) or any(
        a == b or a in b.parents or b in a.parents for a in left_paths for b in right_paths
    )


def ready_assignments(assignments, slots):
    states = {"planned", "reviewed", "running", "complete", "verified", "blocked", "superseded"}
    by_id = {item["id"]: item for item in assignments}
    if slots < 1 or len(by_id) != len(assignments):
        raise ValueError("positive slot count and unique assignment IDs required")
    graph = {name: item["requires"] for name, item in by_id.items()}
    for name, item in by_id.items():
        parts = name.split("/")
        if len(parts) != 4 or any(not part for part in parts) or item["status"] not in states:
            raise ValueError(f"invalid assignment ID or state: {name}")
        if set(graph[name]) - by_id.keys():
            raise ValueError(f"missing prerequisite: {name}")
        if item["status"] in {"reviewed", "running"}:
            fields = ("planner", "reviewer", "input", "action", "output", "check", "fallback")
            if any(not item.get(field) for field in fields) or item["planner"] == item["reviewer"]:
                raise ValueError(f"incomplete or self-reviewed assignment: {name}")
        if item["status"] in {"running", "complete", "verified"} and any(
            by_id[dependency]["status"] != "verified" for dependency in graph[name]
        ):
            raise ValueError(f"prerequisite is no longer verified: {name}")
    tuple(TopologicalSorter(graph).static_order())

    active = []
    products = Counter()
    for item in assignments:
        if item["status"] == "running":
            claim = claims(item)
            if any(conflicts(claim, other) for other in active):
                raise ValueError("running assignments claim overlapping paths or resources")
            active.append(claim)
            products[item["id"].split("/")[0]] += 1

    dependents = Counter(dep for deps in graph.values() for dep in deps)
    pending = [item for item in assignments if item["status"] == "reviewed" and all(
        by_id[dep]["status"] == "verified" for dep in item["requires"]
    )]
    ready = []
    while pending and len(active) < slots:
        pending.sort(key=lambda item: (
            products[item["id"].split("/")[0]], -dependents[item["id"]], item["id"]
        ))
        item = pending.pop(0)
        claim = claims(item)
        if any(conflicts(claim, other) for other in active):
            continue
        active.append(claim)
        products[item["id"].split("/")[0]] += 1
        ready.append(item["id"])
    return ready


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("manifest", type=Path, help="Local JSON manifest with an assignments array")
    parser.add_argument("--slots", type=int, default=3)
    args = parser.parse_args()
    try:
        manifest = json.loads(args.manifest.read_text())
        print(json.dumps(ready_assignments(manifest["assignments"], args.slots), indent=2))
    except (KeyError, TypeError, ValueError, OSError) as error:
        parser.exit(1, f"{error}\n")


if __name__ == "__main__":
    main()
