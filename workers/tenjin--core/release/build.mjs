import { copyFileSync, mkdirSync, mkdtempSync, renameSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const workers = fileURLToPath(new URL('../../', import.meta.url));
const core = 'tenjin--core';
const gateway = 'tenjin--gateway';
const routeModule = 'release/routes.mjs';
const telemetryModule = 'release/telemetry.mjs';

function localFiles(workspace, files, prefix = '') {
  return files.map(file => [join(workspace, file), join(prefix, file)]);
}

const layouts = new Map([
  [core, {
    entrypoint: 'release/worker.mjs',
    files: localFiles(core, [routeModule, telemetryModule, 'release/worker.mjs',
      'workers/core/tracking.mjs', 'workers/core/schema.sql', 'workers/core/tracking.sql']),
  }],
  [gateway, {
    entrypoint: `${gateway}/release/worker.mjs`,
    files: [
      ...localFiles(gateway, ['release/worker.mjs'], gateway),
      ...localFiles(core, [routeModule, telemetryModule], core),
    ],
  }],
]);

const workspace = process.argv[2];
const layout = layouts.get(workspace);
if (!layout || resolve(process.cwd()) !== resolve(workers, workspace)) {
  throw new Error('Use the build script from the requested Tenjin workspace.');
}

const directory = mkdtempSync(join(process.cwd(), '.tracking-build-'));
try {
  for (const [source, target] of layout.files) {
    const file = join(directory, target);
    mkdirSync(dirname(file), { recursive: true });
    copyFileSync(join(workers, source), file);
  }
  writeFileSync(join(directory, 'worker.mjs'), `export { default } from './${layout.entrypoint}';\n`);
  rmSync('dist', { recursive: true, force: true });
  renameSync(directory, 'dist');
} finally {
  rmSync(directory, { recursive: true, force: true });
}
