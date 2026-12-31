import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import test from 'node:test';
import { fileURLToPath } from 'node:url';

const source = fileURLToPath(new URL('./admin-proxy.mjs', import.meta.url));
const runner = fileURLToPath(new URL('./run.mjs', import.meta.url));

test('Kratos admin proxy handles the nine offline fixture cases', () => {
  const stdout = execFileSync(process.execPath, [
    '--permission',
    `--allow-fs-read=${source}`,
    `--allow-fs-read=${runner}`,
    runner,
  ], {
    encoding: 'utf8',
    env: {},
    timeout: 15_000,
  });

  const result = JSON.parse(stdout);
  assert.equal(result.cases.length, 9);
  assert.equal(result.environmentVariables, 0);
  assert.equal(result.networkPermission, false);
  assert.equal(result.filesystemWritePermission, false);
  assert.equal(result.ambientFetchCalls, 0);
});
