"""Replay the exact P03 client against admitted JavaScript Workers through local pipes."""
import argparse
from contextlib import redirect_stderr, redirect_stdout
from io import BytesIO, StringIO
import json
import os
from pathlib import Path
import runpy
import subprocess
import sys
from unittest.mock import patch
import urllib.error
import urllib.request


HERE = Path(__file__).resolve().parent
CLIENT = HERE / "original/reconcile.py"
ORIGIN = "https://p03-operator.invalid"
TOKEN = "-".join(("fixture", "local", "operator", "7" * 16))
EXPERIMENT = "alpha"
COMPLETING = "00000000-0000-4000-8000-000000000001"
AMBIGUOUS = "00000000-0000-4000-8000-000000000002"
ABSENT = "00000000-0000-4000-8000-000000000004"


class Captured(Exception):
    """Stop the original client after its real urllib request is constructed."""


def client_result(arguments, transport, *, omit=None):
    stdout, stderr = StringIO(), StringIO()
    env = {"TENJIN_CORE_URL": ORIGIN + "/", "TENJIN_TOKEN": TOKEN}
    if omit:
        del env[omit]
    error = None
    with (patch.object(sys, "argv", [str(CLIENT), *arguments]),
          patch.dict(os.environ, env, clear=True), patch.object(urllib.request, "urlopen", transport),
          redirect_stdout(stdout), redirect_stderr(stderr)):
        try:
            runpy.run_path(str(CLIENT), run_name="__main__")
        except (Captured, KeyError, SystemExit, ValueError) as exc:
            error = exc
    return stdout.getvalue(), stderr.getvalue(), error


def request_pin(request, timeout, target):
    assert request.get_method() == "POST" and request.data is None and timeout == 30
    assert request.full_url.startswith(ORIGIN + "/internal/artifacts/")
    assert request.get_header("Authorization") == "Bearer " + TOKEN
    return {"target": target, "method": request.get_method(), "url": request.full_url,
            "authorization": request.get_header("Authorization")}


def capture(arguments, target, suffix):
    requests = []

    def record(request, *, timeout):
        requests.append(request_pin(request, timeout, target))
        raise Captured()

    stdout, stderr, error = client_result(arguments, record)
    assert not stdout and not stderr and isinstance(error, Captured) and len(requests) == 1
    assert requests[0]["url"] == ORIGIN + "/internal/artifacts/" + suffix
    return requests[0]


def deliver(arguments, pin, actual):
    calls = 0
    status = actual["status"]

    def read_response(request, *, timeout):
        nonlocal calls
        assert request_pin(request, timeout, pin["target"]) == pin
        calls += 1
        response = BytesIO(json.dumps(actual["body"], sort_keys=True).encode())
        if status >= 400:
            raise urllib.error.HTTPError(request.full_url, status, "fixture response", {}, response)
        return response

    stdout, stderr, error = client_result(arguments, read_response)
    assert calls == 1
    if status < 400:
        assert error is None and not stderr and stdout == json.dumps(actual["body"], sort_keys=True) + "\n"
    else:
        assert not stdout and isinstance(error, SystemExit) and error.code == 1
        assert stderr == f"Reconciliation returned HTTP {status}\n"


def assert_pretransport_refusals():
    def unexpected(*_args, **_kwargs):
        raise AssertionError("Invalid original CLI inputs reached the transport")

    for arguments, omission, failure in (
        (["not-a-uuid"], None, ValueError),
        (["--expire", "../outside"], None, SystemExit),
        ([COMPLETING], "TENJIN_TOKEN", KeyError),
        ([COMPLETING], "TENJIN_CORE_URL", KeyError),
    ):
        stdout, stderr, error = client_result(arguments, unexpected, omit=omission)
        assert not stdout and not stderr and isinstance(error, failure)


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("node", type=Path, help="Path to the repository's pinned Node executable")
    args = parser.parse_args()
    assert args.node.is_absolute()
    cases = [
        ("reconcile", [COMPLETING], "core", f"reconcile/{COMPLETING}", 200, {"state": "available"}),
        ("reconcile replay", [COMPLETING], "core", f"reconcile/{COMPLETING}", 200, {"state": "available"}),
        ("expiry", ["--expire", EXPERIMENT], "core", "expire/alpha", 200, {"selected": 1, "aborted": 1}),
        ("expiry replay", ["--expire", EXPERIMENT], "core", "expire/alpha", 200, {"selected": 0, "aborted": 0}),
        ("cross-experiment denial", ["--expire", "beta"], "core", "expire/beta", 403, None),
        ("missing upload", [ABSENT], "core", f"reconcile/{ABSENT}", 404, None),
        ("uncertain provider result", [AMBIGUOUS], "core", f"reconcile/{AMBIGUOUS}", 409, None),
        ("private route through Gateway", [COMPLETING], "gateway", f"reconcile/{COMPLETING}", 404, None),
        ("private expiry through Gateway", ["--expire", EXPERIMENT], "gateway", "expire/alpha", 404, None),
    ]
    requests = [capture(argv, target, suffix) for _, argv, target, suffix, _, _ in cases]
    request_stream = "".join(json.dumps(row) + "\n" for row in [*requests, {"target": "snapshot"}])
    env = {"PATH": "/usr/bin:/bin", "LANG": "C.UTF-8", "TZ": "UTC"}
    done = subprocess.run([args.node, "--permission", "--allow-fs-read=.", HERE / "worker-probe.mjs"],
                          cwd=HERE.parents[3], env=env, input=request_stream, encoding="utf-8",
                          capture_output=True, timeout=30)
    assert done.returncode == 0 and 0 < len(done.stdout) <= 32_768, "Worker probe failed"
    assert TOKEN not in done.stdout and TOKEN not in done.stderr, "Synthetic authorization appeared in Worker output"
    replies = [json.loads(line) for line in done.stdout.splitlines()]
    assert len(replies) == len(cases) + 1
    for case, request, response in zip(cases, requests, replies[:-1], strict=True):
        name, arguments, _target, _suffix, status, body = case
        assert response["status"] == status, f"{name} returned an unexpected status"
        if body is not None:
            assert response["body"] == body, f"{name} returned an unexpected body"
        deliver(arguments, request, response)
    assert replies[-1] == {
        "rows": {
            "completed": {"state": "available", "size": 17, "claim_fence": 1},
            "ambiguous": {"state": "completing", "size": None, "claim_fence": 1},
            "expired": {"state": "aborted", "size": None, "claim_fence": 1},
        },
        "effects": {"inspect": 2, "abort": 1, "gatewayCore": 0, "ambientFetch": 0},
    }
    assert_pretransport_refusals()
    print(json.dumps({"original_cli_roundtrips": len(cases), "pretransport_refusals": 4,
                      "effects": replies[-1]["effects"], "durable_state_checked": True}, sort_keys=True))


if __name__ == "__main__":
    main()
