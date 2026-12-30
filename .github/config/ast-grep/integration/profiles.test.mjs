import assert from 'node:assert/strict';
import { test } from 'node:test';
import { symlinkSync } from 'node:fs';
import { config, id, project } from './project.mjs';

test('profiles preview resolved ownership and execute TS and TSX with exclusions', t => {
  const { write, npm, run } = project(t, true);
  write('workers/example--api/src/registry.ts', 'const unsafe: any = {}; const outcomes = {}');
  write('workers/example--api/src/registry.tsx', 'const unsafe: any = {}; const outcomes = {}');
  write('workers/example--api/src/generated/registry.ts', 'const unsafe: any = {}; const outcomes = {}');
  write('workers/example--api/src/index.ts', 'export default {}');
  write('workers/example--api/src/index.tsx', 'export default {}');
  write(config + '/enrollments.json', JSON.stringify({ version: 1, enrollments: [], profiles: {
    worker: { root: 'workers/example--api', include: ['src/**/*.ts', 'src/**/*.tsx'], exclude: ['src/generated/**'], rules: [
      { id: id('231-01'), severity: 'hint', include: ['src/**/registry.ts', 'src/**/registry.tsx'], options: { registry: 'outcomes', keyType: 'Outcome' } },
      { id: id('386-02'), severity: 'info', include: ['src/index.ts', 'src/index.tsx'] },
    ] },
  } }));
  const preview = JSON.parse(npm('enrollments:check', '--preview'));
  assert.deepEqual(preview.map(x => x.file).sort(), ['workers/example--api/src/index.ts', 'workers/example--api/src/index.tsx', 'workers/example--api/src/registry.ts', 'workers/example--api/src/registry.tsx']);
  const hits = run('lint:scoped');
  assert.deepEqual(hits.map(x => [x.ruleId, x.file, x.severity]).sort(), [
    [id('231-01'), 'workers/example--api/src/registry.ts', 'hint'],
    [id('231-01', 'tsx'), 'workers/example--api/src/registry.tsx', 'hint'],
    [id('386-02'), 'workers/example--api/src/index.ts', 'info'],
    [id('386-02', 'tsx'), 'workers/example--api/src/index.tsx', 'info'],
  ].sort());
});

test('profile overlaps reject incompatible policy settings before scanning and identical settings dedupe', t => {
  const { write, npm, run } = project(t, true);
  write('workers/example--api/src/a.ts', '// @ts-ignore\nbad()');
  const profile = severity => ({ root: 'workers/example--api', include: ['src/**/*.ts'], rules: [{ id: id('007-01'), severity }] });
  const setProfiles = profiles => write(config + '/enrollments.json', JSON.stringify({ version: 1, enrollments: [], profiles }));
  setProfiles({ a: profile('hint'), b: profile('warning') });
  assert.throws(() => npm('lint:scoped'), /Incompatible profile overlap/);
  setProfiles({ a: profile('hint'), b: profile('hint') });
  assert.equal(run('lint:scoped').filter(x => x.ruleId === id('007-01')).length, 1);
});

test('mixed profiles resolve the requested type, JSON, browser declaration, Worker and Partial scopes', t => {
  const { write, npm, run, enroll } = project(t, true);
  write('.gitignore', 'dist/\n');
  write('workers/example--api/type-tests/negative/invalid.ts', '// @ts-ignore\nbad()');
  write('workers/example--api/src/registry.ts', 'const outcomes = {}');
  write('workers/example--api/src/registry.tsx', 'const outcomes = {}');
  write('workers/example--api/src/index.ts', 'export default {}');
  write('workers/example--api/src/index.tsx', 'export default {}');
  write('workers/example--api/src/request.ts', 'export function decodeRequest(request: Request) { return JSON.parse(request.body) as Job }');
  write('workers/example--api/package.json', '{"dependencies":{"typescript":"5"}}');
  write('workers/example--api/tsconfig.json', '{}');
  write('packages/example-browser/dist/types/client.d.ts', 'import "node:fs"');
  write('packages/example-browser/dist/types/hide.d.ts', 'import "node:os"');
  write('packages/example-browser/dist/types/private.ts', 'import "node:os"');
  write('packages/example-browser/dist/types.ts/one.d.ts', 'import "node:path"');
  write('packages/example-browser/dist/not-selected/private.d.ts', 'import "node:buffer"');
  write('packages/example-browser/dist/.ignore', 'hide.d.ts\n');
  write('packages/example-browser/dist/client.ts', 'const ignored: any = 1');
  write('packages/example-browser/dist-extra/types/escape.d.ts', 'import "node:fs"');
  write('workers/example--api/dist/ignored.ts', 'const ignored: any = 1');
  write(config + '/enrollments.json', JSON.stringify({ version: 1, enrollments: [], profiles: {
    worker: { root: 'workers/example--api', include: ['src/**/*.ts', 'src/**/*.tsx', 'type-tests/negative/**/*', 'package.json'], exclude: ['src/generated/**'], tsconfig: 'tsconfig.json', rules: [
      { id: id('007-01'), severity: 'warning', include: ['type-tests/negative/**/*'] },
      { id: id('231-01'), severity: 'info', include: ['src/registry.{ts,tsx}'], options: { registry: 'outcomes', keyType: 'Outcome' } },
      { id: id('252-01'), severity: 'hint', include: ['package.json'] },
      { id: id('386-02'), severity: 'info', include: ['src/index.{ts,tsx}'], options: { environmentType: 'Env' } },
      { id: id('008-01'), severity: 'hint', include: ['src/request.ts'] },
    ] },
    browser: { root: 'packages/example-browser', include: ['dist/**/*.d.{ts,mts,cts}'], exclude: ['dist/not-selected/**'], rules: [
      { id: id('277-02'), severity: 'warning', include: ['dist/**/*.d.{ts,mts,cts}'] },
    ] },
  } }));
  const preview = JSON.parse(npm('enrollments:check', '--preview'));
  for (const [rule, suffix] of [
    ['007-01', '/type-tests/negative/invalid.ts'], ['231-01', '/src/registry.ts'],
    ['231-01', '/src/registry.tsx'], ['252-01', '/package.json'], ['386-02', '/src/index.ts'],
    ['386-02', '/src/index.tsx'], ['277-02', '/dist/types/client.d.ts'],
  ]) assert.ok(preview.some(row => row.rule === id(rule) && row.file.endsWith(suffix)), rule + suffix);
  assert.deepEqual(run('lint:scoped').map(row => [row.ruleId, row.file]).filter(([rule]) => [id('007-01'), id('231-01'), id('231-01', 'tsx'), id('386-02'), id('386-02', 'tsx'), id('277-02')].includes(rule)).sort(), [
    [id('007-01'), 'workers/example--api/type-tests/negative/invalid.ts'],
    [id('231-01'), 'workers/example--api/src/registry.ts'],
    [id('231-01', 'tsx'), 'workers/example--api/src/registry.tsx'],
    [id('386-02'), 'workers/example--api/src/index.ts'],
    [id('386-02', 'tsx'), 'workers/example--api/src/index.tsx'],
    [id('277-02'), 'packages/example-browser/dist/types/client.d.ts'],
    [id('277-02'), 'packages/example-browser/dist/types.ts/one.d.ts'],
  ].sort());
  const scoped = run('lint:scoped');
  assert.ok(scoped.some(row => row.ruleId === id('252-01') && row.file.endsWith('/package.json')), 'JSON manifest scan');
  assert.ok(!preview.some(row => row.file.endsWith('/dist/ignored.ts')), 'ordinary ignored output stays out of preview');
  assert.ok(preview.some(row => row.file.endsWith('/dist/types/client.d.ts')));
  assert.ok(preview.some(row => row.file.endsWith('/types.ts/one.d.ts')));
  assert.ok(!preview.some(row => row.file.endsWith('/hide.d.ts') || row.file.endsWith('/private.ts')));
  assert.ok(!preview.some(row => row.file.endsWith('/not-selected/private.d.ts')));
  assert.ok(!preview.some(row => row.file.endsWith('/dist-extra/types/escape.d.ts')), 'browser scope stays in literal output directory');
  assert.ok(run('partial:scoped').some(row => row.ruleId === id('008-01')));
  enroll([]);
  assert.deepEqual(run('lint:scoped'), []);
  assert.deepEqual(run('partial:scoped'), []);
});

test('legacy individual entry takes precedence over a profile on a selected file', t => {
  const { write, npm, run } = project(t, true);
  write('workers/example--api/src/registry.ts', 'const outcomes = {}');
  write(config + '/enrollments.json', JSON.stringify({ version: 1,
    enrollments: [{ rule: id('231-01'), files: ['workers/example--api/src/registry.ts'], severity: 'info', options: { registry: 'routes', keyType: 'Outcome' } }],
    profiles: { worker: { root: 'workers/example--api', include: ['src/**/*.ts'], rules: [
      { id: id('231-01'), severity: 'warning', include: ['src/registry.ts'], options: { registry: 'outcomes', keyType: 'Outcome' } },
    ] } },
  }));
  const hits = run('lint:scoped').filter(row => row.ruleId === id('231-01'));
  assert.deepEqual(hits, [], 'the legacy routes option owns the file and suppresses the profile outcomes finding');
});

test('profiles reject missing roots, traversal and symlinked roots; nested symlink files are not followed', t => {
  const { root, write, npm } = project(t, true);
  const profile = rootPath => ({ version: 1, enrollments: [], profiles: { p: { root: rootPath, include: ['src/**/*.ts'], rules: [{ id: id('007-01'), severity: 'hint' }] } } });
  write(config + '/enrollments.json', JSON.stringify(profile('workers/missing')));
  assert.throws(() => npm('enrollments:check'), /existing project directory/);
  write(config + '/enrollments.json', JSON.stringify(profile('workers/../other')));
  assert.throws(() => npm('enrollments:check'), /profile/);
  write('workers/real/src/a.ts', 'const x = 1');
  write('workers/real/tsconfig.json', '{}');
  symlinkSync('a.ts', root + '/workers/real/src/alias.ts');
  write(config + '/enrollments.json', JSON.stringify({ version: 1, enrollments: [], profiles: { p: { root: 'workers/real', include: ['src/**/*.ts'], tsconfig: 'tsconfig.json', rules: [{ id: id('007-01'), severity: 'hint' }] } } }));
  const inventory = JSON.parse(npm('enrollments:check', '--preview'));
  assert.ok(inventory.some(row => row.file.endsWith('/src/a.ts')));
  assert.ok(!inventory.some(row => row.file.endsWith('/src/alias.ts')));
  symlinkSync('outside.json', root + '/workers/real/linked-tsconfig.json');
  write(config + '/enrollments.json', JSON.stringify({ version: 1, enrollments: [], profiles: { p: { root: 'workers/real', include: ['src/**/*.ts'], tsconfig: 'linked-tsconfig.json', rules: [{ id: id('007-01'), severity: 'hint' }] } } }));
  assert.throws(() => npm('enrollments:check'), /symlinked path/);
  write(config + '/enrollments.json', JSON.stringify(profile('workers/link')));
  symlinkSync('real', root + '/workers/link', 'dir');
  assert.throws(() => npm('enrollments:check'), /symlinked scan root/);
});


test('a profile named legacy has ordinary profile precedence', t => {
  const { write, run, npm } = project(t, true);
  const file = 'workers/example--api/src/registry.ts';
  write(file, 'const outcomes = {}');
  const profile = severity => ({
    root: 'workers/example--api',
    include: ['src/registry.ts'],
    rules: [{ id: id('231-01'), severity }],
  });
  const configure = (enrollments, profiles) =>
    write(config + '/enrollments.json', JSON.stringify({ version: 1, enrollments, profiles }));
  configure([], { legacy: profile('hint'), other: profile('warning') });
  assert.throws(() => npm('lint:scoped'), /Incompatible profile overlap/);

  configure([{ rule: id('231-01'), files: [file], severity: 'hint' }], { legacy: profile('hint') });
  assert.deepEqual(run('lint:scoped').map(hit => [hit.file, hit.severity]), [[file, 'hint']]);
  assert.deepEqual(JSON.parse(npm('enrollments:check', '--preview')).map(row => [row.file, row.source, row.profile]), [
    [file, 'individual', undefined],
  ]);

  configure([], { legacy: profile('hint') });
  assert.deepEqual(JSON.parse(npm('enrollments:check', '--preview')).map(row => [row.file, row.source, row.profile]), [
    [file, 'profile', 'legacy'],
  ]);
});

test('profile file selection respects VCS roots and ignores source-level suppressions of the inventory', t => {
  const { write, run, npm } = project(t, true);
  const file = 'workers/example--api/type-tests/negative/sample.ts';
  write(file, '// ast-grep-ignore: __ast_grep_enrollment_inventory__\n\n// @ts-ignore\nwrong()');
  write(config + '/enrollments.json', JSON.stringify({
    version: 1,
    enrollments: [],
    profiles: {
      negative: {
        root: 'workers/example--api',
        include: ['type-tests/negative/**/*.ts'],
        rules: [{ id: id('007-01'), severity: 'hint' }],
      },
    },
  }));
  const preview = () => JSON.parse(npm('enrollments:check', '--preview')).map(row => row.file);
  assert.deepEqual(preview(), [file]);
  assert.deepEqual(run('lint:scoped').map(hit => [hit.file, hit.ruleId]), [[file, id('007-01')]]);
  write('.gitignore', '/workers/\n');
  assert.deepEqual(preview(), []);
  assert.deepEqual(run('lint:scoped'), []);
});


test('individual declaration inventory retains its selection alongside profiles', t => {
  const { write, run, npm } = project(t, true);
  const selected = 'packages/browser/dist/types/sub/public.d.mts';
  const packagePaths = [
    selected,
    'packages/browser/dist/types/internal.ts',
    'packages/browser/dist/not-selected/public.d.ts',
  ];
  write('.gitignore', 'dist/\n');
  for (const file of packagePaths) write(file, 'import "node:fs"');
  write('workers/example/src/main.ts', 'const safe = 1');
  write(config + '/enrollments.json', JSON.stringify({
    version: 1,
    enrollments: [{
      rule: id('277-02'),
      // The legacy ast-grep star also matches the subdirectory in this pattern.
      files: ['packages/browser/dist/types/*public.d.{mts,ts}'],
      severity: 'info',
    }],
    profiles: {
      worker: {
        root: 'workers/example',
        include: ['src/**/*.ts'],
        rules: [{ id: id('007-01'), severity: 'hint' }],
      },
    },
  }));
  const forDeclarations = row => row.rule === id('277-02');
  const preview = JSON.parse(npm('enrollments:check', '--preview')).filter(forDeclarations);
  assert.deepEqual(preview.map(row => row.file), [selected]);
  const hits = run('lint:scoped').filter(hit => hit.ruleId === id('277-02'));
  assert.deepEqual(hits.map(hit => hit.file), [selected]);
});
