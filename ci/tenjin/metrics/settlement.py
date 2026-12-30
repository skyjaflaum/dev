"""Create redacted read receipts and replay a complete sequence without provider access."""

import json
from math import isfinite
from urllib.error import URLError

from .diagnostics import Hold, assess, census, check_bindings, collect, digest, encode, require


def capture(scope, attempt, query, now):
    """Use UTC epoch seconds. Failed rounds are recorded so they break the dwell."""
    record = {"attempt": attempt, "scope": digest(encode(scope)), "started": now(), "views": {}}

    def bounded_query(envelope):
        require(now() < scope["cutoff"], "read-deadline")
        return query(envelope)

    try:
        collect(scope, bounded_query, record["views"])
    except Hold as failure:
        record["failure"] = str(failure)
    except (TimeoutError, ConnectionError, URLError):
        record["failure"] = "transport-error"
    record["finished"] = now()
    return encode(record)


def read_name(attempt):
    return f"native-metrics-read-{attempt:02d}.json"


def receipt(scope, reads, baseline):
    """Bind every read, including unsuccessful attempts before the selected pair."""
    return {
        "scope": digest(encode(scope)),
        "baseline": baseline,
        "final": len(reads),
        "reads": [{"path": read_name(i), "sha256": digest(data)}
                  for i, data in enumerate(reads, start=1)],
    }


def settle(scope, ledger, traces, query, now, save, pause):
    """Persist every attempt before deciding whether its population can settle."""
    expected = census(scope, ledger, traces)
    reads = []
    baseline = None
    while now() < scope["cutoff"]:
        attempt = len(reads) + 1
        raw = capture(scope, attempt, query, now)
        save(read_name(attempt), raw)
        reads.append(raw)
        record = json.loads(raw)
        try:
            require(record["finished"] < scope["cutoff"], "read-deadline")
            require("failure" not in record, "incomplete-round")
            assess(scope, expected, record["views"])
        except Hold:
            baseline = None
        else:
            if baseline is None:
                baseline = (attempt, record["finished"])
            elif record["started"] - baseline[1] >= 60:
                return {"status": "matched", **receipt(scope, reads, baseline[0])}
        remaining = scope["cutoff"] - now()
        if remaining > 0:
            pause(min(15, remaining))
    return {"status": "unconfirmed", **receipt(scope, reads, None)}


def review(scope, bindings, previous_configuration, ledger, traces, manifest, load):
    """Use an independently pinned scope and indexed read bytes. Ignore summary verdicts."""
    check_bindings(scope["pin"], bindings, previous_configuration)
    expected = census(scope, ledger, traces)
    scope_hash = digest(encode(scope))
    require(manifest["scope"] == scope_hash, "receipt-scope")
    baseline, final = manifest["baseline"], manifest["final"]
    require(type(baseline) is int and type(final) is int
            and 1 <= baseline < final == len(manifest["reads"]), "receipt-sequence")
    last_finish = scope["windows"]["full"][1]
    require(last_finish < scope["cutoff"] <= last_finish + 900, "cutoff")
    for attempt, entry in enumerate(manifest["reads"], start=1):
        name = read_name(attempt)
        require(entry["path"] == name, "receipt-path")
        try:
            raw = load(name)
            require(digest(raw) == entry["sha256"], "receipt-digest")
            record = json.loads(raw)
            require(record["attempt"] == attempt and record["scope"] == scope_hash, "read-scope")
            start, finish = record["started"], record["finished"]
            require(all(type(t) in (float, int) and isfinite(t) for t in (start, finish)), "read-time")
            require(last_finish <= start <= finish < scope["cutoff"], "read-window")
            last_finish = finish
            if attempt < baseline:
                continue
            require("failure" not in record, "interrupted-settlement")
            assess(scope, expected, record["views"])
            if attempt == baseline:
                baseline_finish = finish
            if attempt == final:
                require(start - baseline_finish >= 60, "insufficient-dwell")
        except Hold:
            raise
        except (ValueError, KeyError, TypeError, AttributeError, OSError, OverflowError, IndexError):
            raise Hold("missing-or-invalid-read") from None
