import assert from 'node:assert/strict';
import { run } from 'node:test';
import { tap } from 'node:test/reporters';
import { fileURLToPath } from 'node:url';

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
const files = ['mlflow-profile.test.mjs', 'mlflow-retry.test.mjs', 'observability.test.mjs']
  .map(name => fileURLToPath(new URL(`../experiments/outbound-hosted/${name}`, import.meta.url)));
const tests = run({
  files,
  isolation: 'none',
  testNamePatterns: expected.map(name => new RegExp(`^${RegExp.escape(name)}$`)),
});

const passed = [];
tests.on('test:pass', ({ name, skip, todo }) => {
  if (!skip && !todo) passed.push(name);
});
tests.on('test:fail', () => {
  process.exitCode = 1;
});
for await (const chunk of tests.compose(tap)) process.stdout.write(chunk);

assert.deepEqual(passed.sort(), expected.sort());
assert.equal(fetchAttempts, 0);
console.log(`Completed ${expected.length} pinned helper cases with zero fetch attempts`);
