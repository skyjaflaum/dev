import assert from 'node:assert/strict';
import { run } from 'node:test';
import { tap } from 'node:test/reporters';
import { fileURLToPath } from 'node:url';

const args = process.argv.slice(2);
const dispatch = args.length === 1 && args[0] === '--dispatch';
assert.ok(args.length === 0 || dispatch, 'Usage: run-helpers.mjs [--dispatch]');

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
const dispatchExpected = [
  'the Worker sender persists the chosen delay with the current fenced attempt',
  'a lost response persists an ambiguous fenced retry with the same delivery identity',
  'private permit and live fence are required before every synthetic send',
  'permit denial and outage never repeat an ambiguous settlement',
  'signed and unsigned synthetic deliveries preserve MLflow wire bytes; an unreadable key suppresses sending',
];
const selected = dispatch ? dispatchExpected : expected;
const files = (dispatch ? ['mlflow-retry.test.mjs'] : ['mlflow-profile.test.mjs', 'mlflow-retry.test.mjs', 'observability.test.mjs'])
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
console.log(`Completed ${selected.length} pinned ${dispatch ? 'dispatch' : 'helper'} cases with zero fetch attempts`);
