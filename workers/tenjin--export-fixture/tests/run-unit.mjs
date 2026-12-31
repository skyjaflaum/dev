import { spawnSync } from 'node:child_process';
import { mkdtempSync, realpathSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const fixtureTemp = realpathSync(mkdtempSync(join(tmpdir(), 'tenjin-export-unit-')));
const sourceRoot = fileURLToPath(new URL('../upstream/', import.meta.url));
const tests = [
  'durable-state',
  'local-workflow',
  'private-access',
  'recovery-authority',
  'recovery-diagnostics',
  'recovery-orchestrator',
  'scheduled-recovery',
].map(name => `tests/t06/${name}.test.mjs`);

try {
  const result = spawnSync(process.execPath, [
    '--permission',
    '--allow-fs-read=.',
    `--allow-fs-read=${fixtureTemp}`,
    `--allow-fs-write=${fixtureTemp}`,
    '--test',
    '--test-isolation=none',
    ...tests,
  ], {
    cwd: sourceRoot,
    env: { TMPDIR: fixtureTemp, TENJIN_R2_LIVE: '0' },
    stdio: 'inherit',
  });
  if (result.error) throw result.error;
  process.exitCode = result.status ?? 1;
} finally {
  rmSync(fixtureTemp, { recursive: true, force: true });
}
