import assert from 'node:assert/strict';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { unpack } from '../ci/worker-artifact.mjs';
import { checkP02 } from '../tests/tenjin/p02-sdk.mjs';
import { start } from '../tests/tenjin/p02-workerd.mjs';
import { attemptCanary, bodyCanary, queryCanary } from '../tests/tenjin/p02/canaries.mjs';

const [artifacts] = process.argv.slice(2);
if (!artifacts || !/^[0-9a-f]{40}$/.test(process.env.GITHUB_SHA ?? '')) {
  throw new Error('Supply the checked artifact directory and its exact source SHA.');
}
const scratch = mkdtempSync(join(tmpdir(), 'tenjin-p02-working-'));
const workers = ['tenjin--gateway', 'tenjin--core'];
try {
  const ready = await start({
    scratch,
    workers: Object.fromEntries(workers.map(worker => [worker, unpack(
      join(artifacts, 'worker-' + worker), worker, process.env.GITHUB_SHA, join(scratch, worker),
    )])),
  });
  try {
    const origin = new URL(ready.env.TENJIN_P02_URL);
    const deniedRead = new URL('/api/2.0/mlflow/runs/get', origin);
    deniedRead.searchParams.set('probe', queryCanary);
    const anonymous = await fetch(deniedRead, {
      headers: { 'x-tenjin-tracking-attempt': attemptCanary },
      redirect: 'error',
      signal: AbortSignal.timeout(5_000),
    });
    assert.equal(anonymous.status, 401);
    const deniedRoute = await fetch(new URL('/api/2.0/mlflow/registered-models/create', origin), {
      method: 'POST',
      headers: {
        authorization: 'Bearer ' + ready.env.TENJIN_P02_TOKEN,
        'content-type': 'application/json',
        'x-tenjin-tracking-attempt': attemptCanary,
      },
      body: JSON.stringify({ name: bodyCanary }),
      redirect: 'error',
      signal: AbortSignal.timeout(5_000),
    });
    assert.equal(deniedRoute.status, 404);
    const before = await ready.readback();
    assert.deepEqual(before, { experiments: 0, runs: 0, parameters: 0, blueParameters: 0, metrics: 0 });
    await checkP02({ TENJIN_PYTHON: process.env.TENJIN_PYTHON, ...ready.env });
    const after = await ready.readback();
    assert.deepEqual(after, { experiments: 1, runs: 1, parameters: 1, blueParameters: 1, metrics: 1 });
    console.log(JSON.stringify({ before, after, sdk: 'passed' }));
  } finally {
    await ready.close();
  }
} finally {
  rmSync(scratch, { recursive: true, force: true });
}
