import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { cpSync } from 'node:fs';
import { join } from 'node:path';
import { test } from 'node:test';
import { enable, id, project, worker } from './project.mjs';

test('TS-147.03 uses the optional zero-argument candidate search in both grammars', t => {
  const { write, scan, run } = project(t, true);
  const candidate = 'declare function choose<T>(): T';
  const expected = [];
  for (const ext of ['ts', 'tsx']) {
    const file = `${worker}/src/choose-${ext}.${ext}`;
    write(file, [
      candidate,
      'function identity<T>(value: T): T { return value }',
      'declare function lookup<T>(key: string): T',
      ext === 'tsx' ? 'const Render = <T,>(value: T) => <span />;' : '',
    ].join('\n'));
    expected.push([file, id('176-01', ext), candidate, 'info']);
  }
  const hits = matches => matches.filter(hit => hit.ruleId.startsWith(id('176-01')))
    .map(hit => [hit.file.replace(/^\.\//, ''), hit.ruleId, hit.text, hit.severity]).sort();
  assert.deepEqual(hits(scan()), []);
  assert.deepEqual(hits(run('partial')), []);
  assert.deepEqual(hits(run('partial:search')), expected.sort());
});

test('TS-133.02 reports resolved returns separately from written any in TS and TSX', t => {
  const { root, write, scan } = project(t);
  for (const item of ['scripts/type-refinement/review.mjs', 'scripts/type-refinement/project.mjs', 'node_modules/typescript', 'package-lock.json']) {
    cpSync(item, join(root, item), { recursive: true });
  }
  write(`${worker}/package.json`, '{"name":"fixture","type":"module"}');
  const projectFile = `${worker}/tsconfig.json`;
  write(projectFile, JSON.stringify({
    compilerOptions: { strict: true, target: 'ES2022', lib: ['ES2022'], types: [], jsx: 'preserve', noEmit: true },
    include: ['src/**/*'],
  }));
  const expected = [];
  const written = [];
  const ids = [];
  for (const ext of ['ts', 'tsx']) {
    const file = `${worker}/src/owner-${ext}.${ext}`;
    write(file, [
      'export function bare(): any { return 1 }',
      'export function explicit(): Promise<any> { return Promise.resolve(1) }',
      'export function inferred() { return JSON.parse("1") }',
      'type Hidden = any;',
      'export function alias(): Hidden { return 1 }',
      'export function fromParam(a: any) { return a }',
    ].join('\n'));
    for (const line of [3, 5, 6]) expected.push(`${file}:${line}:17 TS-133.02`);
    for (const [line, rule] of [[1, '133-01'], [2, '010-01'], [2, '158-01'], [4, '158-01'], [6, '158-01']]) {
      written.push([file, line, id(rule, ext)]);
      ids.push(id(rule, ext));
    }
  }
  const output = execFileSync(process.execPath, ['scripts/type-refinement/review.mjs', '--project', projectFile],
    { cwd: root, encoding: 'utf8' });
  const [summary, ...findings] = output.trim().split('\n');
  assert.equal(summary, 'Eligible authored sources: 2');
  assert.deepEqual(findings.sort(), expected.sort());
  const hits = scan(...enable([...new Set(ids)]));
  assert.deepEqual(hits.map(hit => [hit.file, hit.range.start.line + 1, hit.ruleId]).sort(), written.sort());
});
