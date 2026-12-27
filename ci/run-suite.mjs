import { spawn } from 'node:child_process';
import { once } from 'node:events';
import { mkdtempSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { unpack } from './worker-artifact.mjs';

const [kind, id, artifacts] = process.argv.slice(2);
if (!['integration', 'e2e'].includes(kind)) throw new Error('Expected integration or e2e.');
const catalog = JSON.parse(readFileSync('ci/catalog.json', 'utf8'));
if (!Object.hasOwn(catalog[kind], id)) throw new Error('Suite is absent from the catalog.');
const suite = catalog[kind][id];

function repoPath(path) {
  if (typeof path !== 'string' || !/^(?:[a-z0-9_.-]+\/)+[a-z0-9_.-]+$/i.test(path) ||
      path.split('/').some(part => part === '.' || part === '..')) throw new Error('Invalid suite path.');
  return path;
}

const spec = repoPath(suite.spec);
const harness = await import(pathToFileURL(resolve(repoPath(suite.harness))).href);
const scratch = mkdtempSync(join(tmpdir(), 'worker-suite-'));
try {
  const workers = Object.fromEntries(suite.workers.map(worker => [worker, unpack(
    join(artifacts, `worker-${worker}`), worker, process.env.GITHUB_SHA, join(scratch, worker),
  )]));
  const running = await harness.start({ workers, scratch, frontend: suite.frontend, inputs: suite.inputs });
  try {
    const env = { ...process.env, ...running.env, CI_WORKER_ARTIFACTS: JSON.stringify(workers) };
    const filter = `${spec.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}$`;
    const [command, ...args] = kind === 'integration' || suite.runner === 'node'
      ? [process.execPath, '--test', spec]
      : ['npm', 'exec', '--offline', '--no', '--', 'playwright', 'test', filter];
    // Keep the harness responsive to requests and runtime output while the test process runs.
    const child = spawn(command, args, { env, stdio: 'inherit' });
    const [code, signal] = await once(child, 'close');
    if (code !== 0) throw new Error(`${kind} suite ${id} ended with ${signal ?? `exit code ${code}`}.`);
  } finally {
    await running.close();
  }
} finally {
  rmSync(scratch, { recursive: true, force: true });
}
