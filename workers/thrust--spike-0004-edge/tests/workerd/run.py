"""Run the unmodified donor verifier with an isolated loopback-only Workerd."""

import json
import os
from pathlib import Path
import signal
import subprocess
import shutil
import sys
from tempfile import TemporaryDirectory
import time


HERE = Path(__file__).resolve().parent
EDGE = HERE.parents[1]
COMPANION = EDGE.parent / "thrust--spike-0004-b"
FILES = {
    "dev.sh": HERE / "inputs/dev.sh",
    "tests/jwt_verifier_test.py": HERE / "inputs/tests/jwt_verifier_test.py",
    "worker/edge/wrangler.jsonc": HERE / "inputs/worker/edge/wrangler.jsonc",
    "worker/edge/src/index.js": EDGE / "worker/edge/src/index.js",
    "worker/b/wrangler.jsonc": HERE / "inputs/worker/b/wrangler.jsonc",
    "worker/b/src/index.js": COMPANION / "worker/b/src/index.js",
    "worker/shared/logic.js": EDGE / "worker/shared/logic.js",
}


def clear_owned_group(pid):
    def exists():
        try:
            os.killpg(pid, 0)
        except ProcessLookupError:
            return False
        return True

    for sig in (signal.SIGTERM, signal.SIGKILL):
        if not exists():
            return
        try:
            os.killpg(pid, sig)
        except ProcessLookupError:
            return
        deadline = time.monotonic() + 5
        while exists() and time.monotonic() < deadline:
            time.sleep(0.05)
    assert not exists()


def main():
    if not __debug__:
        raise SystemExit("Run with Python assertions enabled.")
    if sys.platform != "darwin":
        raise SystemExit("The opt-in fixture uses macOS sandbox-exec for loopback isolation.")
    wrangler = shutil.which("wrangler")
    if wrangler is None:
        raise SystemExit("Install Wrangler locally before running this fixture.")
    if FILES["worker/shared/logic.js"].read_bytes() != (COMPANION / "worker/shared/logic.js").read_bytes():
        raise SystemExit("Edge and Worker B must use the same shared fixture helper.")
    allowed = ("/usr/bin/sandbox-exec", "-f", str(HERE / "loopback.sb"))
    with TemporaryDirectory(prefix="thrust-edge-workerd-") as directory:
        scratch = Path(directory)
        home, tmp, source = (scratch / name for name in ("home", "tmp", "source"))
        for path in (home, tmp, source):
            path.mkdir(mode=0o700)
        path = os.pathsep.join((str(Path(wrangler).parent), str(Path(sys.executable).parent), "/usr/bin", "/bin"))
        env = dict(HOME=str(home), TMPDIR=str(tmp), PATH=path, SPIKE_SCRATCH=str(scratch / "spike"),
                   WRANGLER_SEND_METRICS="false", NO_UPDATE_NOTIFIER="1", CLOUDFLARE_TELEMETRY_DISABLED="1",
                   DO_NOT_TRACK="1", PYTHONDONTWRITEBYTECODE="1")

        def launch(*argv, timeout=15):
            return subprocess.run((*allowed, *argv), cwd=source, env=env, capture_output=True, timeout=timeout)

        for name, origin in FILES.items():
            target = source / name
            target.parent.mkdir(exist_ok=True, parents=True)
            target.write_bytes(origin.read_bytes())
        (source / "dev.sh").chmod(0o700)
        asset = source / "worker/edge/public/placeholder.txt"
        asset.parent.mkdir()
        asset.write_text("Local placeholder. Unused by the verifier.\n")

        before = launch(sys.executable, "-B", str(HERE / "probe.py"))
        before.check_returncode()
        group = scratch / "wrangler-group"
        try:
            run = launch(sys.executable, "-B", str(HERE / "supervise.py"),
                         str(source / "tests/jwt_verifier_test.py"), str(group), timeout=175)
        finally:
            if group.is_file():
                clear_owned_group(int(group.read_text()))
        after = launch(sys.executable, "-B", str(HERE / "probe.py"))
        after.check_returncode()
        if json.loads(before.stdout) != json.loads(after.stdout):
            raise SystemExit("Loopback isolation changed during the fixture.")
        sys.stdout.buffer.write(run.stdout)
        sys.stderr.buffer.write(run.stderr)
        if run.returncode == 0 and b"OWNED CLEANUP VERIFIED" not in run.stdout:
            raise SystemExit("The fixture did not verify local cleanup.")
        return run.returncode


if __name__ == "__main__":
    raise SystemExit(main())
