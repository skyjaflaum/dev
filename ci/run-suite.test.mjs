import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';

test('the suite child can receive asynchronous work from its harness', t => {
  const directory = mkdtempSync(join(tmpdir(), 'worker-suite-test-'));
  t.after(() => rmSync(directory, { recursive: true, force: true }));
  mkdirSync(join(directory, 'ci'));
  mkdirSync(join(directory, 'tests'));
  writeFileSync(join(directory, 'ci/catalog.json'), JSON.stringify({
    integration: { fixture: { spec: 'tests/fixture.mjs', harness: 'tests/harness.mjs', workers: [] } },
  }));
  writeFileSync(join(directory, 'tests/harness.mjs'), `
    import { existsSync, writeFileSync } from 'node:fs';
    import { join } from 'node:path';
    export function start({ scratch }) {
      const marker = join(scratch, 'ready');
      const request = join(scratch, 'request');
      const timer = setInterval(() => {
        if (existsSync(request)) writeFileSync(marker, 'ready');
      }, 10);
      return { env: { READY_MARKER: marker, REQUEST_MARKER: request }, close: () => clearInterval(timer) };
    }
  `);
  writeFileSync(join(directory, 'tests/fixture.mjs'), `
    import { existsSync, writeFileSync } from 'node:fs';
    import { setTimeout } from 'node:timers/promises';
    const deadline = Date.now() + 2_000;
    writeFileSync(process.env.REQUEST_MARKER, 'started');
    while (!existsSync(process.env.READY_MARKER)) {
      if (Date.now() >= deadline) throw new Error('The harness could not run while the child was active.');
      await setTimeout(10);
    }
    console.log('Asynchronous harness work reached the suite.');
  `);
  const script = fileURLToPath(new URL('./run-suite.mjs', import.meta.url));
  const env = { ...process.env };
  delete env.NODE_TEST_CONTEXT;
  const result = spawnSync(process.execPath, [script, 'integration', 'fixture', 'artifacts'], {
    cwd: directory, encoding: 'utf8', timeout: 10_000, env,
  });
  assert.equal(result.status, 0, result.error?.message ?? result.stdout + result.stderr);
  assert.match(result.stdout, /Asynchronous harness work reached the suite/);
});
