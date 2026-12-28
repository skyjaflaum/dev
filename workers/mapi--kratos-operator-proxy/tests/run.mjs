import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const receipt = 'PASS loopback capacity operator proxy scope, projection and redaction\n';

if (process.version !== 'v26.14.0') {
  throw new Error('Expected Node.js v26.14.0');
}
if (process.argv.length !== 2) {
  throw new Error('Usage: node tests/run.mjs');
}

const bootstrapPath = fileURLToPath(new URL('./bootstrap.mjs', import.meta.url));
const proxyPath = fileURLToPath(new URL('../upstream/src/workers/kratos/capacity-operator-local-proxy.mjs', import.meta.url));
const testPath = fileURLToPath(new URL('../upstream/src/workers/kratos/capacity-operator-local-proxy.test.mjs', import.meta.url));
const child = spawnSync(process.execPath, [
  '--permission',
  `--allow-fs-read=${bootstrapPath}`,
  `--allow-fs-read=${proxyPath}`,
  `--allow-fs-read=${testPath}`,
  bootstrapPath
], {
  env: {},
  encoding: 'utf8',
  timeout: 5000,
  killSignal: 'SIGKILL',
  maxBuffer: 4096
});

if (child.error !== undefined || child.signal !== null || child.status !== 0 || child.stdout !== receipt) {
  throw new Error('direct fixture failed');
}

process.stdout.write(receipt);
