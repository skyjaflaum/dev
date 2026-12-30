import assert from 'node:assert/strict';
import { execFile } from 'node:child_process';
import { isAbsolute } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { promisify } from 'node:util';

const execute = promisify(execFile);
const driver = fileURLToPath(new URL('p02/sdk.py', import.meta.url));
const marker = 'PASS stock MLflow SDK create experiment and run, log and read, duplicate and immutable parameter';

export async function checkP02(env) {
  const { TENJIN_PYTHON, TENJIN_P02_SCRATCH, TENJIN_P02_URL, TENJIN_P02_TOKEN } = env;
  assert.ok(TENJIN_PYTHON && isAbsolute(TENJIN_PYTHON), 'Use the checksum-verified fixture Python executable.');
  assert.ok(TENJIN_P02_SCRATCH && isAbsolute(TENJIN_P02_SCRATCH));
  assert.ok(TENJIN_P02_TOKEN?.startsWith('p02-fixture-'));
  const origin = new URL(TENJIN_P02_URL);
  assert.equal(origin.protocol, 'http:');
  assert.equal(origin.hostname, '127.0.0.1');
  const options = {
    cwd: TENJIN_P02_SCRATCH,
    env: {
      HOME: TENJIN_P02_SCRATCH,
      TMPDIR: TENJIN_P02_SCRATCH,
      PYTHONNOUSERSITE: '1',
      MLFLOW_ENABLE_TELEMETRY: 'false',
      MLFLOW_TRACKING_TOKEN: TENJIN_P02_TOKEN,
      TENJIN_URL: origin.origin,
    },
    timeout: 30_000,
  };
  try {
    const { stdout: version } = await execute(TENJIN_PYTHON, [
      '-B', '-c', 'from importlib.metadata import version; print(version("mlflow"))',
    ], options);
    assert.equal(version.trim(), '3.18.0');
    const { stdout } = await execute(TENJIN_PYTHON, ['-B', driver], options);
    assert.ok(stdout.trim().split('\n').includes(marker));
  } catch {
    throw new Error('The isolated stock SDK fixture did not return the expected version and acceptance marker.');
  }
}

if (process.argv[1] && pathToFileURL(process.argv[1]).href === import.meta.url) {
  await checkP02(process.env);
  console.log('P02 stock SDK acceptance marker verified.');
}
