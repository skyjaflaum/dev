import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { symlinkSync } from 'node:fs';
import { join } from 'node:path';
import { test } from 'node:test';
import { config, id, project } from './project.mjs';

const entry = { rule: id('231-01'), files: ['workers/first/src/registry.{ts,tsx}'], severity: 'warning' };

test('the enrollment checker rejects unsupported rules, settings and file patterns', t => {
  const { root, enroll, write, npm } = project(t, true);
  const check = () => execFileSync(process.execPath, ['scripts/ast-grep.mjs', 'enrollments'], {
    cwd: root, encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'],
  });
  assert.match(npm('enrollments:check'), /0 active entries/);
  for (const [patch, expected] of [
    [{ rule: id('999-99') }, /rule/],
    [{ rule: id('158-01') }, /rule/],
    [{ rule: id('390-01') }, /rule/],
    [{ rule: id('387-01') }, /rule/],
    [{ rule: id('176-01') }, /rule/],
    [{ rule: id('008-01', 'tsx') }, /rule/],
    [{ rule: id('008-01'), options: { registry: 'ignored' } }, /options/],
    [{ rule: id('008-01'), files: ['workers/first/input.d.ts'] }, /application source/],
    [{ rule: id('399-01'), files: ['workers/first/input.ts'] }, /declaration/],
    [{ rule: id('399-01'), files: ['workers/first/input.d.tsx'] }, /extension/],
    [{ rule: id('399-01'), files: ['workers/first/types/*'] }, /declaration/],
    [{ rule: id('231-01', 'tsx') }, /rule/],
    [{ severity: 'error' }, /severity/],
    [{ options: { matcher: '.*' } }, /options/],
    [{ options: { registry: 'item.*' } }, /registry/],
    [{ options: { keyType: 'Key | Other' } }, /keyType/],
    [{ options: { keyType: 'string' } }, /keyType/],
    [{ options: { keyType: 'number' } }, /keyType/],
    [{ options: { keyType: 'symbol' } }, /keyType/],
    [{ options: { keyType: 'any' } }, /keyType/],
    [{ options: { keyType: 'unknown' } }, /keyType/],
    [{ options: { keyType: 'class' } }, /keyType/],
    [{ options: { registry: 'class' } }, /registry/],
    [{ rule: id('386-02'), options: { environmentType: '$ENV' } }, /environmentType/],
    [{ rule: id('007-01'), options: { registry: 'items' } }, /options/],
    [{ fix: 'replace' }, /additional properties/],
    [{ files: [] }, /files/],
    [{ files: ['', 'workers/first/src/test.ts'] }, /files/],
    [{ files: ['/tmp/file.ts'] }, /files/],
    [{ files: ['workers/*/src/a.ts'] }, /files/],
    [{ files: ['workers/first/../second/src/test.ts'] }, /invalid path/],
    [{ files: ['workers/first/src/**a.ts'] }, /invalid path/],
    [{ files: ['workers/first/src/registry.{ts,tsx'] }, /invalid path/],
    [{ files: ['workers/first/src/registry.js'] }, /invalid path/],
    [{ rule: id('252-01'), files: ['workers/first/sub/package.json'] }, /package.json/],
    [{ rule: id('277-02'), files: ['packages/first/dist/client.ts'] }, /declarations/],
    [{ rule: id('277-02'), files: ['packages/first/dist/client.d.tsx'] }, /extension/],
    [{ rule: id('277-02'), files: ['packages/first/**/*.d.ts'] }, /output directory/],
  ]) {
    enroll([{ ...entry, ...patch }]);
    assert.throws(check, error => {
      assert.match(error.stderr, expected, JSON.stringify(patch));
      return true;
    });
  }
  write(config + '/enrollments.json', '{"version":2,"enrollments":[]}');
  assert.throws(check, /version/);
});

test('duplicate and conflicting policies fail before lint emits partial results', t => {
  const { enroll, write, npm } = project(t, true);
  write('workers/first/src/registry.ts', 'const unsafe: any = {}; const outcomes = {}');
  for (const second of [entry, { ...entry, files: ['workers/first/src/*.ts'], severity: 'info' }]) {
    enroll([entry, second]);
    assert.throws(() => npm('lint', '--json=compact'), error => {
      assert.match(error.stderr, /Duplicate enrollment.*workers\/first/);
      assert.equal(error.stdout, '');
      return true;
    });
  }
});

test('a symlink cannot redirect the VCS ignore override to another project', t => {
  const { root, write, enroll, npm } = project(t, true);
  write('packages/browser/src/index.ts', '');
  write('packages/other/dist/types.d.ts', 'import "node:fs"');
  symlinkSync(join(root, 'packages/other/dist'), join(root, 'packages/browser/dist'), 'dir');
  enroll([{ rule: id('277-02'), files: ['packages/browser/dist/**/*.d.ts'], severity: 'warning' }]);
  assert.throws(() => npm('lint:scoped'), /symlinked scan root/);
});
