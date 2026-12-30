import assert from 'node:assert/strict';
import { run } from 'node:test';
import { tap } from 'node:test/reporters';
import { fileURLToPath } from 'node:url';

const args = process.argv.slice(2);
const mode = args.length === 0 ? 'helper' : args.length === 1 && ['--dispatch', '--dispatch-ambiguous', '--dispatch-permit-fence', '--dispatch-retry', '--dispatch-settlement-once', '--dispatch-wire-bytes', '--queue', '--outbound', '--outbound-http-400', '--outbound-lease-ambiguity', '--outbound-preflight-hold', '--outbound-response-bound', '--outbound-signer-hold', '--safety', '--local-sender'].includes(args[0]) ? args[0].slice(2) : null;
assert.ok(mode, 'Usage: run-helpers.mjs [--dispatch|--dispatch-ambiguous|--dispatch-permit-fence|--dispatch-retry|--dispatch-settlement-once|--dispatch-wire-bytes|--queue|--outbound|--outbound-http-400|--outbound-lease-ambiguity|--outbound-preflight-hold|--outbound-response-bound|--outbound-signer-hold|--safety|--local-sender]');

for (const permission of ['net', 'fs.write', 'child']) {
  assert.equal(process.permission.has(permission), false);
}

let fetchAttempts = 0;
globalThis.fetch = async () => {
  fetchAttempts += 1;
  throw new Error('Unexpected network request in Background helper tests');
};

const expected = [
  'MLflow signing preserves the exact bytes and unsigned sends omit signature',
  'malformed identifiers, timestamps, payload and keys are rejected',
  'bounded exponential retry honors valid delay seconds and HTTP dates',
  'malformed and inapplicable Retry-After values never escape bounds',
  'bounded invocation events preserve outcomes, redact errors, and tolerate sink failure',
  'ordinary dispatch outcomes stay bounded and distinct',
];
const dispatchRetryCase = 'the Worker sender persists the chosen delay with the current fenced attempt';
const dispatchAmbiguousCase = 'a lost response persists an ambiguous fenced retry with the same delivery identity';
const dispatchPermitFenceCase = 'private permit and live fence are required before every synthetic send';
const dispatchSettlementOnceCase = 'permit denial and outage never repeat an ambiguous settlement';
const dispatchWireBytesCase = 'signed and unsigned synthetic deliveries preserve MLflow wire bytes; an unreadable key suppresses sending';
const dispatchExpected = [
  dispatchRetryCase,
  dispatchAmbiguousCase,
  dispatchPermitFenceCase,
  dispatchSettlementOnceCase,
  dispatchWireBytesCase,
];
const queueExpected = [
  'queue retry is reported as invocation completion, not delivery success',
];
const outboundResponseBoundCase = 'signs original bytes with the exact version and bounds the response';
const outboundHttp400Case = 'HTTP 400 settles as failed and retains the failed telemetry outcome';
const outboundSignerHoldCase = 'denied, unavailable, malformed and wrong-version signer results are held before send';
const outboundPreflightHoldCase = 'foreign scope, changed route, wrong leaf and missing bindings hold without I/O';
const outboundLeaseAmbiguityCase = 'a stale lease cannot send, and receiver ambiguity has no settlement';
const outboundExpected = [
  outboundResponseBoundCase,
  outboundHttp400Case,
  outboundSignerHoldCase,
  outboundPreflightHoldCase,
  outboundLeaseAmbiguityCase,
];
const safetyExpected = [
  'a failed receipt observer does not retry an acknowledged message',
];
const localSenderExpected = ['disabled or missing signing key holds without sending'];
const modes = {
  'local-sender': {
    selected: localSenderExpected,
    files: ['mlflow-local-sender.test.mjs'],
  },
  helper: {
    selected: expected,
    files: ['mlflow-profile.test.mjs', 'mlflow-retry.test.mjs', 'observability.test.mjs'],
  },
  dispatch: {
    selected: dispatchExpected,
    files: ['mlflow-retry.test.mjs'],
  },
  'dispatch-ambiguous': {
    selected: [dispatchAmbiguousCase],
    files: ['mlflow-retry.test.mjs'],
  },
  'dispatch-permit-fence': {
    selected: [dispatchPermitFenceCase],
    files: ['mlflow-retry.test.mjs'],
  },
  'dispatch-retry': {
    selected: [dispatchRetryCase],
    files: ['mlflow-retry.test.mjs'],
  },
  'dispatch-settlement-once': {
    selected: [dispatchSettlementOnceCase],
    files: ['mlflow-retry.test.mjs'],
  },
  'dispatch-wire-bytes': {
    selected: [dispatchWireBytesCase],
    files: ['mlflow-retry.test.mjs'],
  },
  queue: {
    selected: queueExpected,
    files: ['observability.test.mjs'],
  },
  outbound: {
    selected: outboundExpected,
    files: ['dispatch.test.mjs'],
  },
  'outbound-http-400': {
    selected: [outboundHttp400Case],
    files: ['dispatch.test.mjs'],
  },
  'outbound-lease-ambiguity': {
    selected: [outboundLeaseAmbiguityCase],
    files: ['dispatch.test.mjs'],
  },
  'outbound-preflight-hold': {
    selected: [outboundPreflightHoldCase],
    files: ['dispatch.test.mjs'],
  },
  'outbound-response-bound': {
    selected: [outboundResponseBoundCase],
    files: ['dispatch.test.mjs'],
  },
  'outbound-signer-hold': {
    selected: [outboundSignerHoldCase],
    files: ['dispatch.test.mjs'],
  },
  safety: {
    selected: safetyExpected,
    files: ['mlflow-fixture-safety.test.mjs'],
  },
};
const { selected, files: selectedFiles } = modes[mode];
const files = selectedFiles
  .map(name => fileURLToPath(new URL(`../experiments/outbound-hosted/${name}`, import.meta.url)));
const tests = run({
  files,
  isolation: 'none',
  testNamePatterns: selected.map(name => new RegExp(`^${RegExp.escape(name)}$`)),
});

const completed = [];
let selectedFailure = false;
tests.on('test:pass', ({ name, skip, todo }) => {
  if (skip !== undefined || todo !== undefined) {
    if (selected.includes(name)) selectedFailure = true;
  } else {
    completed.push(name);
  }
});
tests.on('test:fail', () => {
  selectedFailure = true;
});
for await (const chunk of tests.compose(tap)) process.stdout.write(chunk);

assert.equal(selectedFailure, false, 'A selected helper case failed, skipped, or is todo');
assert.deepEqual(completed.sort(), [...selected].sort());
assert.equal(fetchAttempts, 0);
console.log(`Completed ${selected.length} pinned ${mode} cases with zero fetch attempts`);
