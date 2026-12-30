import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { appendFileSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { test } from 'node:test';
import { unpack } from './worker-artifact.mjs';

const commit = 'a'.repeat(40);
const release = {
  worker: 'fixture--demo', name: '@skyjaflaum/demo', version: '1.0.0', tarball: 'skyjaflaum-demo-1.0.0.tgz',
};

function fixture(t, files, packForTests) {
  const cwd = mkdtempSync(join(tmpdir(), 'worker-artifact-test-'));
  t.after(() => rmSync(cwd, { recursive: true, force: true }));
  const workspace = join(cwd, 'workers', release.worker);
  mkdirSync(workspace, { recursive: true });
  writeFileSync(join(cwd, 'package.json'), JSON.stringify({ private: true, workspaces: ['workers/*'] }));
  writeFileSync(join(workspace, 'package.json'), JSON.stringify({
    private: true, name: 'demo', version: release.version, scripts: { build: 'node build.mjs' },
    license: 'MIT', skyjaflaum: { files, packForTests },
  }));
  writeFileSync(join(workspace, 'LICENSE'), 'Fixture notice\n');
  writeFileSync(join(workspace, 'build.mjs'), `
    import { mkdirSync, writeFileSync } from 'node:fs';
    mkdirSync('dist');
    writeFileSync('dist/worker.mjs', 'export default {}');
  `);
  const script = fileURLToPath(new URL('./worker-artifact.mjs', import.meta.url));
  const result = (candidates = [release]) => spawnSync(process.execPath,
    [script, 'build', release.worker, 'output'],
    { cwd, encoding: 'utf8', env: {
      ...process.env, npm_config_cache: join(cwd, 'npm-cache'),
      GITHUB_SHA: commit, CI_PUBLISH: JSON.stringify(candidates),
    } });
  return { cwd, result, script, output: join(cwd, 'output') };
}

test('the tested tarball can be unpacked and changed bytes fail verification', t => {
  const { cwd, output, result } = fixture(t, ['dist/worker.mjs']);
  const build = result();
  assert.equal(build.status, 0, build.stderr);
  const worker = unpack(output, release.worker, commit, join(cwd, 'unpacked'));
  assert.equal(readFileSync(worker, 'utf8'), 'export default {}');
  appendFileSync(join(output, release.tarball), 'tampered');
  assert.throws(() => unpack(output, release.worker, commit, join(cwd, 'tampered')), /integrity/);
});

test('release rejects extra build output', t => {
  const build = fixture(t, []).result();
  assert.notEqual(build.status, 0);
  assert.match(build.stderr, /explicit workspace package file list/);
});

test('normal build artifacts are bound to their source commit', t => {
  const { cwd, output, result } = fixture(t, []);
  const build = result([]);
  assert.equal(build.status, 0, build.stderr);
  const worker = unpack(output, release.worker, commit, join(cwd, 'unused'));
  assert.equal(readFileSync(worker, 'utf8'), 'export default {}');
  assert.throws(() => unpack(output, release.worker, 'b'.repeat(40), join(cwd, 'unused')), /does not match CI/);
});

test('pack-only qualification verifies an archive and cannot publish it', t => {
  const trial = { ...release, version: '1.1.0', tarball: 'skyjaflaum-demo-1.1.0.tgz' };
  const { cwd, output, result, script } = fixture(t, ['dist/worker.mjs'], { name: trial.name, version: trial.version });
  const build = result([]);
  assert.equal(build.status, 0, build.stderr);
  const receipt = JSON.parse(readFileSync(join(output, 'receipt.json'), 'utf8'));
  assert.equal(receipt.release, undefined);
  assert.equal(receipt.qualification.name, trial.name);
  assert.equal(receipt.qualification.version, trial.version);
  const check = spawnSync(process.execPath, [script, 'verify-pack', release.worker, 'output'], {
    cwd, encoding: 'utf8', env: { ...process.env, GITHUB_SHA: commit },
  });
  assert.equal(check.status, 0, check.stderr);
  assert.deepEqual(JSON.parse(check.stdout).verifiedPack, {
    ...trial, commit, integrity: receipt.qualification.integrity,
  });
  assert.deepEqual(receipt.qualification.files, ['LICENSE', 'dist/worker.mjs', 'package.json']);
  const worker = unpack(output, release.worker, commit, join(cwd, 'unpacked'));
  assert.equal(readFileSync(worker, 'utf8'), 'export default {}');
  const publish = spawnSync(process.execPath, [script, 'publish', '-', 'output'], {
    cwd, encoding: 'utf8', env: { ...process.env, GITHUB_SHA: commit, CI_CANDIDATE: JSON.stringify(trial) },
  });
  assert.notEqual(publish.status, 0);
  assert.match(publish.stderr, /does not match the publish matrix/);
});
