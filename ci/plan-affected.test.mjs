import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { test } from 'node:test';
import { planAffected } from './plan-affected.mjs';

function fixture(t, extraWorkers = 0) {
  const root = mkdtempSync(join(tmpdir(), 'worker-plan-'));
  t.after(() => rmSync(root, { recursive: true, force: true }));
  function put(path, contents = '') {
    const target = join(root, path);
    mkdirSync(dirname(target), { recursive: true });
    writeFileSync(target, typeof contents === 'string' ? contents : JSON.stringify(contents));
  }
  function worker(id, fields) {
    put('workers/' + id + '/package.json', {
      name: '@skyaflaum/' + id, version: '0.1.0', scripts: { build: 'node build.mjs', test: 'node --test' },
      ...fields,
    });
  }

  worker('mapi--auth', { dependencies: { '@fixture/auth': '1.0.0' } });
  worker('demo--foo');
  worker('demo--gateway');
  for (let i = 0; i < extraWorkers; i++) worker('fixture--worker-' + i);
  put('workers/demo--plans-only/README.md');
  put('packages/auth/package.json', {
    name: '@fixture/auth', dependencies: { '@fixture/shared': '1.0.0' },
  });
  put('packages/shared/package.json', { name: '@fixture/shared' });
  put('crates/base/Cargo.toml');
  put('crates/wrapper/Cargo.toml');
  put('tests/demo/contract.integration.test.ts');
  put('tests/demo/sign-in.spec.ts');
  put('tests/demo/harness.mjs');
  put('frontends/foo/src/app.ts');

  const catalog = {
    dependencies: {
      'crates/base': ['crates/wrapper'],
      'crates/wrapper': ['packages/auth'],
    },
    integration: {
      'foo-auth': {
        harness: 'tests/demo/harness.mjs',
        spec: 'tests/demo/contract.integration.test.ts',
        workers: ['demo--foo', 'mapi--auth'],
        inputs: ['tests/fixtures/auth/**'],
      },
    },
    e2e: {
      'foo-sign-in': {
        harness: 'tests/demo/harness.mjs',
        spec: 'tests/demo/sign-in.spec.ts',
        workers: ['demo--foo', 'mapi--auth', 'demo--gateway'],
        inputs: ['frontends/foo/**', 'tests/fixtures/auth/**'],
        frontend: 'frontends/foo',
      },
    },
    release: { 'mapi--auth': '@skyjaflaum/mapi-auth' },
  };
  put('ci/catalog.json', catalog);
  const plan = (files, options = {}) => planAffected(root, { paths: JSON.stringify(files), ...options });
  return { root, put, worker, plan, catalog };
}

test('a Worker owns its unit job and pulls in all runtime participants only for build', t => {
  const { plan } = fixture(t);
  const { selected, reasons } = plan(['workers/mapi--auth/src/index.ts']);
  assert.deepEqual(selected, {
    unit: ['mapi--auth'],
    build: ['demo--foo', 'demo--gateway', 'mapi--auth'],
    integration: ['foo-auth'],
    e2e: ['foo-sign-in'],
    publish: [],
  });
  assert.equal(reasons.build.get('demo--gateway'), 'required by e2e suite foo-sign-in');
});

test('reverse build dependencies cross npm workspaces and explicitly registered Rust crates', t => {
  const { plan } = fixture(t);
  for (const file of ['packages/shared/src/util.ts', 'crates/base/src/lib.rs']) {
    const { selected, fallback } = plan([file]);
    assert.deepEqual(selected.unit, ['mapi--auth']);
    assert.deepEqual(selected.integration, ['foo-auth']);
    assert.equal(fallback, undefined);
  }
});

test('suite specs and declared inputs select only consumers', t => {
  const { plan } = fixture(t);
  const { selected } = plan(['tests/demo/sign-in.spec.ts', 'frontends/foo/src/app.ts']);
  assert.deepEqual(selected.e2e, ['foo-sign-in']);
  assert.deepEqual(selected.integration, []);
  assert.deepEqual(selected.unit, []);
  const fixtureChange = plan(['tests/fixtures/auth/case.json']).selected;
  assert.deepEqual(fixtureChange.e2e, ['foo-sign-in']);
  assert.deepEqual(fixtureChange.integration, ['foo-auth']);
});

test('both supplied rename sides participate in selection', t => {
  const { plan } = fixture(t);
  const { selected } = plan(['workers/mapi--auth/src/old.ts', 'workers/demo--foo/src/new.ts']);
  assert.deepEqual(selected.unit, ['demo--foo', 'mapi--auth']);
});

test('docs-only and empty changes skip all matrices', t => {
  const { plan } = fixture(t);
  for (const files of [[], ['docs/assets/example.png', 'workers/mapi--auth/README.md']]) {
    assert.deepEqual(plan(files).selected, { unit: [], build: [], integration: [], e2e: [], publish: [] });
  }
});

test('missing diff, invalid paths, and an unmapped shared change broaden selection', t => {
  const { plan } = fixture(t);
  for (const files of [undefined, ['../outside'], ['scripts/shared-build.cjs']]) {
    const { selected, fallback } = plan(files, { releaseEligible: 'true' });
    assert.ok(fallback);
    assert.deepEqual(selected.unit, ['demo--foo', 'demo--gateway', 'mapi--auth']);
    assert.deepEqual(selected.e2e, ['foo-sign-in']);
    assert.deepEqual(selected.publish, []);
  }
});

test('an uncataloged spec or an unbuildable declared Worker blocks planning', t => {
  const { plan, put, worker, catalog } = fixture(t);
  put('tests/other.spec.ts');
  assert.throws(() => plan([]), /Uncataloged e2e specs.*tests\/other\.spec\.ts/);
  worker('demo--unbuildable', { scripts: { test: 'node --test' } });
  catalog.e2e.other = { spec: 'tests/other.spec.ts', workers: ['demo--unbuildable'], inputs: [] };
  put('ci/catalog.json', catalog);
  assert.throws(() => plan([]), /Invalid e2e suite other/);
});

test('a proven stable bump emits the exact release row and tests its cataloged paths', t => {
  const { root, put, worker, plan } = fixture(t);
  const git = (...args) => execFileSync('git', args, { cwd: root, encoding: 'utf8' }).trim();
  git('init', '--quiet', '--template=');
  git('add', '.');
  git('-c', 'user.name=Fixture', '-c', 'user.email=fixture@example.test',
    '-c', 'commit.gpgsign=false', 'commit', '--quiet', '-m', 'base');
  const baseSha = git('rev-parse', 'HEAD');
  const manifest = 'workers/mapi--auth/package.json';
  const testRelease = (options = {}) => plan([manifest], { baseSha, releaseEligible: 'true', ...options }).selected;
  assert.deepEqual(testRelease().publish, []);
  worker('mapi--auth', { version: '0.2.0' });
  assert.deepEqual(testRelease().publish, [{
    worker: 'mapi--auth', name: '@skyjaflaum/mapi-auth', version: '0.2.0', tarball: 'skyjaflaum-mapi-auth-0.2.0.tgz',
  }]);
  assert.deepEqual(testRelease().e2e, ['foo-sign-in']);
  const rc = testRelease({ releaseBranch: 'rc/mapi-auth/v0.2.0' });
  assert.deepEqual(rc.publish, testRelease().publish);
  assert.deepEqual(rc.integration, ['foo-auth']);
  assert.deepEqual(rc.e2e, ['foo-sign-in']);
  assert.throws(() => testRelease({ releaseBranch: 'rc/other-worker/v0.2.0' }), /Merged RC/);
  assert.throws(() => testRelease({ releaseBranch: 'rc/mapi-auth/v0.2.1' }), /Merged RC/);
  assert.deepEqual(plan([manifest], { releaseLabels: ['release:mapi-auth'] }).rc, ['mapi--auth']);
  assert.deepEqual(plan([manifest], { releaseLabels: ['release:other-worker'] }).rc, []);
  assert.deepEqual(testRelease({ releaseEligible: 'false' }).publish, []);
  assert.deepEqual(testRelease({ baseSha: 'missing' }).publish, []);
  assert.deepEqual(plan([],{ baseSha, releaseEligible: 'true' }).selected.publish, []);
  worker('mapi--auth', { version: '0.2.0-rc.1' });
  assert.deepEqual(testRelease().publish, []);
  worker('mapi--auth', { version: '0.0.9' });
  assert.deepEqual(testRelease().publish, []);
  put(manifest, { version: '0.2.0', scripts: { test: 'node --test' } });
  assert.throws(() => testRelease(), /Invalid integration suite/);
});

test('an oversized matrix blocks planning before GitHub expansion', t => {
  const { plan } = fixture(t, 254);
  assert.throws(() => plan(undefined), /matrix limit of 256 jobs/);
});
