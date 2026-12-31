import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { test } from 'node:test';
import { verifyProtectedEqual } from './safe-fixture-check.mjs';

test('protected comparison reports no compared values, including on failure', () => {
  verifyProtectedEqual({payload: Buffer.from('same')}, {payload: Buffer.from('same')});
  const marker = 'synthetic-private-canary';
  const result = spawnSync(process.execPath, ['--input-type=module', '-e', `
    import { verifyProtectedEqual } from './safe-fixture-check.mjs';
    verifyProtectedEqual({payload: process.env.MARKER}, {payload: 'different'});
  `], {cwd: new URL('.', import.meta.url), env: {...process.env, MARKER: marker}, encoding: 'utf8'});
  assert.notEqual(result.status, 0);
  assert.match(result.stderr, /protected fixture comparison failed/);
  assert.equal((result.stdout + result.stderr).includes(marker), false);
});
