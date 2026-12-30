#!/usr/bin/env python3
"""Create a private, read-only inventory of Skyaflaum migration sources."""

import argparse
from concurrent.futures import ThreadPoolExecutor
from datetime import datetime, timezone
import json
import os
from pathlib import Path, PurePosixPath
import re
import subprocess
import tempfile


PRODUCTS = {
    "aethersprite": ("aethersprite", "chook0f"),
    "civn": ("civ-n", "hestia", "civn"),
    "cygnus": ("cygnus",),
    "deja": ("deja", "status"),
    "fulcrum": ("fulcrum", "cflag"),
    "mapi": ("mapi",),
    "melange": ("melange", "reba-cf"),
    "pande": ("pande",),
    "tenjin": ("tenjin",),
    "thrust": ("thrust",),
}
WORKER_CONFIG = re.compile(
    r"(?:(?:[^/]+\.)?wrangler(?:\.[^/]+)?\.(?:toml|jsonc?)|cloudflare\.config\.[cm]?[jt]s)"
)
ENTRYPOINT = re.compile(r"(?:^|[,{])\s*[\"']?(?:main|entrypoint)[\"']?\s*[:=]\s*[\"']([^\"'\r\n]+)[\"']", re.M)
PLAN_NAMES = re.compile(r"(?:worker|implementation|roadmap|observability|architecture|specification|runtime|seams|data.flow|decision|tasks?|plans?)", re.I)
SKIP_DIRECTORIES = {".git", "node_modules", ".venv", "target", "dist", "vendor", ".next", ".cache"}
PRIVATE_NAMES = re.compile(r"(?:^\.env(?:\.|$)|^\.dev\.vars(?:\.|$)|(?:^|[._-])credentials?(?:[._-]|$)|\.(?:pem|p12|key)$)", re.I)


def git(root, *arguments):
    return subprocess.run(
        ["git", "--no-optional-locks", "-c", "core.fsmonitor=false", "-C", str(root), *arguments],
        env={**os.environ, "GIT_TERMINAL_PROMPT": "0", "GIT_PAGER": "cat"},
        stdout=subprocess.PIPE,
        stderr=subprocess.PIPE,
        text=True,
        errors="replace",
        timeout=45,
        check=False,
    )


def refs(root):
    result = git(root, "for-each-ref", "--format=%(refname)%09%(objectname)%09%(upstream)", "refs/heads", "refs/remotes/origin", "refs/stash")
    if result.returncode:
        raise RuntimeError("could not enumerate refs")
    return {
        name: {"oid": oid, "upstream": upstream or None}
        for name, oid, upstream in (line.split("\t") for line in result.stdout.splitlines())
    }


def default_ref(root, references):
    result = git(root, "symbolic-ref", "--quiet", "refs/remotes/origin/HEAD")
    head = result.stdout.strip()
    if result.returncode == 0:
        return {"ref": head, "oid": references.get(head, {}).get("oid"), "basis": "cached origin/HEAD"}
    for name in ("main", "master"):
        ref = f"refs/remotes/origin/{name}"
        if ref in references:
            return {"ref": ref, "oid": references[ref]["oid"], "basis": "fallback name, verify remote default"}
    return {"ref": None, "oid": None, "basis": "no cached remote default"}


def compare_heads(root, references, default):
    baseline = default["oid"]
    merged = set()
    if baseline:
        result = git(root, "for-each-ref", f"--merged={baseline}", "--format=%(refname)", "refs/heads")
        if result.returncode:
            raise RuntimeError("could not determine merged branches")
        merged = set(result.stdout.splitlines())
    heads = {}
    for name, details in references.items():
        if not name.startswith("refs/heads/"):
            continue
        counterpart = details["upstream"] or "refs/remotes/origin/" + name.removeprefix("refs/heads/")
        remote = references.get(counterpart, {}).get("oid")
        if name in merged:
            relation = "merged into cached default"
        elif remote == details["oid"]:
            relation = "equals counterpart outside cached default"
        elif remote:
            relation = "differs from counterpart, reconcile from merge base"
        else:
            relation = "local only or uncached counterpart, verify remote"
        comparison = remote or baseline
        merge_base = None
        if comparison and name not in merged:
            result = git(root, "merge-base", details["oid"], comparison)
            if result.returncode == 0:
                merge_base = result.stdout.strip()
                if remote and merge_base == details["oid"] and merge_base != comparison:
                    relation = "behind counterpart, no local-side commits"
                elif remote and merge_base == comparison and merge_base != details["oid"]:
                    relation = "ahead of counterpart"
                elif remote and merge_base not in (comparison, details["oid"]):
                    relation = "diverged from counterpart"
            else:
                relation += "; merge base unavailable"
        heads[name] = {**details, "counterpart_oid": remote, "comparison_oid": comparison, "merge_base": merge_base, "relation": relation}
    return heads


def worktrees(root):
    result = git(root, "worktree", "list", "--porcelain", "-z")
    if result.returncode:
        raise RuntimeError("could not enumerate worktrees")
    records = []
    for block in result.stdout.split("\0\0"):
        values = dict(part.partition(" ")[::2] for part in block.split("\0") if part)
        if "worktree" in values:
            records.append(values)
    return records


def private_path(path):
    return any(PRIVATE_NAMES.search(part) for part in PurePosixPath(path).parts)


def lead_type(path):
    if private_path(path):
        return None
    item = PurePosixPath(path)
    if SKIP_DIRECTORIES.intersection(item.parts):
        return None
    if WORKER_CONFIG.fullmatch(item.name):
        return "worker configuration"
    if item.name == "package.json":
        return "package manifest"
    if item.suffix.lower() == ".md" and ("plans" in item.parts or PLAN_NAMES.search(item.name)):
        return "plan or design document"
    return None


def checkout_status(root):
    result = git(root, "status", "--porcelain=v1", "-z", "--untracked-files=all", "--ignored=matching", "--ignore-submodules=all")
    if result.returncode:
        return {"gap": "checkout unavailable or status failed"}
    fields = iter(result.stdout.split("\0"))
    changes = []
    private_count = 0
    ignored_count = 0
    for field in fields:
        if not field:
            continue
        code, path = field[:2], field[3:]
        previous = next(fields, None) if "R" in code or "C" in code else None
        if private_path(path) or (previous and private_path(previous)):
            private_count += 1
        elif code == "!!":
            ignored_count += 1
            if lead_type(path) or (path.endswith("/") and not SKIP_DIRECTORIES.intersection(PurePosixPath(path).parts)):
                changes.append({"status": code, "path": path})
        else:
            change = {"status": code, "path": path}
            if previous:
                change["previous_path"] = previous
            changes.append(change)
    return {"changes": changes, "redacted_path_count": private_count, "ignored_match_count": ignored_count}


def tree_leads(root, oid, *, entrypoints):
    result = git(root, "ls-tree", "-r", "--name-only", "-z", oid)
    if result.returncode:
        return {"gap": "tree unavailable"}
    leads = []
    for path in result.stdout.split("\0"):
        kind = lead_type(path)
        if kind is None:
            continue
        lead = {"path": path, "kind": kind}
        if entrypoints and kind == "worker configuration":
            size = git(root, "cat-file", "-s", f"{oid}:{path}")
            if size.returncode == 0 and size.stdout.strip().isdigit() and int(size.stdout) <= 65536:
                blob = git(root, "show", f"{oid}:{path}")
                matches = ENTRYPOINT.findall(blob.stdout) if blob.returncode == 0 else []
                lead["relative_entrypoint_candidates"] = [
                    value for value in matches if re.fullmatch(r"(?:\./)?[\w./-]+\.[cm]?[jt]sx?", value) and ".." not in PurePosixPath(value).parts
                ]
        leads.append(lead)
    return {"leads": leads}


def discover_product(workspace, product, aliases):
    root = (workspace / aliases[0]).resolve()
    common = git(root, "rev-parse", "--path-format=absolute", "--git-common-dir")
    if common.returncode:
        return {"checkout": str(root), "gap": "source repository unavailable"}
    references = refs(root)
    default = default_ref(root, references)
    branches = compare_heads(root, references, default)
    checkouts = worktrees(root)
    for record in checkouts:
        checkout = Path(record["worktree"])
        if "bare" in record or "prunable" in record or not checkout.is_dir():
            record["inventory"] = {"gap": "bare, prunable, or absent checkout"}
            continue
        try:
            record["inventory"] = checkout_status(checkout)
        except (OSError, subprocess.TimeoutExpired):
            record["inventory"] = {"gap": "status timed out or checkout unavailable"}
    stashes = git(root, "stash", "list", "--format=%H")
    pins = {oid for record in checkouts if (oid := record.get("HEAD")) and int(oid, 16) != 0}
    if default["oid"]:
        pins.add(default["oid"])
    return {
        "product": product,
        "checkout": str(root),
        "git_common_dir": common.stdout.strip(),
        "default": default,
        "refs": references,
        "branches": branches,
        "worktrees": checkouts,
        "stashes": stashes.stdout.splitlines() if stashes.returncode == 0 else None,
        "tree_leads_by_oid": {oid: tree_leads(root, oid, entrypoints=oid == default["oid"]) for oid in sorted(pins)},
    }


def attributed_roots(roots, depth=3):
    tokens = {
        product: re.compile(r"(?:^|[^a-z0-9])(?:" + "|".join(map(re.escape, aliases)) + r")(?:$|[^a-z0-9])", re.I)
        for product, aliases in PRODUCTS.items()
    }
    results = []
    for root in roots:
        locations = []
        errors = []
        for directory, children, files in os.walk(root, onerror=lambda error: errors.append(error.filename or str(root))):
            path = Path(directory)
            relative = path.relative_to(root)
            scoped_path = PurePosixPath(root.name, *relative.parts).as_posix()
            children[:] = sorted(name for name in children if name not in SKIP_DIRECTORIES and not private_path(name))
            products = sorted(product for product, token in tokens.items() if token.search(scoped_path))
            if products:
                leads = sorted(name for name in files if lead_type(name) or (not private_path(name) and Path(name).suffix.lower() in {".ts", ".js", ".mjs", ".md"}))
                if leads or ".git" in files:
                    locations.append({"path": str(path), "products_by_path_name": products, "candidate_files": leads, "git_pointer": ".git" in files})
            if len(relative.parts) >= depth:
                children[:] = []
        results.append({"root": str(root), "maximum_depth": depth, "locations": locations, "unreadable": errors})
    return results


def inventory(workspace, roots):
    with ThreadPoolExecutor(max_workers=3) as executor:
        tasks = {product: executor.submit(discover_product, workspace, product, aliases) for product, aliases in PRODUCTS.items()}
        products = {}
        for product, task in tasks.items():
            try:
                products[product] = task.result()
            except (OSError, RuntimeError, subprocess.TimeoutExpired) as error:
                products[product] = {"gap": type(error).__name__}
    return {
        "created_utc": datetime.now(timezone.utc).isoformat(),
        "scope": "read-only candidate inventory, no content export or runtime classification",
        "limits": [
            "Remote refs are cached locally and require freshness and default-branch checks.",
            "Tree leads cover default and checked-out commits. Other refs and stashes need follow-up.",
            "Path-name matches in local roots require corroborating repository or Worker evidence.",
            "Ignored directory entries, temporary roots below the depth limit, and unattributed locations require targeted follow-up.",
        ],
        "products": products,
        "local_root_leads": attributed_roots(roots),
    }


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("workspace", type=Path, help="Skyaflaum directory containing the ten source aliases")
    parser.add_argument("--extra-root", action="append", default=[], type=Path, help="additional local scratch root to inventory")
    args = parser.parse_args()
    workspace = args.workspace.resolve(strict=True)
    platform_temp = Path(tempfile.gettempdir()).resolve()
    private_tmp = Path("/private/tmp")
    report_root = private_tmp if private_tmp.is_dir() else platform_temp
    output = Path(tempfile.mkdtemp(prefix="skyaflaum-source-inventory-", dir=report_root)) / "inventory.json"
    extra = [path.resolve() for path in args.extra_root]
    roots = [workspace / name for name in ("worktrees", "runs", ".agents")]
    roots += [workspace.parent, Path.home() / "repos" / "preview-worktrees", Path.home() / ".codex" / "worktrees", report_root, platform_temp]
    report = inventory(workspace, list(dict.fromkeys([*roots, *extra])))
    with os.fdopen(os.open(output, os.O_WRONLY | os.O_CREAT | os.O_EXCL, 0o600), "w") as handle:
        json.dump(report, handle, indent=2)
        handle.write("\n")
    print(output)
    for product, entry in report["products"].items():
        if "gap" in entry:
            print(f"{product}: {entry['gap']}")
            continue
        gaps = sum("gap" in item["inventory"] for item in entry["worktrees"])
        print(f"{product}: {len(entry['worktrees'])} worktrees, {len(entry['branches'])} local branches, {gaps} checkout gaps")


if __name__ == "__main__":
    main()
