import assert from 'node:assert/strict';

delete process.env.__CF_USER_TEXT_ENCODING;
assert.deepEqual(Object.keys(process.env), []);
for (const scope of ['net', 'fs.write', 'child', 'worker', 'addons', 'ffi']) {
  assert.equal(process.permission.has(scope), false, `${scope} must be denied`);
}

let ambientFetchCalls = 0;
globalThis.fetch = () => {
  ambientFetchCalls += 1;
  throw new Error('Unexpected ambient fetch in the Tenjin Gateway fixture');
};

process.on('exit', () => {
  console.log(`Ambient fetch calls: ${ambientFetchCalls}`);
  if (ambientFetchCalls > 0) process.exitCode = 1;
});
