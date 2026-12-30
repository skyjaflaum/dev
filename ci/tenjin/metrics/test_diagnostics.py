"""Credential-free regression tests for native Tracking Metrics and receipt review."""

from copy import deepcopy
import json
from pathlib import Path
import random
import socket
import unittest
from unittest.mock import patch

from . import diagnostics as metrics
from . import settlement
from .diagnostics import BUCKETS, CONFIDENCE, TOTALS, Hold, digest, encode, utc


WINDOWS = json.loads(Path(__file__).with_name("windows.json").read_text(encoding="utf-8"))
START = 1_700_000_000  # Synthetic epoch. Only relative seconds come from archived runs.
ROUTES = [
    ("experiments/create", 401, False),
    ("experiments/create", 403, True),
    ("experiments/create", 403, True),
    ("registered-models/create", 404, False),
    ("experiments/create", 200, True),
    ("experiments/get-by-name", 200, True),
    ("experiments/get", 200, True),
    ("experiments/get-by-name", 404, True),
    ("runs/create", 200, True),
    ("runs/log-parameter", 200, True),
    ("runs/log-metric", 200, True),
    ("runs/log-metric", 200, True),
    ("runs/set-tag", 200, True),
    ("runs/get", 200, True),
    ("experiments/create", 400, True),
    ("runs/log-parameter", 400, True),
    ("runs/get", 404, True),
]
LEDGER = [{"id": index, "operation": operation, "http": http, "core": core}
          for index, (operation, http, core) in enumerate(ROUTES, start=1)]


class TrackingFixture(unittest.TestCase):
    def setUp(self):
        for method in ("connect", "connect_ex"):
            blocker = patch.object(socket.socket, method, side_effect=AssertionError("network forbidden"))
            blocker.start()
            self.addCleanup(blocker.stop)
        self.configure("complete")

    def configure(self, name):
        self.data = WINDOWS[name]
        self.pin = {
            "task": "tracking", "candidate": "fixture-commit", "configuration": "fixture-v3",
            "payload": digest(b"packed-fixture"), "ledger": digest(encode(LEDGER)),
            "queries": digest(metrics.DOCUMENT.encode()),
        }
        self.bindings = {key: self.pin.copy() for key in ("controller", "caller", "observer", "reviewer")}
        self.scope = {
            "pin": self.pin, "dispatch": digest(b"fixture-dispatch"), "account": "offline",
            "scripts": {"gateway": {"name": "gateway", "version": "gateway-v3"},
                        "core": {"name": "core", "version": "core-v3"}},
            "windows": {"full": [START, START + self.data["duration"]],
                        "sentinel": [START, START + self.data["sentinel_end"]]},
            "cutoff": START + 900,
        }
        self.traces = {}
        for role, script in self.scope["scripts"].items():
            calls = [call for call in LEDGER if role == "gateway" or call["core"]]
            seconds = self.data[role + "_trace"]
            self.assertEqual(len(calls), len(seconds))
            self.traces[role] = [dict(call, second=START + offset, version=script["version"])
                                 for call, offset in zip(calls, seconds)]

    def query(self, envelope):
        """Rebuild GraphQL transport fixtures with synthetic script and version metadata."""
        variables = envelope["variables"]
        role = variables["name"]
        self.assertEqual(variables["account"], "offline")
        self.assertEqual(variables["start"], utc(START))
        offsets = self.data[role + "_native"]
        if variables["end"] == utc(START + self.data["sentinel_end"]):
            offsets = [s for s in offsets if s < self.data["sentinel_end"]]
        else:
            self.assertEqual(variables["end"], utc(START + self.data["duration"]))
        count = len(offsets)
        operation = envelope["operationName"]
        self.assertIn(operation, (TOTALS, BUCKETS, CONFIDENCE))
        if operation == BUCKETS:
            rows = [{"dimensions": {"scriptName": role, "scriptVersion": role + "-v3",
                                     "datetime": utc(START + offset), "status": "success"},
                     "sum": {"requests": 1, "errors": 0}} for offset in offsets]
        else:
            rows = [{"dimensions": {"scriptName": role}, "sum": {"requests": count, "errors": 0}}] if count else []
            if rows and operation == CONFIDENCE:
                fields = dict.fromkeys(("estimate", "lower", "upper", "sampleSize"), count)
                rows[0]["confidence"] = [{"sum": {"requests": fields}}]
        account = {"workersInvocationsAdaptive": rows}
        return 200, {"data": {"viewer": {"accounts": [account]}}}

    def assess(self, views):
        expected = metrics.census(self.scope, LEDGER, self.traces)
        metrics.assess(self.scope, expected, views)

    def read(self, attempt, start, finish, query=None):
        times = iter([START + start] * (1 + len(metrics.LIMITS) * 4) + [START + finish])
        clock = lambda: next(times, START + finish)
        result = settlement.capture(self.scope, attempt, query or self.query, clock)
        # A failed transport can end a round before all four views are queried.
        record = json.loads(result)
        record["finished"] = START + finish
        return encode(record)

    def review(self, reads, baseline=1, manifest=None):
        files = {settlement.read_name(i): raw for i, raw in enumerate(reads, start=1)}
        if manifest is None:
            manifest = settlement.receipt(self.scope, reads, baseline)
        settlement.review(self.scope, self.bindings, "fixture-v2", LEDGER, self.traces, manifest, files.__getitem__)


class DiagnosisTests(TrackingFixture):
    def test_query_contract_keeps_foreign_versions_and_outcomes_visible(self):
        self.assertEqual(metrics.DOCUMENT.count("query TenjinTracking"), 3)
        for operation, limit in ((TOTALS, 2), (BUCKETS, 100), (CONFIDENCE, 2)):
            envelope = metrics.request(self.scope, "full", "gateway", operation)
            self.assertEqual(envelope["query"].count("query "), 1)
            text = envelope["query"].split("query " + operation + "(", 1)[1].split("query ", 1)[0]
            self.assertIn("accounts(filter: {accountTag: $account})", text)
            self.assertIn(f"workersInvocationsAdaptive(limit: {limit}", text)
            filters = text.split("workersInvocationsAdaptive", 1)[1].split("filter: {")[1].split("}")[0]
            self.assertEqual(filters.split(), ["scriptName:", "$name", "datetime_geq:", "$start", "datetime_lt:", "$end"])
            if operation == BUCKETS:
                self.assertIn("dimensions { scriptName scriptVersion datetime status }", text)
            if operation == CONFIDENCE:
                self.assertIn("estimate lower upper sampleSize", text)

    def test_archived_timing_projections_identify_only_the_two_disputed_calls(self):
        for name, window in WINDOWS.items():
            self.configure(name)
            for role in ("gateway", "core"):
                trace = window[role + "_trace"]
                delta = metrics.compare_seconds(trace, window[role + "_native"])
                missing = [trace.index(second) + 1 for second in delta.missing]
                disputed = name == "deficit" and role == "gateway"
                self.assertEqual(missing, [7, 12] if disputed else [])
                self.assertEqual(delta.extra, ())
                self.assertEqual(delta.classification, "missing" if disputed else "aligned")
            views = metrics.collect(self.scope, self.query)
            if name == "deficit":
                with self.assertRaisesRegex(Hold, "full/gateway-missing"):
                    self.assess(views)
            else:
                self.assess(views)

    def test_classify_historical_rechecks_without_assuming_ingestion_loss(self):
        self.assertEqual(metrics.diagnose_gateway(WINDOWS["complete"]), "aligned")
        gap = WINDOWS["deficit"]
        self.assertEqual(metrics.diagnose_gateway(gap), "corroborated-deficit-cause-unknown")
        for changed, reason in [
            ({"padded_gateway": gap["gateway_native"] + [-1]}, "check-window-boundaries"),
            ({"preview_gateway": [35]}, "check-preview-selection"),
            ({"sql_total": 17}, "query-surfaces-disagree"),
            ({"sql_samples": [[35, 1], [41, 0], [40, 1]]}, "query-surfaces-disagree"),
            ({"sql_samples": [[35, 0], [41, 0]]}, "insufficient-sql-controls"),
        ]:
            self.assertEqual(metrics.diagnose_gateway({**gap, **changed}), reason)

    def test_equal_totals_cannot_hide_wrong_attribution(self):
        target = self.scope["scripts"]["gateway"]
        envelope = metrics.request(self.scope, "full", "gateway", BUCKETS)
        for field, value, reason in [
            ("status", "unexpected", "invocation-status"),
            ("status", "401", "invocation-status"),
            ("scriptVersion", "other", "version"),
            ("scriptVersion", None, "version"),
            ("scriptName", "other", "foreign-script"),
            ("datetime", "2026-12-30T07:04:36.200Z", "bucket-time"),
        ]:
            with self.subTest(field=field, value=value):
                _, body = self.query(envelope)
                rows = body["data"]["viewer"]["accounts"][0]["workersInvocationsAdaptive"]
                dims = rows[6]["dimensions"]
                if value is None:
                    del dims[field]
                else:
                    dims[field] = value
                with self.assertRaisesRegex(Hold, reason):
                    metrics.project(BUCKETS, 200, body, target)

    def test_generated_bucket_mutations_and_order_invariance(self):
        rng = random.Random(17015)
        original = metrics.collect(self.scope, self.query)
        for key in ("full/gateway", "full/core", "sentinel/gateway"):
            for index in range(len(original[key][BUCKETS]["rows"])):
                with self.subTest(key=key, index=index):
                    views = deepcopy(original)
                    rows = views[key][BUCKETS]["rows"]
                    rng.shuffle(rows)
                    self.assess(views)
                    row = rows.pop(index)
                    with self.assertRaisesRegex(Hold, "missing"):
                        self.assess(views)
                    rows.extend([row, row])
                    with self.assertRaisesRegex(Hold, "extra"):
                        self.assess(views)
                    rows.pop()
                    row["second"] = self.scope["windows"][key.split("/")[0]][1]
                    with self.assertRaisesRegex(Hold, "displaced"):
                        self.assess(views)

    def test_uncertainty_and_transport_fail_closed(self):
        target = self.scope["scripts"]["gateway"]
        for http, body in [(422, {}), (200, {"errors": [{"message": "discard"}]}),
                           (200, {"data": {"viewer": {"accounts": []}}}), (200, None)]:
            with self.assertRaises(Hold):
                metrics.project(TOTALS, http, body, target)
        for operation, field, value, reason in [
            (TOTALS, "errors", 1, "platform-error"),
            (TOTALS, "requests", True, "invalid-count"),
            (CONFIDENCE, "sampleSize", 15, "sampling-uncertain"),
            (CONFIDENCE, "lower", 16, "sampling-uncertain"),
            (CONFIDENCE, "upper", 18, "sampling-uncertain"),
            (CONFIDENCE, "estimate", 16, "sampling-uncertain"),
        ]:
            _, body = self.query(metrics.request(self.scope, "full", "gateway", operation))
            row = body["data"]["viewer"]["accounts"][0]["workersInvocationsAdaptive"][0]
            if operation == CONFIDENCE:
                row["confidence"][0]["sum"]["requests"][field] = value
            else:
                row["sum"][field] = value
            with self.assertRaisesRegex(Hold, reason):
                metrics.project(operation, 200, body, target)
        _, body = self.query(metrics.request(self.scope, "full", "gateway", BUCKETS))
        body["data"]["viewer"]["accounts"][0]["workersInvocationsAdaptive"] = [{}] * 100
        with self.assertRaisesRegex(Hold, "truncation"):
            metrics.project(BUCKETS, 200, body, target)

    def test_empty_core_sentinel_requires_complete_full_control(self):
        views = metrics.collect(self.scope, self.query)
        self.assertEqual(views["sentinel/core"][BUCKETS]["rows"], [])
        self.assess(views)
        for op in (TOTALS, BUCKETS, CONFIDENCE):
            broken = deepcopy(views)
            broken["full/core"][op]["rows"] = []
            with self.assertRaises(Hold):
                self.assess(broken)
            broken = deepcopy(views)
            del broken["sentinel/core"][op]
            with self.assertRaises(Hold):
                self.assess(broken)

    def test_caller_http_and_trace_attribution_are_separate(self):
        self.assertEqual(LEDGER[0]["http"], 401)
        self.assess(metrics.collect(self.scope, self.query))
        for field, value in [("http", 200), ("version", "other"), ("id", 9), ("operation", "other")]:
            traces = deepcopy(self.traces)
            traces["gateway"][0][field] = value
            with self.assertRaises(Hold):
                metrics.census(self.scope, LEDGER, traces)
        self.traces["gateway"][1]["second"] = START
        with self.assertRaisesRegex(Hold, "ambiguous"):
            metrics.census(self.scope, LEDGER, self.traces)

    def test_absent_or_ambiguous_serving_pins_fail_before_comparison(self):
        for field in ("name", "version"):
            for replacement in (None, "", self.scope["scripts"]["core"][field]):
                scope = deepcopy(self.scope)
                scope["scripts"]["gateway"][field] = replacement
                with self.assertRaisesRegex(Hold, "ambiguous-script-" + field):
                    metrics.census(scope, LEDGER, self.traces)


class ReceiptTests(TrackingFixture):
    def test_collector_persists_failed_round_and_resets_real_baseline(self):
        current = START + 50
        reads = {}
        calls = 0

        def query(envelope):
            nonlocal calls, current
            calls += 1
            current += 0.25
            if calls == 14:
                return 503, {"sensitive": "redaction-control"}
            return self.query(envelope)

        def pause(seconds):
            nonlocal current
            current += seconds

        manifest = settlement.settle(self.scope, LEDGER, self.traces, query, lambda: current,
                                     reads.__setitem__, pause)
        self.assertEqual((manifest["status"], manifest["baseline"]), ("matched", 3))
        failed = reads[settlement.read_name(2)]
        self.assertNotIn(b"redaction-control", failed)
        self.assertEqual(json.loads(failed)["views"]["full/gateway"][BUCKETS]["http"], 503)
        settlement.review(self.scope, self.bindings, "fixture-v2", LEDGER, self.traces,
                          manifest, reads.__getitem__)

    def test_collection_stops_at_cutoff_and_retains_failed_read(self):
        current = self.scope["cutoff"] - 1
        reads = {}
        calls = 0

        def query(envelope):
            nonlocal current, calls
            calls += 1
            current += 1
            return self.query(envelope)

        manifest = settlement.settle(self.scope, LEDGER, self.traces, query, lambda: current,
                                     reads.__setitem__, self.fail)
        self.assertEqual((calls, manifest["status"], manifest["baseline"]), (1, "unconfirmed", None))
        self.assertEqual(json.loads(reads[settlement.read_name(1)])["failure"], "read-deadline")

    def test_reconstruct_complete_pair_and_ignore_claimed_verdict(self):
        pair = [self.read(1, 50, 53), self.read(2, 113, 115)]
        self.review(pair)
        self.configure("deficit")
        pair = [self.read(1, 50, 53), self.read(2, 113, 115)]
        manifest = settlement.receipt(self.scope, pair, 1)
        manifest["status"] = "matched"
        with self.assertRaisesRegex(Hold, "gateway-missing"):
            self.review(pair, manifest=manifest)

    def test_read_digests_paths_and_sequence_are_bound(self):
        reads = [self.read(1, 50, 52), self.read(2, 70, 72), self.read(3, 112, 115)]
        manifest = settlement.receipt(self.scope, reads, 1)
        for index in range(len(reads)):
            altered = reads.copy()
            altered[index] += b" "
            with self.assertRaisesRegex(Hold, "receipt-digest"):
                self.review(altered, manifest=manifest)
        with self.assertRaisesRegex(Hold, "missing-or-invalid-read"):
            self.review(reads[:-1], manifest=manifest)
        omitted = deepcopy(manifest)
        del omitted["reads"][1]
        with self.assertRaisesRegex(Hold, "receipt-sequence"):
            self.review(reads, manifest=omitted)
        manifest["reads"][0]["path"] = "../unexpected"
        with self.assertRaisesRegex(Hold, "receipt-path"):
            self.review(reads, manifest=manifest)

    def test_recomputed_hash_cannot_hide_wrong_population_or_scope(self):
        first = self.read(1, 50, 52)
        final = self.read(2, 112, 115)
        for key, value in [("version", "old"), ("status", "unknown"), ("second", START + 5),
                           ("requests", 2), ("errors", 1)]:
            record = json.loads(final)
            record["views"]["full/gateway"][BUCKETS]["rows"][6][key] = value
            with self.assertRaises(Hold):
                self.review([first, encode(record)])
        record = json.loads(final)
        record["views"]["full/core"][TOTALS]["request"] = "forged"
        with self.assertRaisesRegex(Hold, "request-drift"):
            self.review([first, encode(record)])
        self.scope["dispatch"] = "different"
        with self.assertRaisesRegex(Hold, "read-scope"):
            self.review([first, final])

    def test_dwell_starts_at_completion_and_cutoff_is_exclusive(self):
        first = self.read(1, 50, 55)
        for start, finish in [(110, 116), (114.999, 115), (115, 900), (114, 113), (52, 120)]:
            with self.assertRaises(Hold):
                self.review([first, self.read(2, start, finish)])
        self.review([first, self.read(2, 115, 899)])

    def test_delayed_or_failed_intervening_read_resets_baseline(self):
        first = self.read(1, 50, 52)
        next_good = self.read(3, 112, 114)
        final = self.read(4, 174, 176)

        def timeout(_):
            raise TimeoutError("sensitive marker")

        for query in (timeout, lambda _: (503, {"error": "sensitive marker"})):
            failed = self.read(2, 70, 72, query)
            self.assertNotIn(b"sensitive marker", failed)
            with self.assertRaisesRegex(Hold, "interrupted-settlement"):
                self.review([first, failed, next_good])
            self.review([first, failed, next_good, final], baseline=3)
        late = json.loads(self.read(2, 70, 72))
        late["views"]["full/gateway"][BUCKETS]["rows"].pop()
        with self.assertRaisesRegex(Hold, "gateway-missing"):
            self.review([first, encode(late), next_good])
        self.review([first, encode(late), next_good, final], baseline=3)

    def test_configuration_and_payload_must_match_independent_pin(self):
        for name in self.bindings:
            for field in self.pin:
                inconsistent = deepcopy(self.bindings)
                inconsistent[name][field] = "drift"
                with self.assertRaisesRegex(Hold, "binding-drift-" + field):
                    metrics.check_bindings(self.pin, inconsistent, "fixture-v2")
        with self.assertRaisesRegex(Hold, "historical-configuration"):
            metrics.check_bindings(self.pin, self.bindings, self.pin["configuration"])
        with patch.object(metrics, "DOCUMENT", metrics.DOCUMENT + " "):
            with self.assertRaisesRegex(Hold, "query-drift"):
                metrics.check_bindings(self.pin, self.bindings, "fixture-v2")
        with self.assertRaisesRegex(Hold, "ledger-drift"):
            metrics.census(self.scope, LEDGER[:-1], self.traces)
