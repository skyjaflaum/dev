import { spawnSync } from 'node:child_process';

const result = spawnSync(process.execPath, [
  '--permission',
  '--allow-fs-read=.',
  '--allow-fs-read=../../node_modules/typescript',
  '--allow-fs-read=./node_modules/typescript',
  '--import', './test-support/no-network.mjs',
  '--import', './test-support/resolve-typescript.mjs',
  './upstream/apps/backup/test/backup.test.ts',
], { env: {}, stdio: 'inherit' });

if (result.error) throw result.error;
process.exitCode = result.status ?? 1;
