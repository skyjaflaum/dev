"""Offline checks for Tenjin's Tracking fixture. The caller supplies all responses."""

from collections import Counter
from dataclasses import dataclass
from datetime import datetime, timezone
import hashlib
import json
from pathlib import Path
import re


DOCUMENT = Path(__file__).with_name("queries.graphql").read_text(encoding="utf-8")
TOTALS = "TenjinTrackingTotals"
BUCKETS = "TenjinTrackingBuckets"
CONFIDENCE = "TenjinTrackingConfidence"
LIMITS = {TOTALS: 2, BUCKETS: 100, CONFIDENCE: 2}
BOUNDS = ("estimate", "lower", "upper", "sampleSize")
EXPECTED = {"full": {"gateway": 17, "core": 15}, "sentinel": {"gateway": 1, "core": 0}}


class Hold(ValueError):
    """A bounded diagnostic reason, safe to display without the provider body."""


def require(condition, reason):
    if not condition:
        raise Hold(reason)


def digest(data):
    return hashlib.sha256(data).hexdigest()


def encode(value):
    return json.dumps(value, sort_keys=True, separators=(",", ":"), allow_nan=False).encode()


def check_bindings(pin, bindings, previous_configuration):
    """Compare against an independently supplied manifest after signature verification."""
    require(set(bindings) == {"controller", "caller", "observer", "reviewer"}, "missing-component")
    require(pin.get("configuration") != previous_configuration, "historical-configuration")
    require(pin.get("queries") == digest(DOCUMENT.encode()), "query-drift")
    for key in ("task", "candidate", "configuration", "payload", "queries", "ledger"):
        require(isinstance(pin.get(key), str) and pin[key], "incomplete-pin")
        require(all(component.get(key) == pin[key] for component in bindings.values()),
                "binding-drift-" + key)


def utc(second):
    return datetime.fromtimestamp(second, timezone.utc).isoformat().replace("+00:00", "Z")


def request(scope, window, role, operation):
    start, end = scope["windows"][window]
    # Cloudflare accepts one operation per request. Pin the source document and
    # hash the exact extracted operation together with its variables in each read.
    operations = re.split(r"(?m)^query ", DOCUMENT)
    query, = ("query " + text.rstrip() + "\n" for text in operations if text.startswith(operation + "("))
    return {
        "operationName": operation,
        "query": query,
        "variables": {"account": scope["account"], "name": scope["scripts"][role]["name"],
                      "start": utc(start), "end": utc(end)},
    }


@dataclass(frozen=True)
class Difference:
    missing: tuple
    extra: tuple

    @property
    def classification(self):
        if self.missing and self.extra:
            return "displaced-or-mixed"
        if self.missing:
            return "missing"
        if self.extra:
            return "extra"
        return "aligned"


def compare_seconds(expected, observed):
    """Retain multiplicity and identify the disputed seconds without inferring a cause."""
    expected, observed = Counter(expected), Counter(observed)
    return Difference(tuple(sorted((expected - observed).elements())),
                      tuple(sorted((observed - expected).elements())))


def diagnose_gateway(window):
    """Distinguish inconsistent views from a corroborated deficit in a redacted replay."""
    native = Counter(window["gateway_native"])
    delta = compare_seconds(window["gateway_trace"], window["gateway_native"])
    if delta.classification != "missing":
        return delta.classification
    if Counter(window["padded_gateway"]) != native:
        return "check-window-boundaries"
    if Counter(window["preview_gateway"] + window["regular_gateway"]) != native:
        return "check-preview-selection"
    samples = dict(window["sql_samples"])
    if window["sql_total"] != sum(native.values()) or any(native[s] != n for s, n in samples.items()):
        return "query-surfaces-disagree"
    if not set(delta.missing).issubset(samples) or not any(samples.values()):
        return "insufficient-sql-controls"
    return "corroborated-deficit-cause-unknown"


def census(scope, ledger, traces):
    """Join the ordered caller ledger to independent, version-bound trace starts."""
    require(scope["pin"]["ledger"] == digest(encode(ledger)), "ledger-drift")
    require(scope["account"] and scope["dispatch"], "unbound-scope")
    scripts = scope["scripts"]
    for field in ("name", "version"):
        values = [scripts[role].get(field) for role in EXPECTED["full"]]
        require(all(isinstance(value, str) and value.strip() for value in values)
                and len(set(values)) == len(values), "ambiguous-script-" + field)
    require(len(ledger) == 17 and ledger[0]["http"] == 401, "invalid-ledger")
    require([row["id"] for row in ledger] == list(range(1, 18)), "ledger-order")
    full_start, full_end = scope["windows"]["full"]
    first_start, first_end = scope["windows"]["sentinel"]
    require(first_start == full_start < first_end < full_end, "sentinel-window")
    require(set(traces) == {"gateway", "core"}, "trace-roles")
    expected = {}
    for role, records in traces.items():
        calls = [row for row in ledger if role == "gateway" or row["core"]]
        require(len(records) == len(calls) == EXPECTED["full"][role], "trace-count")
        seconds = []
        for call, trace in zip(calls, sorted(records, key=lambda item: item["id"])):
            require(all(trace[key] == call[key] for key in ("id", "operation", "http")), "trace-ledger")
            require(trace["version"] == scripts[role]["version"], "trace-version")
            second = trace["second"]
            require(type(second) is int and full_start <= second < full_end, "trace-window")
            require(not seconds or second > seconds[-1], "ambiguous-trace-second")
            seconds.append(second)
        first = [second for second in seconds if second < first_end]
        require(len(first) == EXPECTED["sentinel"][role], "sentinel-contamination")
        expected["full/" + role] = seconds
        expected["sentinel/" + role] = first
    return expected


def exact_bounds(estimates, count):
    require(all(type(estimates[k]) in (int, float) and estimates[k] == count for k in BOUNDS),
            "sampling-uncertain")
    return {key: estimates[key] for key in BOUNDS}


def project(operation, http, payload, target):
    """Copy only bounded facts from one GraphQL response. Discard raw bodies and errors."""
    require(http == 200 and isinstance(payload, dict) and not payload.get("errors"), "provider-error")
    try:
        account, = payload["data"]["viewer"]["accounts"]
        rows = account["workersInvocationsAdaptive"]
        require(isinstance(rows, list) and len(rows) < LIMITS[operation], "possible-truncation")
        facts = []
        for row in rows:
            dimensions = row["dimensions"]
            require(dimensions["scriptName"] == target["name"], "foreign-script")
            count, errors = row["sum"]["requests"], row["sum"]["errors"]
            require(type(count) is int and count > 0, "invalid-count")
            require(type(errors) is int and errors == 0, "platform-error")
            fact = {"scriptName": target["name"], "requests": count, "errors": errors}
            if operation == BUCKETS:
                require(target.get("version") and dimensions.get("scriptVersion") == target["version"],
                        "foreign-or-missing-version")
                require(dimensions.get("status") == "success", "invocation-status")
                stamp = datetime.fromisoformat(dimensions["datetime"].replace("Z", "+00:00"))
                require(stamp.tzinfo is not None and not stamp.microsecond, "bucket-time")
                fact.update(second=int(stamp.timestamp()), version=target["version"], status="success")
            if operation == CONFIDENCE:
                bounds = row["confidence"]
                if isinstance(bounds, list):
                    bounds, = bounds
                fact["bounds"] = exact_bounds(bounds["sum"]["requests"], count)
            facts.append(fact)
        return facts
    except Hold:
        raise
    except (KeyError, AttributeError, TypeError, ValueError, OverflowError, OSError):
        raise Hold("incomplete-response") from None


def collect(scope, query, views=None):
    """Use an injected transport. An incomplete read can never become an empty sentinel."""
    if views is None:
        views = {}
    for window, roles in EXPECTED.items():
        for role in roles:
            target = scope["scripts"][role]
            operations = {}
            views[window + "/" + role] = operations
            for operation in LIMITS:
                envelope = request(scope, window, role, operation)
                http, payload = query(envelope)
                view = operations[operation] = {
                    "request": digest(encode(envelope)),
                    "http": http if type(http) is int and 100 <= http <= 599 else None,
                }
                view["rows"] = project(operation, http, payload, target)
    return views


def assess(scope, expected, views):
    """Rebuild the required views from pins and traces, independent of collector verdicts."""
    require(scope["pin"]["queries"] == digest(DOCUMENT.encode()), "query-drift")
    require(set(views) == set(expected), "missing-or-extra-view")
    for window, roles in EXPECTED.items():
        for role, count in roles.items():
            key = window + "/" + role
            operations = views[key]
            target = scope["scripts"][role]
            require(set(operations) == set(LIMITS), "incomplete-operations")
            for operation, view in operations.items():
                envelope = request(scope, window, role, operation)
                require(view["request"] == digest(encode(envelope)), "request-drift")
                require(view["http"] == 200, "provider-error")
            groups = operations[BUCKETS]["rows"]
            require(isinstance(groups, list) and len(groups) < LIMITS[BUCKETS], "possible-truncation")
            seconds = []
            for group in groups:
                second = group["second"]
                require(type(second) is int, "bucket-time")
                wanted = {"scriptName": target["name"], "version": target["version"], "second": second,
                          "status": "success", "requests": 1, "errors": 0}
                require(encode(group) == encode(wanted), "bucket-attribution")
                seconds.append(second)
            delta = compare_seconds(expected[key], seconds)
            if delta.missing or delta.extra:
                raise Hold(key + "-" + delta.classification)
            total = {"scriptName": target["name"], "requests": count, "errors": 0}
            require(encode(operations[TOTALS]["rows"]) == encode([total] if count else []), "totals")
            intervals = operations[CONFIDENCE]["rows"]
            require(isinstance(intervals, list) and len(intervals) == int(count > 0), "confidence-count")
            if count:
                bounds = exact_bounds(intervals[0]["bounds"], count)
                require(encode(intervals[0]) == encode({**total, "bounds": bounds}), "confidence-drift")
