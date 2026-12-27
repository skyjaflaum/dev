import assert from 'node:assert/strict';
delete process.env.__CF_USER_TEXT_ENCODING;
assert.deepEqual(Object.keys(process.env), []);
for (const permission of ['net', 'fs.write', 'child', 'worker', 'addons', 'ffi']) {
  assert.equal(process.permission.has(permission), false);
}
let outbound = 0;
globalThis.fetch = () => {
  outbound += 1;
  throw new Error('Unexpected ambient fetch in Probe unit suite');
};
process.on('exit', () => {
  console.log(`Ambient fetch calls: ${outbound}`);
  if (outbound) process.exitCode = 1;
});
