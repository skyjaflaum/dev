import assert from 'node:assert/strict';

for (const permission of ['net', 'fs.write', 'child']) {
  assert.equal(process.permission.has(permission), false);
}

let fetchAttempts = 0;
globalThis.fetch = async () => {
  fetchAttempts += 1;
  throw new Error('Unexpected network request in Catalog inference fixture');
};

await import('../upstream/scripts/inference-smoke.mjs');
assert.equal(fetchAttempts, 0);
console.log('Completed the original inference fixture with zero fetch attempts');
