"""Reap the original verifier's owned Wrangler session after the test."""

import os
from pathlib import Path
import runpy
import signal
import socket
import subprocess
import sys


PORT = 8791


def stopped(*_):
    raise SystemExit(124)


def assert_port_clear():
    with socket.socket() as server:
        server.setsockopt(socket.SOL_SOCKET, socket.SO_REUSEADDR, 1)
        server.bind(("127.0.0.1", PORT))


def main():
    assert_port_clear()
    donor = Path(sys.argv[1]).resolve()
    group = Path(sys.argv[2]).resolve()
    launch = subprocess.Popen
    owned = []

    def start(argv, **opts):
        assert not owned and Path(argv[0]).resolve() == donor.parent.parent / "dev.sh"
        assert opts.get("start_new_session") is True
        proc = launch(argv, **opts)
        owned.append(proc)
        group.write_text(str(proc.pid))
        return proc

    signal.signal(signal.SIGTERM, stopped)
    signal.signal(signal.SIGALRM, stopped)
    signal.alarm(145)
    subprocess.Popen = start
    try:
        runpy.run_path(str(donor), run_name="__main__")
    finally:
        signal.alarm(0)
        subprocess.Popen = launch
        for proc in owned:
            try:
                proc.wait(timeout=5)
            except subprocess.TimeoutExpired:
                print("Wrangler still active after the original shutdown", file=sys.stderr)
                raise
        assert_port_clear()
        print("OWNED CLEANUP VERIFIED", flush=True)


if __name__ == "__main__":
    main()
