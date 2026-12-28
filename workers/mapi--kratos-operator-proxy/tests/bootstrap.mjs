import assert from 'node:assert/strict';

if (process.platform === 'darwin') {
  delete process.env.__CF_USER_TEXT_ENCODING;
}

assert.deepEqual(Object.keys(process.env), []);
assert.ok(process.permission, 'permission API unavailable');
for (const permission of ['net', 'fs.write', 'child', 'worker', 'addons', 'ffi']) {
  assert.equal(process.permission.has(permission), false);
}

let fetchCalls = 0;
globalThis.fetch = () => {
  fetchCalls += 1;
  throw new Error('network access denied');
};

try {
  await import(new URL('../upstream/src/workers/kratos/capacity-operator-local-proxy.test.mjs', import.meta.url));
} finally {
  assert.equal(fetchCalls, 0);
}
