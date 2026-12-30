#!/usr/bin/env python3
"""Run the two pinned Board Playwright suites in a disposable local workspace."""

from __future__ import annotations

import argparse
import base64
from hashlib import sha1, sha256, sha512
import json
import os
from pathlib import Path, PurePosixPath
import platform
import re
import shutil
import signal
import subprocess
import sys
import tarfile
import tempfile
import time
from io import BytesIO


ROOT = Path(__file__).resolve().parents[4]
FIXTURE = "tests/deja/fixtures/board-worker-integration"
STATUS_PIN = "1d04ccca2b7407f7c498922dc1eb4970f8998972"
ASSETS = (
    "tsconfig.base.json",
    "apps/board/index.html",
    "apps/board/package.json",
    "apps/board/src/main.tsx",
    "apps/board/src/style.css",
    "apps/board/tsconfig.json",
    "apps/board/vite.config.ts",
)
FIXTURE_PINS = {
    "LICENSE": "39577371b4a9c6d7ba2e056ccf7a89a29d488134",
    "THIRD_PARTY_LICENSE_BetterStatusPage": "41a6246c99c05f5b76f655c66036a7cca8c13d49",
    "package.json": "d90ebb59fee2cc6209aa8cc3d035ed62456998f4",
    "package-lock.json": "e0f5f78b62857478d6fb1c7df9ae43b67604a511",
    "playwright.config.ts": "131917015626244eee778752a8653300918f0988",
    "board.spec.fixture.ts": "3cc2d9fb94a3bedcb224a37cc4ea352b15a2035f",
    "worker-integration.spec.fixture.ts": "b186f85156529af8a38fc00003f20feb81c43b76",
}
RUNTIME = {
    "apps/worker/src": "12747fcb279820f7fe630039e74282adcaee7605",
    "apps/worker/migrations": "e93432922df94886c04aa41a075f2388aa5400eb",
    "apps/probe/src/http-monitor.ts": "20412f2798c60b5100a0e6a1af92b93bb1fa0d3d",
    "apps/api/src/workers/assertionRules.ts": "08171f1a49f696a78b9b034f55df700e8eca114e",
}
BOARD_LOCK_SHA256 = "5587698407cf609d94a987e74feefc7813a7abf259f502fd38e250140bb37460"
PLAYWRIGHT_BROWSERS_SHA256 = "ee39bc924bc3d1bd895626c2910f1292d109bbfeeb5abd113acb45e1951cc942"
WORKERD_SHA256 = "2bf0fc157a12d322fae53f64f11fec30d045f5edd5462324586b8a7ec109a3a7"
CHROMIUM_REVISION = 1228
CHROMIUM_SHA256 = "11e393326c7d20a7c56641a7c65def33ea9c280da3b0b74cf8563b07989a0ee3"
PROFILE = '''(version 1)
(allow default)
(deny network*)
(allow network-bind (local ip "localhost:*"))
(allow network-inbound (local ip "localhost:*"))
(allow network-outbound (remote ip "localhost:*"))
'''
PROBE = '''"""Verify positive TCP and UDP loopback and OS-denied non-loopback in both families."""
import errno
import json
import socket


results = {}
for family, local, denied in ((socket.AF_INET, '127.0.0.1', '192.0.2.99'),
                              (socket.AF_INET6, '::1', '2001:db8::99')):
    with socket.socket(family, socket.SOCK_STREAM) as listener:
        listener.settimeout(2)
        listener.bind((local, 0))
        listener.listen(1)
        with socket.socket(family, socket.SOCK_STREAM) as client:
            client.settimeout(2)
            client.connect(listener.getsockname())
            accepted, _ = listener.accept()
            with accepted:
                accepted.settimeout(2)
                client.sendall(b'x')
                assert accepted.recv(1) == b'x'
    with socket.socket(family, socket.SOCK_DGRAM) as receiver, socket.socket(family, socket.SOCK_DGRAM) as sender:
        receiver.settimeout(2)
        receiver.bind((local, 0))
        sender.sendto(b'x', receiver.getsockname())
        assert receiver.recv(1) == b'x'
    result = {}
    for protocol in (socket.SOCK_STREAM, socket.SOCK_DGRAM):
        with socket.socket(family, protocol) as probe:
            probe.settimeout(2)
            status = probe.connect_ex((denied, 9))
            assert status in (errno.EPERM, errno.EACCES)
            result[protocol.name] = errno.errorcode[status]
    results[family.name] = dict(tcp_loopback=True, udp_loopback=True, non_loopback=result)
print(json.dumps(results))
'''
WORKER_CASE = "signed-in operator publishes an incident through the real Worker and D1"
BOARD_CASES = (
    "reader sees status and cannot open management",
    "operator drafts and publishes an incident",
    "operator schedules planned maintenance for a service",
    "an Access 401 offers sign-in in a separate tab without losing an unsaved draft",
    "an Access 401 on initial load offers sign-in without showing an endless loading state",
    "a concurrent incident change preserves the unsaved update and sends the original version",
    "incident creation preserves a failed draft and clears it after a successful write even if refresh fails",
    "successful service, check and maintenance creation clear their forms",
    "saving incident details does not erase a separately drafted timeline update",
    "component, maintenance and check drafts retain their original versions after refresh",
    "a create form cannot be edited while its save is in flight",
)
ANSI = re.compile(r"\x1b\[[0-?]*[ -/]*[@-~]")


class RunnerError(Exception):
    def __init__(self, phase: str):
        super().__init__(phase)
        self.phase = phase


class StopRequested(Exception):
    pass


stop_signal: int | None = None
waiting_for_child = False


def check_stop() -> None:
    if stop_signal is not None:
        raise StopRequested(str(stop_signal))


def digest(raw: bytes, algorithm: str = "sha256") -> str:
    return {"sha1": sha1, "sha256": sha256, "sha512": sha512}[algorithm](raw).hexdigest()


def git(repo: Path, *args: str, timeout: int = 30) -> bytes:
    env = {
        "GIT_OPTIONAL_LOCKS": "0",
        "GIT_TERMINAL_PROMPT": "0",
        "GIT_NO_LAZY_FETCH": "1",
        "GIT_NO_REPLACE_OBJECTS": "1",
        "GIT_ALLOW_PROTOCOL": "",
        "GIT_CONFIG_NOSYSTEM": "1",
        "GIT_CONFIG_GLOBAL": os.devnull,
        "PATH": os.environ.get("PATH", "/usr/bin:/bin"),
    }
    try:
        result = subprocess.run(
            ["/usr/bin/git", "-C", str(repo), *args],
            stdin=subprocess.DEVNULL,
            stdout=subprocess.PIPE,
            stderr=subprocess.DEVNULL,
            env=env,
            timeout=timeout,
            check=False,
        )
    except (OSError, subprocess.SubprocessError) as error:
        raise RunnerError("git_read") from error
    if result.returncode != 0:
        raise RunnerError("git_read")
    return result.stdout


def rev(repo: Path, ref: str) -> str:
    return git(repo, "rev-parse", "--verify", ref).decode("ascii").strip()


def blob(repo: Path, tree: str, path: str, expected: str) -> bytes:
    record = git(repo, "ls-tree", tree, "--", path).decode("utf-8").strip()
    fields = record.split("\t", 1)[0].split()
    if len(fields) != 3 or fields[0] != "100644" or fields[1] != "blob" or fields[2] != expected:
        raise RunnerError("candidate_blob")
    return git(repo, "show", f"{tree}:{path}")


def safe_absolute(value: str, name: str, directory: bool | None = None) -> Path:
    path = Path(value)
    if not path.is_absolute():
        raise RunnerError(f"{name}_not_absolute")
    try:
        resolved = path.resolve(strict=True)
    except OSError as error:
        raise RunnerError(f"{name}_missing") from error
    if path.is_symlink():
        raise RunnerError(f"{name}_symlink")
    if directory is True and not resolved.is_dir():
        raise RunnerError(f"{name}_not_directory")
    if directory is False and not resolved.is_file():
        raise RunnerError(f"{name}_not_file")
    return resolved


def validate_inputs(args: argparse.Namespace) -> dict[str, object]:
    if sys.platform != "darwin" or platform.machine() != "arm64":
        raise RunnerError("platform")
    if sys.version_info < (3, 12):
        raise RunnerError("python_version")

    status = safe_absolute(args.status_checkout, "status_checkout", True)
    chromium = safe_absolute(args.chromium, "chromium", False)
    if os.access(chromium, os.X_OK) is False or digest(chromium.read_bytes()) != CHROMIUM_SHA256:
        raise RunnerError("chromium_pin")

    caches = []
    for value in args.npm_cache:
        cache = safe_absolute(value, "npm_cache", True)
        cacache = cache / "_cacache"
        if cacache.is_symlink() or not cacache.is_dir():
            raise RunnerError("npm_cache_layout")
        caches.append(cache)
    if len(set(caches)) != len(caches):
        raise RunnerError("npm_cache_duplicate")

    sandbox = "/usr/bin/sandbox-exec"
    node = shutil.which("node")
    npm = shutil.which("npm")
    if not os.access(sandbox, os.X_OK) or not node or not npm:
        raise RunnerError("tool_path")

    candidate = args.candidate
    if not candidate or candidate.startswith("-") or "\x00" in candidate:
        raise RunnerError("candidate_argument")
    tree = rev(ROOT, f"{candidate}^{{tree}}")
    if not re.fullmatch(r"[0-9a-f]{40}", tree):
        raise RunnerError("candidate_tree")

    if rev(status, f"{STATUS_PIN}^{{commit}}") != STATUS_PIN:
        raise RunnerError("status_pin")
    fixture_paths = {
        name: f"{FIXTURE}/{name}" for name in FIXTURE_PINS
    }
    fixture_bytes = {
        name: blob(ROOT, tree, path, FIXTURE_PINS[name]) for name, path in fixture_paths.items()
    }
    if digest(fixture_bytes["package-lock.json"]) != BOARD_LOCK_SHA256:
        raise RunnerError("board_lock_pin")
    lock = json.loads(fixture_bytes["package-lock.json"])
    packages = lock.get("packages")
    if not isinstance(packages, dict) or len(packages) != 214:
        raise RunnerError("board_lock_records")
    if packages.get("node_modules/@playwright/test", {}).get("version") != "1.61.1":
        raise RunnerError("playwright_pin")

    names = tuple(re.findall(r"(?m)^test\('([^']+)'", fixture_bytes["board.spec.fixture.ts"].decode()))
    worker_names = tuple(re.findall(r"(?m)^test\('([^']+)'", fixture_bytes["worker-integration.spec.fixture.ts"].decode()))
    if names != BOARD_CASES or worker_names != (WORKER_CASE,):
        raise RunnerError("case_names")

    runtime_paths = {}
    runtime_root = "workers/deja--shared-api/upstream"
    for path, expected in RUNTIME.items():
        full = f"{runtime_root}/{path}"
        if rev(ROOT, f"{tree}:{full}") != expected:
            raise RunnerError("runtime_pin")
        if path.endswith("/migrations"):
            migrations = git(ROOT, "ls-tree", "-r", "--name-only", tree, "--", full).decode().splitlines()
            if len(migrations) != 25 or any(not item.endswith(".sql") for item in migrations):
                raise RunnerError("migration_count")
        runtime_paths[path] = full

    return {
        "candidate": candidate,
        "tree": tree,
        "status": status,
        "chromium": chromium,
        "caches": caches,
        "sandbox": Path(sandbox).resolve(),
        "node": Path(node).resolve(),
        "npm": Path(npm).resolve(),
        "fixture_bytes": fixture_bytes,
        "fixture_paths": fixture_paths,
        "runtime_paths": runtime_paths,
        "packages": packages,
    }


def archive_bytes(repo: Path, treeish: str, paths: tuple[str, ...]) -> bytes:
    return git(repo, "archive", "--format=tar", treeish, *paths, timeout=90)


def safe_extract(raw: bytes, destination: Path, expected_files: set[str]) -> None:
    expected_dirs = set()
    for name in expected_files:
        parent = PurePosixPath(name).parent
        while str(parent) != ".":
            expected_dirs.add(parent.as_posix())
            parent = parent.parent
    try:
        with tarfile.open(fileobj=BytesIO(raw), mode="r:") as archive:
            members = archive.getmembers()
            files = set()
            for member in members:
                path = PurePosixPath(member.name)
                if path.is_absolute() or ".." in path.parts or "\\" in member.name:
                    raise RunnerError("archive_path")
                if member.isdir():
                    if member.name.rstrip("/") not in expected_dirs:
                        raise RunnerError("archive_directory")
                elif member.isfile() and not member.issym() and not member.islnk():
                    if member.name not in expected_files:
                        raise RunnerError("archive_file")
                    files.add(member.name)
                else:
                    raise RunnerError("archive_member_type")
            if files != expected_files:
                raise RunnerError("archive_file_set")
            archive.extractall(destination, members=members, filter="data")
    except (OSError, tarfile.TarError) as error:
        raise RunnerError("archive_extract") from error


def assemble_workspace(inputs: dict[str, object], scratch: Path) -> tuple[Path, int]:
    status = inputs["status"]
    tree = inputs["tree"]
    fixture_paths = inputs["fixture_paths"]
    runtime_paths = inputs["runtime_paths"]
    fixture_bytes = inputs["fixture_bytes"]
    packages = inputs["packages"]
    source = scratch / "workspace"
    candidate = scratch / "candidate"
    source.mkdir(mode=0o700)
    candidate.mkdir(mode=0o700)

    source_expected = set(ASSETS)
    donor_archive = archive_bytes(status, STATUS_PIN, ASSETS)
    safe_extract(donor_archive, source, source_expected)

    candidate_files = {fixture_paths[name] for name in FIXTURE_PINS}
    candidate_files.update(
        git(ROOT, "ls-tree", "-r", "--name-only", tree, "--", full).decode().strip()
        for full in runtime_paths.values()
        if full.endswith(".ts")
    )
    for path in runtime_paths.values():
        if path.endswith("/src") or path.endswith("/migrations"):
            candidate_files.update(git(ROOT, "ls-tree", "-r", "--name-only", tree, "--", path).decode().splitlines())
    stage_archive = archive_bytes(ROOT, tree, tuple(sorted(candidate_files)))
    safe_extract(stage_archive, candidate, candidate_files)

    for name in FIXTURE_PINS:
        path = fixture_paths[name]
        if (candidate / path).read_bytes() != fixture_bytes[name]:
            raise RunnerError("fixture_archive_readback")

    board = source / "apps/board"
    tests = board / "tests"
    tests.mkdir(parents=True, mode=0o700)
    shutil.copyfile(candidate / fixture_paths["package.json"], source / "package.json")
    shutil.copyfile(candidate / fixture_paths["package-lock.json"], source / "package-lock.json")
    shutil.copyfile(candidate / fixture_paths["playwright.config.ts"], board / "playwright.config.ts")
    shutil.copyfile(candidate / fixture_paths["board.spec.fixture.ts"], tests / "board.spec.ts")
    shutil.copyfile(candidate / fixture_paths["worker-integration.spec.fixture.ts"], tests / "worker-integration.spec.ts")

    staged = candidate / "workers/deja--shared-api/upstream"
    for path, destination in (
        ("apps/worker/src", source / "apps/worker/src"),
        ("apps/worker/migrations", source / "apps/worker/migrations"),
    ):
        shutil.copytree(staged / path, destination, symlinks=False)
    (source / "apps/probe/src").mkdir(parents=True, mode=0o700)
    (source / "apps/api/src/workers").mkdir(parents=True, mode=0o700)
    shutil.copyfile(staged / "apps/probe/src/http-monitor.ts", source / "apps/probe/src/http-monitor.ts")
    shutil.copyfile(staged / "apps/api/src/workers/assertionRules.ts", source / "apps/api/src/workers/assertionRules.ts")

    if fixture_bytes["package-lock.json"] != (source / "package-lock.json").read_bytes():
        raise RunnerError("lock_copy")
    return source, len(packages)


def cache_location(key: str) -> Path:
    return Path(key[:2], key[2:4], key[4:])


def allowed_for(row: dict[str, object], os_name: str, cpu: str) -> bool:
    for key, value in (("os", os_name), ("cpu", cpu)):
        values = row.get(key, [])
        if not values:
            continue
        if not isinstance(values, list):
            raise RunnerError("lock_platform_shape")
        positive = [item for item in values if isinstance(item, str) and not item.startswith("!")]
        if positive and value not in positive:
            return False
        if not positive and f"!{value}" in values:
            return False
    return True


def seed_cache(packages: dict[str, object], roots: list[Path], destination: Path) -> list[int]:
    content_root = destination / "_cacache/content-v2/sha512"
    content_root.mkdir(parents=True, mode=0o700)
    hashes = set()
    for path, row in packages.items():
        if not path.startswith("node_modules/") or not isinstance(row, dict) or row.get("link"):
            continue
        if not allowed_for(row, "darwin", "arm64"):
            continue
        integrity = row.get("integrity")
        if not isinstance(integrity, str):
            raise RunnerError("lock_integrity_missing")
        tokens = [item for item in integrity.split() if item.startswith("sha512-")]
        if len(tokens) != 1:
            raise RunnerError("lock_integrity_shape")
        try:
            key = base64.b64decode(tokens[0].removeprefix("sha512-"), validate=True).hex()
        except (ValueError, base64.binascii.Error) as error:
            raise RunnerError("lock_integrity_decode") from error
        if len(key) != 128:
            raise RunnerError("lock_integrity_length")
        hashes.add(key)
    if len(hashes) != 108:
        raise RunnerError("archive_count")

    copied = [0 for _ in roots]
    for key in sorted(hashes):
        relative = cache_location(key)
        target = content_root / relative
        found = False
        for index, root in enumerate(roots):
            source = root / "_cacache/content-v2/sha512" / relative
            if source.is_symlink() or not source.is_file():
                continue
            if digest(source.read_bytes(), "sha512") != key:
                raise RunnerError("cache_archive_hash")
            target.parent.mkdir(parents=True, exist_ok=True, mode=0o700)
            shutil.copyfile(source, target)
            target.chmod(0o600)
            copied[index] += 1
            found = True
            break
        if not found:
            raise RunnerError("cache_archive_missing")
    return copied


def group_members(group: int) -> list[int] | None:
    try:
        result = subprocess.run(
            ["/bin/ps", "-ax", "-o", "pid=,pgid=,stat="],
            stdin=subprocess.DEVNULL,
            stdout=subprocess.PIPE,
            stderr=subprocess.DEVNULL,
            timeout=4,
            check=False,
        )
    except (OSError, subprocess.SubprocessError):
        return None
    if result.returncode != 0:
        return None
    members = []
    for line in result.stdout.decode("ascii", "replace").splitlines():
        fields = line.split()
        if len(fields) != 3 or not fields[0].isdigit() or not fields[1].isdigit():
            return None
        if int(fields[1]) == group and not fields[2].startswith("Z"):
            members.append(int(fields[0]))
    return members


def group_absent(group: int) -> tuple[bool, list[int] | None]:
    members = group_members(group)
    return members == [], members


def signal_group(group: int, sig: int) -> None:
    try:
        os.killpg(group, sig)
    except ProcessLookupError:
        return
    except PermissionError:
        return


def stop_group(proc: subprocess.Popen[bytes]) -> tuple[bool, list[int] | None]:
    group = proc.pid
    signal_group(group, signal.SIGTERM)
    deadline = time.monotonic() + 8
    while time.monotonic() < deadline:
        if proc.poll() is None:
            try:
                proc.wait(timeout=0.1)
            except subprocess.TimeoutExpired:
                pass
        absent, _ = group_absent(group)
        if absent:
            return True, []
        time.sleep(0.05)
    signal_group(group, signal.SIGKILL)
    try:
        proc.wait(timeout=5)
    except subprocess.TimeoutExpired:
        pass
    deadline = time.monotonic() + 5
    while time.monotonic() < deadline:
        absent, members = group_absent(group)
        if absent:
            return True, []
        time.sleep(0.05)
    return False, group_members(group)


def command(
    label: str,
    args: list[str],
    env: dict[str, str],
    sandbox: Path,
    timeout: int,
    records: list[dict[str, object]],
) -> bytes:
    global waiting_for_child
    check_stop()
    argv = [str(sandbox), "-p", PROFILE, *args]
    record: dict[str, object] = {"name": label, "timeout_seconds": timeout}
    records.append(record)
    try:
        proc = subprocess.Popen(
            argv,
            stdin=subprocess.DEVNULL,
            stdout=subprocess.PIPE,
            stderr=subprocess.STDOUT,
            env=env,
            cwd=Path(env["HOME"]).parent,
            start_new_session=True,
        )
    except OSError as error:
        record.update(status=None, spawn_error=type(error).__name__, reaped=True, group_absent=True, members=[])
        raise RunnerError(f"spawn_{label}") from error

    record.update(pid=proc.pid, process_group=proc.pid)
    output = b""
    timed_out = False
    try:
        waiting_for_child = True
        try:
            check_stop()
            output, _ = proc.communicate(timeout=timeout)
        finally:
            waiting_for_child = False
    except subprocess.TimeoutExpired:
        timed_out = True
        absent, members = stop_group(proc)
        try:
            output, _ = proc.communicate(timeout=5)
        except subprocess.TimeoutExpired:
            absent, members = False, group_members(proc.pid)
        record.update(timed_out=True, reaped=proc.poll() is not None, group_absent=absent, members=members or [])
    except BaseException:
        waiting_for_child = False
        absent, members = stop_group(proc)
        try:
            output, _ = proc.communicate(timeout=5)
        except subprocess.TimeoutExpired:
            absent, members = False, group_members(proc.pid)
        record.update(interrupted=True, reaped=proc.poll() is not None, group_absent=absent, members=members or [])
        raise
    else:
        absent, members = group_absent(proc.pid)
        if not absent:
            absent, members = stop_group(proc)
        record.update(reaped=proc.poll() is not None, group_absent=absent, members=members or [])
    record.update(status=proc.returncode, output_bytes=len(output), output_sha256=digest(output))
    if not record.get("reaped") or not record.get("group_absent"):
        raise RunnerError(f"process_cleanup_{label}")
    if timed_out:
        raise RunnerError(f"timeout_{label}")
    if proc.returncode != 0:
        raise RunnerError(f"command_{label}")
    check_stop()
    return output


def browser_titles(output: bytes, filename: str, names: tuple[str, ...]) -> list[str]:
    clean = ANSI.sub("", output.decode("utf-8", "replace"))
    count = len(names)
    matches = re.findall(
        rf"(?m)^\[(\d+)/{count}\] tests/{re.escape(filename)}:\d+:\d+ › (.+)$", clean
    )
    if tuple(int(index) for index, _ in matches) != tuple(range(1, count + 1)):
        raise RunnerError("browser_case_indices")
    titles = tuple(title for _, title in matches)
    if titles != names:
        raise RunnerError("browser_case_titles")
    if len(re.findall(rf"(?m)^\s*{count} passed \(", clean)) != 1:
        raise RunnerError("browser_pass_count")
    if re.search(r"(?m)^\s*[1-9]\d* (?:failed|skipped|flaky|did not run)\b", clean):
        raise RunnerError("browser_nonpass")
    return list(titles)


def network_verified(output: bytes) -> bool:
    try:
        data = json.loads(output)
        for family in ("AF_INET", "AF_INET6"):
            row = data[family]
            denied = row["non_loopback"]
            if not row["tcp_loopback"] or not row["udp_loopback"]:
                return False
            if denied.get("SOCK_STREAM") not in {"EPERM", "EACCES"}:
                return False
            if denied.get("SOCK_DGRAM") not in {"EPERM", "EACCES"}:
                return False
        return True
    except (KeyError, TypeError, ValueError, json.JSONDecodeError):
        return False


def detached_scratch_processes(scratch: Path) -> tuple[bool, list[str] | None]:
    try:
        result = subprocess.run(
            ["/bin/ps", "-axww", "-o", "command="],
            stdin=subprocess.DEVNULL,
            stdout=subprocess.PIPE,
            stderr=subprocess.DEVNULL,
            timeout=5,
            check=False,
        )
    except (OSError, subprocess.SubprocessError):
        return False, None
    if result.returncode != 0:
        return False, None
    rows = [line for line in result.stdout.decode("utf-8", "replace").splitlines() if str(scratch) in line]
    return not rows, rows


def make_environment(scratch: Path, cache: Path, node: Path, npm: Path, chromium: Path) -> dict[str, str]:
    home = scratch / "home"
    temp = scratch / "tmp"
    config = scratch / "config"
    for path in (home, temp, config):
        path.mkdir(mode=0o700)
    userconfig = config / "user.npmrc"
    globalconfig = config / "global.npmrc"
    for path in (userconfig, globalconfig):
        path.touch(mode=0o600)
    return {
        "HOME": str(home),
        "TMPDIR": str(temp),
        "TMP": str(temp),
        "TEMP": str(temp),
        "XDG_CONFIG_HOME": str(config),
        "PATH": os.pathsep.join(
            (str(node.parent), str(npm.parent), "/usr/bin", "/bin", "/usr/sbin", "/sbin")
        ),
        "LANG": "C",
        "LC_ALL": "C",
        "TERM": "dumb",
        "CI": "1",
        "CLOUDFLARE_TELEMETRY_DISABLED": "1",
        "CLOUDFLARE_CF_FETCH_ENABLED": "false",
        "WRANGLER_SEND_METRICS": "false",
        "npm_config_userconfig": str(userconfig),
        "npm_config_globalconfig": str(globalconfig),
        "npm_config_cache": str(cache),
        "PLAYWRIGHT_SKIP_BROWSER_DOWNLOAD": "1",
        "BOARD_CHROMIUM_PATH": str(chromium),
    }


def build_and_run(inputs: dict[str, object], report: dict[str, object]) -> None:
    scratch = Path(tempfile.mkdtemp(prefix="deja-board-browser-", dir="/private/tmp"))
    scratch.chmod(0o700)
    report["scratch_created"] = True
    report["scratch_path"] = str(scratch)
    records: list[dict[str, object]] = []
    report["commands"] = records
    chromium = inputs["chromium"]
    sandbox = inputs["sandbox"]
    node = inputs["node"]
    npm = inputs["npm"]
    roots = inputs["caches"]
    packages = inputs["packages"]

    try:
        env = make_environment(scratch, scratch / "npm-cache", node, npm, chromium)
        network_before = command(
            "network-before",
            [sys.executable, "-I", "-B", "-c", PROBE],
            env,
            sandbox,
            20,
            records,
        )
        if not network_verified(network_before):
            raise RunnerError("network_before")
        report["network_before"] = "verified"

        node_output = command("node-version", [str(node), "--version"], env, sandbox, 20, records).decode().strip()
        npm_output = command("npm-version", [str(npm), "--version"], env, sandbox, 20, records).decode().strip()
        report["toolchain"] = {
            "python": platform.python_version(),
            "node": node_output,
            "npm": npm_output,
            "chromium_revision": CHROMIUM_REVISION,
            "chromium_sha256": CHROMIUM_SHA256,
        }
        if node_output != "v26.14.0" or npm_output != "11.21.3":
            raise RunnerError("toolchain_version")

        workspace, lock_records = assemble_workspace(inputs, scratch)
        if lock_records != 214:
            raise RunnerError("workspace_lock_records")
        copied = seed_cache(packages, roots, scratch / "npm-cache")
        report["offline_archives"] = {"total": sum(copied), "by_input_index": copied}
        if sum(copied) != 108:
            raise RunnerError("offline_archive_count")

        command(
            "offline-install",
            [str(npm), "--prefix", str(workspace), "ci", "--offline", "--ignore-scripts", "--no-audit", "--no-fund"],
            env,
            sandbox,
            180,
            records,
        )
        if digest((workspace / "package-lock.json").read_bytes()) != BOARD_LOCK_SHA256:
            raise RunnerError("lock_changed")
        browsers = workspace / "node_modules/playwright-core/browsers.json"
        workerd = workspace / "node_modules/@cloudflare/workerd-darwin-arm64/bin/workerd"
        if not browsers.is_file() or digest(browsers.read_bytes()) != PLAYWRIGHT_BROWSERS_SHA256:
            raise RunnerError("playwright_runtime_pin")
        if not workerd.is_file() or digest(workerd.read_bytes()) != WORKERD_SHA256:
            raise RunnerError("workerd_runtime_pin")

        runner = [str(npm), "--prefix", str(workspace), "run", "test:e2e", "--workspace", "@bsp/board", "--"]
        board_output = command(
            "board-mocked-playwright",
            [*runner, "board.spec.ts", "--reporter=line"],
            env,
            sandbox,
            240,
            records,
        )
        board_titles = browser_titles(board_output, "board.spec.ts", BOARD_CASES)
        worker_output = command(
            "board-workerd-playwright",
            [*runner, "worker-integration.spec.ts", "--reporter=line"],
            env,
            sandbox,
            240,
            records,
        )
        worker_titles = browser_titles(worker_output, "worker-integration.spec.ts", (WORKER_CASE,))

        network_after = command(
            "network-after",
            [sys.executable, "-I", "-B", "-c", PROBE],
            env,
            sandbox,
            20,
            records,
        )
        if not network_verified(network_after):
            raise RunnerError("network_after")
        report["network_after"] = "verified"
        report["tests"] = {
            "mocked_board": {"expected": 11, "passed": len(board_titles), "skipped": 0, "failed": 0, "cases": board_titles},
            "worker_d1": {"expected": 1, "passed": len(worker_titles), "skipped": 0, "failed": 0, "cases": worker_titles},
        }
    finally:
        groups_absent = all(bool(item.get("group_absent")) and bool(item.get("reaped")) for item in records)
        detached_absent, detached_rows = detached_scratch_processes(scratch)
        safe_to_remove = groups_absent and detached_absent
        remove_error = None
        if safe_to_remove:
            try:
                shutil.rmtree(scratch)
            except OSError as error:
                remove_error = type(error).__name__
        report["cleanup"] = {
            "process_groups_absent": groups_absent,
            "detached_scratch_processes_absent": detached_absent,
            "scratch_removed": safe_to_remove and not scratch.exists(),
            "scratch_retained": str(scratch) if scratch.exists() else None,
        }
        if detached_rows:
            report["cleanup"]["detached_process_readback"] = "present"
        if remove_error is not None:
            report["cleanup"]["scratch_remove_error"] = remove_error
        if not report["cleanup"]["scratch_removed"]:
            report["status"] = "stopped"
            report.setdefault("failure", "cleanup_unverified")


def parse_args() -> argparse.Namespace:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--status-checkout", required=True, help="absolute local path to the pinned Status Git checkout")
    parser.add_argument("--chromium", required=True, help="absolute path to Chromium headless shell revision 1228")
    parser.add_argument(
        "--npm-cache",
        action="append",
        required=True,
        help="absolute npm cache root containing _cacache; repeat for additional offline caches",
    )
    parser.add_argument("--candidate", default="HEAD", help="local Git commit or tree to replay (default: HEAD)")
    return parser.parse_args()


def main() -> int:
    args = parse_args()
    report: dict[str, object] = {
        "schema": "deja-board-browser-runner-v1",
        "status": "stopped",
        "candidate": None,
        "tree": None,
        "commands": [],
    }
    try:
        inputs = validate_inputs(args)
        report["candidate"] = inputs["candidate"]
        report["tree"] = inputs["tree"]
        report["status"] = "running"
        check_stop()
        build_and_run(inputs, report)
        check_stop()
        if report.get("status") == "running":
            report["status"] = "passed"
    except StopRequested as error:
        report.update(status="stopped", failure=f"signal_{error}")
    except RunnerError as error:
        report.update(status="failed", failure=error.phase)
    except KeyboardInterrupt:
        report.update(status="stopped", failure="keyboard_interrupt")
    except BaseException as error:
        report.update(status="failed", failure=type(error).__name__)
    print(json.dumps(report, sort_keys=True, separators=(",", ":")))
    return 0 if report.get("status") == "passed" else 1


def request_stop(signum: int, _frame: object) -> None:
    global stop_signal
    if stop_signal is None:
        stop_signal = signum
        if waiting_for_child:
            check_stop()


if __name__ == "__main__":
    signal.signal(signal.SIGTERM, request_stop)
    signal.signal(signal.SIGINT, request_stop)
    raise SystemExit(main())
