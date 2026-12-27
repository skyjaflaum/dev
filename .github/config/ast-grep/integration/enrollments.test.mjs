import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { config, id, pkg, project, worker } from './project.mjs';

const example = JSON.parse(readFileSync(config + '/examples/enrollments.json', 'utf8'));

test('the example enables all eight scoped variants, including ignored browser output', t => {
  const { write, run, enroll, scan } = project(t, true);
  const cases = [
    ['252-01', worker + '/package.json', '{"dependencies":{"typescript":"5"},"other":{"dependencies":{"@types/node":"20"}}}', '"typescript":"5"', 'info'],
    ...['ts', 'cts', 'mts'].map(ext => ['277-02', pkg + '/dist/types/client.d.' + ext,
      'import "node:fs"', '"node:fs"', 'warning']),
    ...['ts', 'tsx'].flatMap(ext => [
      ['007-01', worker + '/type-tests/negative/invalid.' + ext, '// @ts-ignore\nbad()', '// @ts-ignore', 'warning'],
      ['231-01', worker + '/src/registry.' + ext, 'const outcomes = {}', 'outcomes = {}', 'warning'],
      ['386-02', worker + '/src/index.' + ext, 'export default {}', 'export default {}', 'hint'],
    ]),
  ];
  write('.gitignore', 'dist/\nignored/\n');
  write(pkg + '/dist/client.ts', 'import "node:fs"');
  write(pkg + '/other/client.d.ts', 'import "node:fs"');
  write(worker + '/type-tests/negative/ignored/ignore.ts', '// @ts-ignore');
  for (const [, file, code] of cases) {
    write(file, code);
    write(file.replace('example', 'other'), code);
  }
  assert.deepEqual(run('lint:scoped'), []);
  assert.deepEqual(run('lint'), []);
  enroll(example.enrollments);
  const expected = cases.map(([number, file, source, text, severity]) => {
    const start = source.indexOf(text);
    return [file, id(number, file.split('.').at(-1)), severity, text, start, start + text.length];
  }).sort();
  for (const mode of ['lint:scoped', 'lint']) {
    const hits = run(mode);
    assert.ok(hits.every(hit => !('replacement' in hit)));
    assert.deepEqual(hits.map(h => [h.file, h.ruleId, h.severity, h.text,
      h.range.byteOffset.start, h.range.byteOffset.end]).sort(), expected);
  }
  assert.deepEqual(run('search'), []);
  assert.deepEqual(scan('--no-ignore', 'vcs'), []); // Canonical files are still off.
  enroll([]);
  assert.deepEqual(run('lint'), []);
});

test('different projects independently configure the registry, key and Worker environment', t => {
  const { write, run, enroll } = project(t, true);
  const enrollments = [];
  const expected = [];
  for (const [name, registry, keyType, environmentType] of [
    ['east', 'results', 'Result', 'EastBindings'], ['west', 'routes', 'Route', 'WestBindings'],
  ]) {
    const root = 'workers/' + name + '/src/';
    enrollments.push(
      { rule: id('231-01'), files: [root + 'registry.{ts,tsx}', root + 'registry.ts'], severity: 'hint',
        options: { registry, keyType } },
      { rule: id('386-02'), files: [root + 'entry*.{ts,tsx}'], severity: 'info', options: { environmentType } },
    );
    for (const ext of ['ts', 'tsx']) {
      const file = root + 'registry.' + ext;
      const invalid = registry + ' = {} satisfies Record<Outcome, number>';
      write(file, [
        'const outcomes = {}',
        'const ' + invalid,
        'function ok() { const ' + registry + ': Record<' + keyType + ', number> = {} }',
        'function alsoOk() { const ' + registry + ' = {} satisfies Record<' + keyType + ', number> }',
      ].join('\n'));
      const entry = root + 'entry.' + ext;
      const wrong = 'export default {} satisfies ExportedHandler<Env>';
      write(entry, wrong);
      write(root + 'entry-ok.' + ext, 'export default {} satisfies ExportedHandler<' + environmentType + '>');
      expected.push([file, id('231-01', ext), 'hint', invalid], [entry, id('386-02', ext), 'info', wrong]);
    }
  }
  enroll(enrollments);
  const scoped = run('lint:scoped');
  assert.deepEqual(scoped.map(h => [h.file, h.ruleId, h.severity, h.text]).sort(), expected.sort());
  assert.ok(scoped.filter(h => h.ruleId.startsWith(id('231-01'))).every(h => !h.message.includes('Outcome')));
  write('workers/west/src/plain.ts', 'let unsafe: any');
  assert.deepEqual(run('lint').map(h => h.ruleId).sort(), [...expected.map(e => e[1]), id('158-01')].sort());
  assert.equal(run('lint:scoped').length, expected.length);
});

test('enrollment is advisory, respects a missing project and defaults to the canonical identifiers', t => {
  const { write, run, npm, enroll } = project(t, true);
  enroll([
    { rule: id('231-01'), files: ['packages/contracts/src/registry.mts'], severity: 'warning' },
    { rule: id('386-02'), files: ['workers/new/src/entry.ts'], severity: 'info' },
  ]);
  assert.deepEqual(run('lint:scoped'), []);
  write('packages/contracts/src/registry.mts', 'const outcomes = {}');
  assert.deepEqual(run('lint:scoped').map(h => [h.ruleId, h.severity]), [[id('231-01'), 'warning']]);
  assert.match(npm('lint:scoped'), /ts-refinement-231-01/);
});
