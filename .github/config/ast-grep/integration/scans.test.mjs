import assert from 'node:assert/strict';
import { test } from 'node:test';
import { worker, pkg, id, project, enable } from './project.mjs';

test('default scan discovers the native grammars and excludes non-application files', t => {
  const { write, scan } = project(t);
  const sample = 'interface Slots { readonly [key: number]: string }';
  const paths = [worker + '/index.ts', pkg + '/src/view.tsx', pkg + '/a.mts', worker + '/b.cts'];
  const excluded = [
    'features/sample.ts', 'tests/shared/a.ts', '.agents/worktrees/x/workers/y/a.ts',
    ...['node_modules/x/a.ts', 'dist/a.ts', 'build/a.ts', '.wrangler/a.ts', 'coverage/a.ts',
      'generated/a.ts', '__generated__/a.ts', 'src/a.generated.ts', 'src/a.gen.ts',
      'fixtures/a.ts', '__fixtures__/a.ts', 'tests/a.ts', 'test/a.ts', '__tests__/a.ts',
      'type-tests/negative/a.ts', 'src/a.spec.tsx', 'src/a.test.ts', 'src/a.fixture.ts',
      'src/a.test-d.ts', 'src/a.d.ts', 'src/a.d.mts', 'src/a.d.cts', 'worktrees/w/a.ts',
    ].map(file => worker + '/' + file),
  ];
  for (const path of [...paths, ...excluded]) write(path, sample);
  const hits = scan();
  assert.deepEqual(hits.map(h => h.file).sort(), paths.sort());
  for (const h of hits) {
    assert.equal(h.ruleId, id('330', h.file.split('.').at(-1)));
    assert.equal(h.severity, 'warning');
    assert.equal(h.text, 'readonly [key: number]: string');
    assert.deepEqual(h.range.start, { line: 0, column: 18 });
    assert.deepEqual(h.range.end, { line: 0, column: 48 });
  }
});

test('specialized any diagnostics own only their token, even in nested return types', t => {
  const { write, scan } = project(t);
  const code = 'function f(x:any): ((any)) { try {} catch(e:any) {} }\n' +
    'type U = any | Promise<any> | (any) | unknown';
  const expected = [
    ['158-01', 'warning'], ['133-01', 'warning'], ['147-01', 'warning'],
    ['402-01', 'hint'], ['158-01', 'warning'], ['158-01', 'warning'], ['402-01', 'hint'],
  ];
  const tokens = [...code.matchAll(/\b(any|unknown)\b/g)];
  for (const ext of ['ts', 'tsx']) {
    const file = worker + '/src/tokens.' + ext;
    write(file, code);
    const actual = scan(file).sort((a, b) => a.range.byteOffset.start - b.range.byteOffset.start);
    assert.deepEqual(actual.map(h => [h.ruleId, h.severity, h.range.byteOffset]), expected.map(([n, severity], i) => {
      const { index: start, 0: token } = tokens[i];
      return [id(n, ext), severity, { start, end: start + token.length }];
    }));
  }
});

test('adjacency and native TSX syntax survive project scanning', t => {
  const { write, scan } = project(t);
  const file = pkg + '/view.tsx';
  write(file, [
    'const view = <T,>(a:T, /* comment */ b:T, c:T) => <span>{String(a)}</span>',
    'function skip(a: T, b: T = value, c: T) {}',
    'function skipRest(a: T, ...rest: T[]) {}',
    'function skipOptional(a: T, b?: T, c?: T) {}',
    'function skipBinding(a: T, { b }: T, c: T) {}',
    'const Other = <T,>(value: T): any => <div />',
  ].join('\n'));
  const hits = scan(file).sort((a, b) => a.range.byteOffset.start - b.range.byteOffset.start);
  assert.deepEqual(hits.map(h => [h.ruleId, h.text]), [
    [id('107-01', 'tsx'), 'a:T'], [id('107-01', 'tsx'), 'b:T'], [id('133-01', 'tsx'), 'any'],
  ]);
});

test('each scoped check is dormant and limited to the enrolled example paths', t => {
  const { write, scan } = project(t);
  const cases = [
    ['252-01', worker + '/package.json', '{"dependencies":{"typescript":"5","@types/node":"22"}}', 2],
    ['277-02', pkg + '/dist/browser.d.ts', 'export type Data = import("node:buffer").Buffer', 1],
    ...['ts', 'tsx'].flatMap(ext => [
      ['007-01', worker + '/type-tests/negative/input.' + ext, '// @ts-ignore\nroute(42)', 1],
      ['231-01', worker + '/src/registry.' + ext, 'const outcomes = { ok: 200 }', 1],
      ['386-02', worker + '/src/index.' + ext, 'export default { fetch() { return new Response() } }', 1],
    ]),
  ];
  write('.gitignore', 'dist/\n');
  for (const [, file, code] of cases) {
    write(file, code);
    write(file.replace('example', 'other'), code);
  }
  const ids = cases.map(([n, file]) => id(n, file.split('.').at(-1)));
  assert.deepEqual(scan('--no-ignore', 'vcs').filter(h => ids.includes(h.ruleId)), []);
  const hits = scan(...enable(ids), '--no-ignore', 'vcs');
  assert.deepEqual(hits.map(h => [h.file, h.ruleId, h.severity]).sort(),
    cases.flatMap(([, file, , count], i) => Array(count).fill([file, ids[i], 'info'])).sort());
  assert.equal(scan(...enable([id('277-02')])).length, 0);
});

test('all search-only checks are isolated from default lint and scoped policies', t => {
  const { write, scan } = project(t);
  const source = [
    '/// <reference types="node" />',
    'type A = Pick<User, Exclude<keyof User, "id">>',
    'type B<T> = T extends string ? true : false',
    'class C { public run() {} }',
    'function f<T extends any>(x: T) { return x }',
    'export {}; declare global { interface Window { entry: string } }',
    '/// <reference types="late" />',
  ].join('\n');
  const ids = [id('394-01')];
  write(pkg + '/src/shims.d.ts', 'declare module "*"');
  for (const ext of ['ts', 'tsx']) {
    write(worker + '/src/index.' + ext, source);
    ids.push(...['011-02', '188-01', '335-03', '335-04', '390-01', '395-02'].map(n => id(n, ext)));
  }
  assert.deepEqual(scan().map(h => h.ruleId).sort(), [id('158-01'), id('158-01', 'tsx')]);
  const hits = scan(...enable(ids));
  assert.deepEqual(hits.map(h => h.ruleId).sort(), ids.sort());
  assert.ok(hits.every(h => h.severity === 'info'));
  assert.ok(hits.every(h => !h.text.includes('late')));
});

test('all 32 default rules produce their advisory severity in both grammars', t => {
  const { write, scan } = project(t);
  const cases = [
    ['015-01', 'info', 'function f() { let attempts: number = 3 }'],
    ['051-02', 'warning', 'function f(): Promise<string> { return load() }'],
    ['077-01', 'warning', 'type Result = ((string | boolean) | (((null))))'],
    ['107-01', 'warning', 'function f(a: Map<K, V>, b: Map<K, V>) {}'],
    ['133-01', 'warning', 'type Fn = (s: string) => ((any))'],
    ['147-01', 'warning', 'try { run() } catch (err: any) { throw err }'],
    ['158-01', 'warning', 'const x: Promise<any> = run()'],
    ['236-02', 'hint', 'function f(...args: [id: string, number?]) {}'],
    ['294-01', 'warning', 'type Input = Array<String>'],
    ['310-01', 'info', 'type Options = { flag: boolean }'],
    ['330', 'warning', 'interface Slots { [n: number]: string }'],
    ['335-01', 'warning', 'export const enum Kind { Key }'],
    ['335-02', 'warning', 'class A { constructor(readonly id: number) {} }'],
    ['391-01', 'warning', 'export namespace App.Forms { export const ok = true }'],
    ['402-01', 'hint', 'type Input = string | unknown'],
    ['403-01', 'warning', "if ('null' !== typeof value) warn()"],
  ];
  const expected = [];
  for (const ext of ['ts', 'tsx']) {
    for (const [number, severity, code] of cases) {
      const file = pkg + '/src/example-' + number + '.' + ext;
      write(file, code);
      expected.push([file, id(number, ext), severity]);
    }
  }
  const hits = scan();
  assert.deepEqual(hits.map(h => [h.file, h.ruleId, h.severity]).sort(), expected.sort());
  assert.ok(hits.every(h => !('replacement' in h) && h.text.length > 0));
});

test('every equality operator, quote and operand order gets one typeof diagnostic', t => {
  const { write, scan } = project(t);
  const lines = [];
  for (const op of ['===', '==', '!==', '!=']) {
    for (const s of ["'null'", '"null"']) {
      lines.push('typeof x ' + op + ' ' + s, s + ' ' + op + ' typeof x');
    }
  }
  const controls = ['typeof x === null', 'typeof x === "object"', 'typeof x === tag',
    'typeof x === `null`', 'typeof x === "n\\u0075ll"'];
  for (const ext of ['ts', 'tsx']) {
    const file = worker + '/typeof.' + ext;
    write(file, [...lines, ...controls].join(';\n'));
    const hits = scan(file);
    assert.deepEqual(hits.map(h => h.text).sort(), [...lines].sort());
    assert.ok(hits.every(h => h.ruleId === id('403-01', ext)));
  }
});

test('nested types and nearby tokens do not create unrelated findings', t => {
  const { write, scan } = project(t);
  const source = [
    'type RecordView = { [K in keyof T]: string | null }',
    'type Boxed = Box<null | undefined>',
    'type Fn = (x: number) => string | null',
    'type Both = A & (B | null)',
    'type List = Promise<unknown> | number',
    'type Alias = Domain.String',
    'declare namespace Layer { enum Internal { Flag } }',
    'class ListView { constructor(ids: readonly string[], f: (...args: [ok: boolean]) => void) {} }',
    'function grouped(...args: [name: string, pos?: [number, number], ...ids: string[]]) {}',
    'function plain(a: string, b: number, c: string) { const n: number = 0 }',
    '// ast-grep-ignore: ts-refinement-330',
    'interface HostSlots { [key: number]: Entry }',
  ].join('\n');
  write(worker + '/src/controls.ts', source);
  write(worker + '/src/controls.tsx', source.replace('ts-refinement-330', 'ts-refinement-330-tsx'));
  assert.deepEqual(scan(), []);
});

test('npm commands select separate rule sets and handle a missing package root', t => {
  const { write, run: scan } = project(t, true);
  const run = mode => scan(mode).map(hit => hit.ruleId).sort();
  assert.deepEqual(run('lint'), []);
  assert.deepEqual(run('search'), []);
  write(worker + '/src/index.ts', 'export default {}; function f<T extends any>(x: T) { return x }');
  write(worker + '/src/view.tsx', 'const View = <T extends any,>(value: T) => <span />');
  assert.deepEqual(run('lint'), [id('158-01'), id('158-01', 'tsx')]);
  assert.deepEqual(run('search'), [id('390-01'), id('390-01', 'tsx')]);
});

test('wrapper declarations do not suppress references next to the declared name', t => {
  const { write, scan } = project(t);
  const source = [
    'type String = Boolean',
    'type B<T> = T extends infer String extends Number ? Boolean : BigInt',
    'type C<T> = { [String in Number as Symbol]: BigInt }',
    'function f(n: number) { switch(n) { case 1: let a: number = 3; break; default: let b: string = ""; } }',
  ].join('\n');
  for (const ext of ['ts', 'tsx']) {
    const file = pkg + '/src/wrappers.' + ext;
    write(file, source);
    const hits = scan(file).sort((a, b) => a.range.byteOffset.start - b.range.byteOffset.start);
    assert.deepEqual(hits.map(h => h.text), [
      'Boolean', 'Number', 'Boolean', 'BigInt', 'Number', 'Symbol', 'BigInt', 'a: number = 3', 'b: string = ""',
    ]);
  }
});

test('declaration searches isolate maintained files and handle exported import aliases', t => {
  const { write, scan } = project(t);
  const source = 'declare module "*"';
  const files = ['a.d.mts', 'b.d.cts', 'c.d.ts'];
  for (const file of [...files, 'decl.ts', 'fixtures/a.d.ts', 'generated/shims.d.ts']) write(pkg + '/' + file, source);
  write(pkg + '/dist/client.d.cts', 'export import fs = require("node:fs")');
  write(pkg + '/dist/other.cts', 'export import fs = require("node:fs")');
  const shims = scan(...enable([id('394-01')]));
  assert.deepEqual(shims.map(h => h.file).sort(), files.map(f => pkg + '/' + f));
  const imports = scan(...enable([id('277-02')]));
  assert.deepEqual(imports.map(h => [h.file, h.text]), [[pkg + '/dist/client.d.cts', '"node:fs"']]);
});
