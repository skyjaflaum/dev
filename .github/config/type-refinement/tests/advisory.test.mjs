import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';

const repo = path.resolve(import.meta.dirname, '../../../../');
async function workspace(t, config, source, packageJson = { name: 'fixture', devDependencies: { typescript: '5.9.3' } }) {
  const root = await fs.mkdtemp(path.join(os.tmpdir(), 'type-review-repo-'));
  t.after(() => fs.rm(root, { recursive: true, force: true }));
  const dir = path.join(root, 'workers', 'sample');
  await fs.mkdir(dir, { recursive: true });
  await fs.writeFile(path.join(dir, 'package.json'), JSON.stringify(packageJson));
  await fs.writeFile(path.join(dir, 'tsconfig.json'), JSON.stringify(config));
  await fs.writeFile(path.join(dir, 'index.ts'), source);
  await fs.writeFile(path.join(root, 'package-lock.json'), JSON.stringify({ packages: { 'node_modules/typescript': { version: '5.9.3' } } }));
  await fs.mkdir(path.join(root, 'node_modules'), { recursive: true });
  await fs.cp(path.join(repo, 'node_modules/typescript'), path.join(root, 'node_modules/typescript'), { recursive: true });
  await fs.mkdir(path.join(root, 'scripts/type-refinement'), { recursive: true });
  await fs.copyFile(path.join(repo, 'scripts/type-refinement/review.mjs'), path.join(root, 'scripts/type-refinement/review.mjs'));
  await fs.copyFile(path.join(repo, 'scripts/type-refinement/project.mjs'), path.join(root, 'scripts/type-refinement/project.mjs'));
  return root;
}
function invoke(dir, project = 'workers/sample/tsconfig.json', extra = []) {
  return spawnSync(process.execPath, [path.join(dir, 'scripts/type-refinement/review.mjs'), '--project', path.join(dir, project), ...extra], { cwd: dir, encoding: 'utf8' });
}
const config = { compilerOptions: { strict: true, noEmit: true }, include: ['*.ts'] };

test('[locations] resolved inferred any is advisory and clean sources report no findings', async t => {
  const dir = await workspace(t, config, 'export const decode = (s: string) => JSON.parse(s);\n');
  const result = invoke(dir);
  assert.equal(result.status, 0, result.stderr);
  assert.match(result.stdout, /index\.ts:1:23 TS-133\.02/);
  assert.match(result.stdout, /Eligible authored sources: 1/);
  const clean = await workspace(t, config, 'export const n = 1;\n');
  assert.match(invoke(clean).stdout, /No advisory findings/);
});

test('[written] written explicit any return is excluded and a custom thenable is not unwrapped', async t => {
  const dir = await workspace(t, config, 'const explicit = (): any => 1;\nconst custom = (): { then: (f: (x: any) => void) => void } => ({ then() {} });\n');
  assert.doesNotMatch(invoke(dir).stdout, /TS-133\.02/);
});

test('[native] native Promise fulfillment any is found while a shadow Promise and aliases follow resolved types', async t => {
  const dir = await workspace(t, { compilerOptions: { strict: true, noEmit: true, target: 'ES2022' }, include: ['*.ts'] }, `
const parse = (s: string) => JSON.parse(s);
const native = (s: string) => Promise.resolve(JSON.parse(s));
namespace Local { export class Promise<T> { constructor(readonly value: T) {} } }
const shadowed = (s: string) => new Local.Promise(JSON.parse(s));
const alias = (s: string) => parse(s);
`);
  const result = invoke(dir);
  assert.equal(result.status, 0, result.stderr);
  assert.equal((result.stdout.match(/TS-133\.02/g) ?? []).length, 3, result.stdout);
});

test('[extensions] syntax-identical function bodies report only when their resolved type is any; TSX/MTS/CTS are included', async t => {
  const dir = await workspace(t, { compilerOptions: { strict: true, noEmit: true, jsx: 'preserve', module: 'NodeNext', moduleResolution: 'NodeNext' }, include: ['*.ts', '*.tsx', '*.mts', '*.cts'] }, `
const bad = (value: any) => value;
const good = (value: string) => value;
`);
  const sample = path.join(dir, 'workers/sample');
  await fs.writeFile(path.join(sample, 'view.tsx'), `
declare global { namespace JSX { interface Element { tag: string } interface IntrinsicElements { span: {} } } }
export const view = () => <span />;
`);
  await fs.writeFile(path.join(sample, 'module.mts'), 'export const moduleValue = 1;');
  await fs.writeFile(path.join(sample, 'common.cts'), 'export const commonValue = 1;');
  const result = invoke(dir);
  assert.equal(result.status, 0, result.stderr);
  assert.equal((result.stdout.match(/TS-133\.02/g) ?? []).length, 1, result.stdout);
  assert.match(result.stdout, /Eligible authored sources: 4/);
});

test('[empty] reports zero eligible authored sources without a finding', async t => {
  const dir = await workspace(t, config, 'export interface Contract { value: string }');
  const sample = path.join(dir, 'workers/sample');
  await fs.rename(path.join(sample, 'index.ts'), path.join(sample, 'index.d.ts'));
  const result = invoke(dir);
  assert.equal(result.status, 0, result.stderr);
  assert.match(result.stdout, /Eligible authored sources: 0/);
});

test('[errors] invalid configuration and compiler errors fail without partial advisory output', async t => {
  const bad = await workspace(t, { compilerOptions: { noEmit: true, noCheck: true }, include: ['*.ts'] }, 'const x = 1;');
  assert.notEqual(invoke(bad).status, 0);
  const errors = await workspace(t, config, 'const value: string = 12;\nexport const decode = (x: string) => JSON.parse(x);');
  const result = invoke(errors);
  assert.notEqual(result.status, 0);
  assert.doesNotMatch(result.stdout, /TS-133\.02/);
});

test('[inherits] honors inherited compiler options and rejects project references', async t => {
  const dir = await workspace(t, { extends: '../../base.json', include: ['*.ts'] }, 'const value: string = 12;');
  await fs.writeFile(path.join(dir, 'base.json'), JSON.stringify({ compilerOptions: { strict: true, noEmit: true } }));
  assert.notEqual(invoke(dir).status, 0, 'inherited strict config errors must block advisory output');
  await fs.writeFile(path.join(dir, 'workers/sample/tsconfig.json'), JSON.stringify({ compilerOptions: { strict: true, noEmit: true }, include: ['*.ts'], references: [{ path: '../other' }] }));
  const result = invoke(dir);
  assert.notEqual(result.status, 0);
  assert.match(result.stderr, /references/i);
});

test('[version] rejects locked version drift and non-leaf or missing projects', async t => {
  const drift = await workspace(t, config, 'export const x = 1;', { name: 'fixture' });
  await fs.writeFile(path.join(drift, 'package-lock.json'), JSON.stringify({ packages: { 'node_modules/typescript': { version: '5.8.3' } } }));
  assert.notEqual(invoke(drift).status, 0);
  const result = invoke(drift, 'tsconfig.json');
  assert.notEqual(result.status, 0);
});

test('[resolution] uses the exact workspace-local compiler and its lock entry', async t => {
  const dir = await workspace(t, config, 'export const decode = (s: string) => JSON.parse(s);', { name: 'fixture' });
  const packageKey = 'workers/sample/node_modules/typescript';
  const local = path.join(dir, packageKey);
  await fs.mkdir(path.dirname(local), { recursive: true });
  await fs.rename(path.join(dir, 'node_modules/typescript'), local);
  const lock = version => fs.writeFile(path.join(dir, 'package-lock.json'), JSON.stringify({
    packages: { 'node_modules/typescript': { version: '5.9.3' }, [packageKey]: { version } },
  }));

  await lock('5.8.3');
  const drift = invoke(dir);
  assert.equal(drift.status, 2);
  assert.match(drift.stderr, /locked 5\.9\.3/);
  assert.equal(drift.stdout, '');

  await lock('5.9.3');
  const aligned = invoke(dir);
  assert.equal(aligned.status, 0, aligned.stderr);
  assert.match(aligned.stdout, /index\.ts:1:23 TS-133\.02/);

  await fs.writeFile(path.join(local, 'lib/typescript.js'), "module.exports = { version: '5.8.3' };\n");
  const runtimeDrift = invoke(dir);
  assert.equal(runtimeDrift.status, 2);
  assert.match(runtimeDrift.stderr, /API must be 5\.9\.3, found 5\.8\.3/);
  assert.equal(runtimeDrift.stdout, '');
});

test('[scope] nested config scans authored workspace inputs and excludes link targets, declarations and fixtures', async t => {
  const dir = await workspace(t, config, "import './helper';\nexport const index = () => JSON.parse('null');");
  const sample = path.join(dir, 'workers/sample');
  const projectFiles = ['index.ts', 'tests/source.ts', 'fixtures/input.ts', 'generated/bindings.ts',
    'worker.test.ts', 'ambient.d.mts', 'ambient.d.cts', 'outside-link.ts', 'generated-link.ts'];
  for (const name of ['helper.ts', ...projectFiles.slice(1, 5)]) {
    const file = path.join(sample, name);
    await fs.mkdir(path.dirname(file), { recursive: true });
    await fs.writeFile(file, "export const decode = () => JSON.parse('null');");
  }
  for (const name of ['ambient.d.mts', 'ambient.d.cts']) {
    await fs.writeFile(path.join(sample, name), 'export declare const ambient: any;');
  }
  await fs.writeFile(path.join(dir, 'outside.ts'), "export const decode = () => JSON.parse('null');");
  await fs.symlink(path.join(dir, 'outside.ts'), path.join(sample, 'outside-link.ts'));
  await fs.symlink(path.join(sample, 'generated/bindings.ts'), path.join(sample, 'generated-link.ts'));
  await fs.mkdir(path.join(sample, 'config'));
  const project = 'workers/sample/config/tsconfig.json';
  await fs.writeFile(path.join(dir, project), JSON.stringify({
    compilerOptions: { strict: true, target: 'ES2022', outDir: 'out' },
    files: projectFiles.map(file => '../' + file),
  }));

  const result = invoke(dir, project);
  assert.equal(result.status, 0, result.stderr);
  assert.match(result.stdout, /Eligible authored sources: 2/);
  const findings = result.stdout.split('\n').filter(line => line.endsWith('TS-133.02'));
  assert.equal(findings.length, 2);
  assert.ok(findings.some(line => line.includes('/helper.ts:')));
  assert.ok(findings.some(line => line.includes('/index.ts:')));
  await assert.rejects(fs.stat(path.join(sample, 'config/out')), { code: 'ENOENT' });
});

// Mark the start of each expected diagnostic, then strip the marks before compilation.
async function matrix(t, source, options = {}) {
  const compilerOptions = {
    strict: true, noEmit: true, target: 'ES2022', module: 'NodeNext', jsx: 'preserve',
    lib: ['ES2022'], types: [], ...options,
  };
  const dir = await workspace(t, { compilerOptions, include: ['**/*'] }, '', { name: 'sample', type: 'module' });
  const sample = path.join(dir, 'workers/sample');
  const expected = [];
  for (const name of ['index.ts', 'view.tsx', 'module.mts', 'common.cts']) {
    const lines = source.split('\n').map((line, index) => {
      let column;
      while ((column = line.indexOf('♦')) >= 0) {
        expected.push(`workers/sample/${name}:${index + 1}:${column + 1} TS-133.02`);
        line = line.replace('♦', '');
      }
      return line;
    });
    if (name.endsWith('.tsx')) {
      lines.push('declare global { namespace JSX { interface Element { tag: string } interface IntrinsicElements { span: {} } } }',
        'const Wrapper = <T,>(v: T) => <span />;');
    }
    await fs.writeFile(path.join(sample, name), lines.join('\n'));
  }
  return { dir, sample, compilerOptions, expected };
}

function assertMatrix(dir, expected, count) {
  const result = invoke(dir);
  assert.equal(result.status, 0, result.stderr);
  assert.equal(expected.length, count);
  const [summary, ...findings] = result.stdout.trim().split('\n');
  assert.equal(summary, 'Eligible authored sources: 4');
  assert.deepEqual(findings.sort(), expected.sort());
}

test('[resolved-matrix] resolved return ownership and exact locations across four extensions', async t => {
  const { dir, sample, expected } = await matrix(t, `export {}
declare const raw: any;
type A = any;
type PA = Promise<A>;
type Nest = Promise<PA>;
function ♦infer() { return raw }
function ♦alias(): A { return raw }
function ♦promised(): PA { return Promise.resolve(raw) }
function ♦native(): Promise<A> { return raw }
async function ♦asyncInfer() { return raw }
const arrow = ♦() => raw
const named = function ♦pick() { return raw }
class C { ♦get() { return raw } }
const obj = { ♦run() { return raw } }
function taking(): any { return raw }
function explicit(): Promise<any> { return raw }
function nested(): Nest {return raw}
function dict(): Record<string, A> {return raw}
function list(): Array<A> {return raw}
function unknownValue(): unknown {return raw}
function neverValue(): never {throw Error()}
function typed() {return 1}
function pick(x: number): number;
function pick(x: string): string;
function pick(x: string | number) { return raw }
namespace Other { export class Promise<T> { constructor(public v:T) {} } }
function shadowed() {return new Other.Promise(raw)}
interface Fake<T> { then(cb:(v:T)=>void): void }
function thenable(): Fake<A> {return raw}
function nesting() { function ♦inner(){return raw}; return inner }
function ♦all() { const inside = ♦() => raw; return inside() }
function ♦bareAlias(): ReturnType<typeof infer> {return raw}
function stable(x: string) {return x}
function ♦escaped(x: A) {return x}
function nestedGeneric(): Promise<Promise<A>> {return raw}
type NativeAlias<T> = Promise<T>;
function ♦throughAlias(): NativeAlias<A> {return raw}
function ♦annotatedParameter(input:any) {return input}
function ♦promiseThroughInference() {return Promise.resolve(raw)}
function typedUnknown(): Promise<unknown> {return raw}
function wrappedAny(): (any) {return raw}
function ♦shortCircuit(): string | A {return raw}
type LocalPromise = Promise<A>;
const returnAlias = ♦(): LocalPromise => raw;
function callback(): () => A { return ♦() => raw }`);
  for (const name of ['tests/bad.ts', '__tests__/bad.ts', 'fixtures/bad.ts', 'generated/extra.ts',
    '__generated__/foo.ts', 'dist/test.ts', 'src/demo.test.ts', 'src/test.fixture.tsx', 'src/worker.gen.ts',
    'src/view.spec.mts', 'coverage/y.ts', 'type-tests/f.ts', 'src/lib.d.cts', 'src/lib.d.mts']) {
    await fs.mkdir(path.dirname(path.join(sample, name)), { recursive: true });
    await fs.writeFile(path.join(sample, name), name.includes('.d.')
      ? 'export declare function skip(): any;' : 'export const skip = () => JSON.parse("null");');
  }
  assertMatrix(dir, expected, 80);
});

test('[implicit-matrix] implicit indexed any is advisory only when the compiler permits it', async t => {
  const { dir, sample, compilerOptions, expected } = await matrix(t, `export function ♦read(o: {}) { return o["missing"]; }
export const arrow = ♦(o: {}) => o["missing"];
export class Local { ♦run(o: {}) { return o["missing"]; } }
export async function ♦later(o: {}) { return o["missing"]; }
export function ♦wrapped(o: {}) { return Promise.resolve(o["missing"]); }
export function known(o: {missing: number}) { return o["missing"]; }`, { noImplicitAny: false });
  assertMatrix(dir, expected, 20);
  await fs.writeFile(path.join(sample, 'tsconfig.json'), JSON.stringify({
    compilerOptions: { ...compilerOptions, noImplicitAny: true }, include: ['**/*'],
  }));
  const strict = invoke(dir);
  assert.equal(strict.status, 2);
  assert.equal(strict.stdout, '');
  assert.equal((strict.stderr.match(/TS7053\b/g) ?? []).length, 20, strict.stderr);
});

test('[project-target] custom leaf configs select only intended inputs and reject metadata', async t => {
  const code = 'export const read = () => JSON.parse("null");';
  const dir = await workspace(t, config, code, { name: 'sample', files: ['index.ts'] });
  const sample = path.join(dir, 'workers/sample');
  await fs.writeFile(path.join(sample, 'view.tsx'), code);
  await fs.mkdir(path.join(sample, 'config'));
  const filename = 'workers/sample/config/browser.json';
  for (const name of ['index.ts', 'view.tsx']) {
    await fs.writeFile(path.join(dir, filename), JSON.stringify({ extends: '../tsconfig.json',
      files: ['../' + name], include: [], compilerOptions: { jsx: 'preserve' } }));
    const result = invoke(dir, filename);
    assert.equal(result.status, 0, result.stderr);
    assert.deepEqual(result.stdout.trim().split('\n'), [
      'Eligible authored sources: 1', `workers/sample/${name}:1:21 TS-133.02`,
    ]);
  }
  for (const [name, value] of Object.entries({
    'package.json': { name: 'sample', files: ['index.ts'] }, 'metadata.json': { description: 'metadata' },
    'empty.json': {}, 'array.json': [], 'number.json': 42, 'string.json': 'metadata', 'null.json': null,
  })) {
    await fs.writeFile(path.join(sample, name), JSON.stringify(value));
    const result = invoke(dir, 'workers/sample/' + name);
    assert.equal(result.status, 2, name);
    assert.equal(result.stdout, '', name);
    assert.match(result.stderr, /project config|TS\d+/i, name);
    assert.ok(result.stderr.includes(name), result.stderr);
  }
});

test('[jsx-result] JSX without a declared JSX.Element really infers any', async t => {
  const dir = await workspace(t, {
    compilerOptions: { strict: true, noEmit: true, jsx: 'preserve' }, files: ['component.tsx'],
  }, '');
  await fs.writeFile(path.join(dir, 'workers/sample/component.tsx'), [
    'declare global { namespace JSX { interface IntrinsicElements { span: {} } } }',
    'export const Wrapper = <T,>(v: T) => <span />;',
  ].join('\n'));
  const result = invoke(dir);
  assert.equal(result.status, 0, result.stderr);
  assert.deepEqual(result.stdout.trim().split('\n'), [
    'Eligible authored sources: 1', 'workers/sample/component.tsx:2:24 TS-133.02',
  ]);
});


test('[switch-bindings] opt-in TS-402.02 resolves selector symbols without changing the baseline review', async t => {
  const dir = await workspace(t, config, [
    "function owned(mode: string) { switch (mode) { case 'a': break; case 'b': break; } }",
    "function shadowed(mode: string) { { const mode: string = 'a'; switch (mode) { case 'a': break; case 'b': break; } } }",
  ].join('\n'));
  const baseline = invoke(dir);
  assert.equal(baseline.status, 0, baseline.stderr);
  assert.match(baseline.stdout, /Eligible authored sources: 1/);
  assert.doesNotMatch(baseline.stdout, /TS-402\.02/);
  const checked = invoke(dir, 'workers/sample/tsconfig.json', ['--check', 'TS-402.02']);
  assert.equal(checked.status, 0, checked.stderr);
  assert.match(checked.stdout, /TS-402\.02 parameter binding checks: 2/);
  assert.match(checked.stdout, /binding=verified parameter=mode/);
  assert.match(checked.stdout, /binding=shadowed parameter=mode/);
});
