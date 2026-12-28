import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFileSync, statSync } from 'node:fs';

const eventName = 'tenjin_tracking_span';
const fields = ['attempt', 'duration_ms', 'event', 'index', 'operation', 'outcome', 'phase', 'role'];
const roles = new Set(['gateway', 'core']);
const phases = new Set(['invocation', 'core-rpc', 'd1.read', 'd1.write', 'd1.batch']);
const outcomes = new Set(['success', 'denied', 'error', 'found', 'absent', 'changed', 'unchanged']);
const operations = new Set([
  'experiments/create', 'experiments/get', 'experiments/get-by-name', 'runs/create',
  'runs/get', 'runs/log-parameter', 'runs/log-metric', 'runs/set-tag', 'route-denied',
]);
const attemptPattern = /^[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}$/;
const maxBytes = 2 * 1024 * 1024;

function variants(value) {
  const buffer = Buffer.from(value);
  return new Set([
    value, encodeURIComponent(value), buffer.toString('base64'), buffer.toString('base64url'),
    buffer.toString('hex'), createHash('sha256').update(buffer).digest('hex'),
  ]);
}

function readCapture(paths, sentinels) {
  const total = paths.reduce((sum, path) => sum + statSync(path).size, 0);
  assert.ok(total > 0 && total <= maxBytes, 'Capture is empty or exceeds its private byte limit.');
  const capture = paths.map(path => readFileSync(path, 'utf8')).join('\n');
  for (const sentinel of sentinels) {
    for (const variant of variants(sentinel)) {
      assert.ok(!capture.includes(variant), 'Synthetic protected data appeared in the private capture.');
    }
  }
  const spans = capture.split(/\r?\n/).flatMap(line => {
    if (!line.includes(eventName)) return [];
    const clean = line.replace(/\u001b\[[0-9;]*m/g, '');
    const start = clean.indexOf('{"event":"' + eventName + '"');
    const end = clean.lastIndexOf('}');
    try {
      assert.ok(start >= 0 && end > start);
      return [JSON.parse(clean.slice(start, end + 1))];
    } catch {
      throw new Error('A tracking event in the private capture could not be decoded safely.');
    }
  });
  assert.ok(spans.length > 0 && spans.length <= 512, 'Expected a bounded number of spans.');
  return spans;
}

function group(spans) {
  const attempts = new Map();
  const seen = new Set();
  for (const span of spans) {
    assert.deepEqual(Object.keys(span).sort(), fields, 'Unexpected field in a tracking span.');
    assert.ok(roles.has(span.role) && phases.has(span.phase) && outcomes.has(span.outcome)
      && operations.has(span.operation) && attemptPattern.test(span.attempt)
      && Number.isInteger(span.index) && span.index > 0 && span.index <= 128
      && Number.isFinite(span.duration_ms) && span.duration_ms >= 0 && span.duration_ms <= 60_000,
    'Tracking span values exceeded the approved shape.');
    assert.ok(span.role === 'core' || !span.phase.startsWith('d1.'));
    assert.ok(span.role === 'gateway' || span.phase !== 'core-rpc');
    const identity = [span.attempt, span.role, span.index].join('/');
    assert.ok(!seen.has(identity), 'A role repeats a span index in one attempt.');
    seen.add(identity);
    if (!attempts.has(span.attempt)) attempts.set(span.attempt, []);
    attempts.get(span.attempt).push(span);
  }
  for (const entries of attempts.values()) {
    assert.equal(new Set(entries.map(span => span.operation)).size, 1, 'A correlation crosses operation labels.');
    const gateway = entries.filter(span => span.role === 'gateway');
    const core = entries.filter(span => span.role === 'core');
    assert.equal(gateway.filter(span => span.phase === 'invocation').length, 1);
    assert.equal(gateway.filter(span => span.phase === 'core-rpc').length, core.length ? 1 : 0);
    if (core.length) assert.equal(core.filter(span => span.phase === 'invocation').length, 1);
  }
  return [...attempts.values()];
}

function has(entries, role, phase, outcome) {
  return entries.some(span => span.role === role && span.phase === phase && span.outcome === outcome);
}

function checkP02(attempts) {
  for (const operation of ['experiments/create', 'runs/create', 'runs/log-parameter', 'runs/log-metric', 'runs/get']) {
    assert.ok(attempts.some(spans => spans[0].operation === operation
      && has(spans, 'gateway', 'core-rpc', 'success')
      && has(spans, 'core', 'invocation', 'success')), 'A required stock SDK operation lacks a joined success.');
  }
  assert.ok(attempts.some(spans => spans[0].operation === 'runs/get'
    && has(spans, 'gateway', 'invocation', 'denied') && spans.every(span => span.role === 'gateway')),
  'Missing unauthenticated Gateway denial.');
}

function checkTrackingLoss(attempts) {
  const metric = attempts.filter(entries => entries[0].operation === 'runs/log-metric');
  assert.equal(metric.length, 4, 'Expected two approved attempts and exactly two denied attempts.');
  const [lost, retry, expired, unscoped] = metric;
  assert.ok(has(lost, 'gateway', 'core-rpc', 'error')
    && has(lost, 'core', 'invocation', 'success') && has(lost, 'core', 'd1.write', 'changed'),
  'The lost response lacks a correlated committed write.');
  assert.ok(has(retry, 'gateway', 'core-rpc', 'success')
    && has(retry, 'core', 'invocation', 'success') && has(retry, 'core', 'd1.write', 'unchanged')
    && has(retry, 'core', 'd1.read', 'found') && !has(retry, 'core', 'd1.write', 'changed'),
  'The identical replay lacks authorized no-change readback.');
  for (const denied of [expired, unscoped]) {
    assert.ok(has(denied, 'gateway', 'core-rpc', 'denied')
      && has(denied, 'core', 'invocation', 'denied') && !has(denied, 'core', 'd1.write', 'changed'),
    'A denied call lacks a correlated no-effect verdict.');
  }
}

const [scenario, controlsPath, ...captures] = process.argv.slice(2);
assert.ok(['p02', 'tracking-loss'].includes(scenario) && controlsPath && captures.length);
assert.ok(statSync(controlsPath).size <= 16_384, 'Observation controls exceed their private byte limit.');
const { sentinels } = JSON.parse(readFileSync(controlsPath, 'utf8'));
assert.ok(Array.isArray(sentinels) && sentinels.length >= 4
  && sentinels.every(sentinel => typeof sentinel === 'string' && sentinel.length >= 16));
const spans = readCapture(captures, sentinels);
const attempts = group(spans);
assert.ok(attempts.some(entries => entries[0].operation === 'route-denied'
  && has(entries, 'gateway', 'invocation', 'denied') && entries.every(span => span.role === 'gateway')),
'Missing a denied Gateway route without Core traffic.');
if (scenario === 'p02') checkP02(attempts);
else checkTrackingLoss(attempts);

console.log(JSON.stringify({
  scenario,
  spans: spans.length,
  paired: attempts.filter(entries => entries.some(span => span.role === 'core')).length,
  gatewayOnly: attempts.filter(entries => entries.every(span => span.role === 'gateway')).length,
  changed: spans.filter(span => span.role === 'core' && span.outcome === 'changed').length,
  unchanged: spans.filter(span => span.role === 'core' && span.outcome === 'unchanged').length,
  denied: spans.filter(span => span.role === 'gateway' && span.phase === 'invocation' && span.outcome === 'denied').length,
  redaction: 'passed',
}));
