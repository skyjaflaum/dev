import test from 'node:test';
import ts from 'typescript';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import path from 'node:path';
import fs from 'node:fs/promises';
import os from 'node:os';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../../..');
const tsc = path.resolve(root, 'node_modules/.bin/tsc');

async function compileSource(source) {
  const directory = await fs.mkdtemp(path.join(os.tmpdir(), 'skyaflaum-contract-'));
  try {
    const files = typeof source === 'string' ? { 'case.ts': source } : source;
    for (const [file, contents] of Object.entries(files)) {
      await fs.mkdir(path.dirname(path.join(directory, file)), { recursive: true });
      await fs.writeFile(path.join(directory, file), contents);
    }
    await fs.writeFile(path.join(directory, 'tsconfig.json'), JSON.stringify({
      compilerOptions: { strict: true, noEmit: true, target: 'ES2022', lib: ['ES2022'], types: [],
        strictBindCallApply: true }, files: Object.keys(files),
    }));
    const result = spawnSync(tsc, ['--project', path.join(directory, 'tsconfig.json')], { cwd: root, encoding: 'utf8' });
    return { status: result.status, output: result.stdout + result.stderr };
  } finally { await fs.rm(directory, { recursive: true, force: true }); }
}

test('[TS-231.01] compiler resolves finite, open, templated and shadowed Record contracts', async () => {
  const directory = await fs.mkdtemp(path.join(os.tmpdir(), 'record-contract-'));
  try {
    const file = path.join(directory, 'entry.ts');
    const template = '`ok_${string}`';
    const cases = [
      ['"ok" | "bad"', '{ ok: 200, bad: 503 }', [], ['bad', 'ok'], [], false],
      ['"ok" | "bad"', '{ ok: 200 }', [1360], ['bad', 'ok'], [], false],
      ['string', '{ ok: 200 }', [], [], ['string'], false],
      [template, '{ ok_one: 200 }', [], [], [template], false],
      ['"ok" | "bad"', '{ ok: 200 }', [], ['bad', 'ok'], [], true],
    ];
    for (const [key, value, errors, properties, indexes, local] of cases) {
      await fs.writeFile(file, [
        ...(local ? ['type Record<K extends PropertyKey, V> = { [P in K]?: V };'] : []),
        'type Outcome = ' + key + ';',
        'const outcomes = ' + value + ' satisfies Record<Outcome, number>;',
        'export {};',
      ].join('\n'));
      const compiler = ts.createProgram([file], { noEmit: true, strict: true, types: [] });
      const checker = compiler.getTypeChecker();
      const declarations = compiler.getSourceFile(file).statements.find(ts.isVariableStatement).declarationList.declarations;
      const assertion = declarations[0].initializer;
      assert.ok(ts.isSatisfiesExpression(assertion));
      const symbol = checker.getSymbolAtLocation(assertion.type.typeName);
      assert.equal(path.basename(symbol.declarations[0].getSourceFile().fileName), local ? 'entry.ts' : 'lib.es5.d.ts');
      const target = checker.getTypeFromTypeNode(assertion.type);
      assert.deepEqual(checker.getPropertiesOfType(target).map(property => property.name).sort(), properties);
      assert.deepEqual(checker.getIndexInfosOfType(target).map(index => checker.typeToString(index.keyType)), indexes);
      assert.deepEqual(ts.getPreEmitDiagnostics(compiler).map(item => item.code), errors);
    }
  } finally { await fs.rm(directory, { recursive: true, force: true }); }
});

test('[TS-272.01] strictBindCallApply checks receiver at invocation', async () => {
  const source = 'type Visitor = (this: { id: string }, record: string) => void; declare const visit: Visitor; visit.call({ id: "a" }, "row");';
  const accepted = await compileSource(source);
  assert.equal(accepted.status, 0, accepted.output);
  const rejected = await compileSource(source.replace('{ id: "a" }', '{ id: 1 }') + '\nvisit("row");');
  assert.match(rejected.output, /TS2322/);
  assert.match(rejected.output, /TS2684/);
});

test('[TS-263.01] emitted package entry permits structural use and rejects missing named export', async () => {
  const directory = await fs.mkdtemp(path.join(os.tmpdir(), 'skyaflaum-entry-'));
  try {
    const make = async (name, source, consumer) => {
      const project = path.join(directory, name);
      await fs.mkdir(path.join(project, 'src'), { recursive: true });
      await fs.writeFile(path.join(project, 'src/query.ts'), source);
      await fs.writeFile(path.join(project, 'src/index.ts'), 'export { find } from "./query.js";' + (name === 'public-name' ? 'export type { Query } from "./query.js";' : ''));
      await fs.writeFile(path.join(project, 'package.json'), JSON.stringify({ name: 'fixture-pkg', type: 'module', exports: { '.': { types: './dist/index.d.ts' } } }));
      await fs.writeFile(path.join(project, 'tsconfig.json'), JSON.stringify({ compilerOptions: { strict: true, declaration: true, emitDeclarationOnly: true, outDir: 'dist', target: 'ES2022', module: 'NodeNext', moduleResolution: 'NodeNext', types: [] }, include: ['src/index.ts'] }));
      const emitted = spawnSync(tsc, ['--project', path.join(project, 'tsconfig.json')], { cwd: root, encoding: 'utf8' });
      assert.equal(emitted.status, 0, emitted.stdout + emitted.stderr);
      const consumerRoot = path.join(directory, 'consumer-' + name);
      const installed = path.join(consumerRoot, 'node_modules/fixture-pkg');
      await fs.mkdir(installed, { recursive: true });
      await fs.copyFile(path.join(project, 'package.json'), path.join(installed, 'package.json'));
      await fs.cp(path.join(project, 'dist'), path.join(installed, 'dist'), { recursive: true });
      await fs.writeFile(path.join(consumerRoot, 'consumer.mts'), consumer);
      await fs.writeFile(path.join(consumerRoot, 'tsconfig.json'), JSON.stringify({
        compilerOptions: { strict: true, noEmit: true, target: 'ES2022', module: 'NodeNext', moduleResolution: 'NodeNext', types: [] },
        files: ['consumer.mts'],
      }));
      return spawnSync(tsc, ['--project', path.join(consumerRoot, 'tsconfig.json')], { cwd: consumerRoot, encoding: 'utf8' });
    };
    const src = 'export interface Query { key: string } export interface Query { limit?: number } export function find(token: string, q: Query) { return q.key }';
    const structural = await make('hidden', src, 'import { find } from "fixture-pkg"; const value: string = find("x", { key: "ok", limit: 1 });');
    assert.equal(structural.status, 0, structural.stdout + structural.stderr);
    const hidden = await make('hidden-name', src, 'import { Query } from "fixture-pkg";');
    assert.notEqual(hidden.status, 0);
    assert.match(hidden.stdout + hidden.stderr, /TS2305/);
    const exported = await make('public-name', src, 'import { Query } from "fixture-pkg"; const q: Query = { key: "ok" };');
    assert.equal(exported.status, 0, exported.stdout + exported.stderr);
  } finally { await fs.rm(directory, { recursive: true, force: true }); }
});

test('[TS-277.02] isolated browser consumer exposes transitive node declaration and browser-only control', async () => {
  const directory = await fs.mkdtemp(path.join(os.tmpdir(), 'skyaflaum-browser-'));
  try {
    const run = async (payload) => {
      const project = await fs.mkdtemp(path.join(directory, 'case-'));
      await fs.mkdir(path.join(project, 'src'), { recursive: true });
      await fs.writeFile(path.join(project, 'src/payload.ts'), payload);
      if (payload.includes('node:buffer')) await fs.writeFile(path.join(project, 'src/node-buffer.d.ts'), 'declare module "node:buffer" { export interface Buffer {} }');
      await fs.writeFile(path.join(project, 'src/index.ts'), 'export type { Payload } from "./payload.js";');
      await fs.writeFile(path.join(project, 'package.json'), JSON.stringify({ name: 'browser-fixture', type: 'module', exports: { '.': { types: './dist/index.d.ts' } } }));
      await fs.writeFile(path.join(project, 'tsconfig.emit.json'), JSON.stringify({ compilerOptions: { strict: true, declaration: true, emitDeclarationOnly: true, outDir: 'dist', target: 'ES2022', module: 'NodeNext', moduleResolution: 'NodeNext', types: [] }, include: ['src/**/*.ts', 'src/**/*.d.ts'] }));
      const emitted = spawnSync(tsc, ['--project', path.join(project, 'tsconfig.emit.json')], { cwd: root, encoding: 'utf8' });
      assert.equal(emitted.status, 0, emitted.stdout + emitted.stderr);
      await fs.writeFile(path.join(project, 'consumer.mts'), 'import type { Payload } from "browser-fixture"; declare const value: Payload; void value;');
      await fs.writeFile(path.join(project, 'tsconfig.browser.json'), JSON.stringify({ compilerOptions: { strict: true, noEmit: true, target: 'ES2022', lib: ['ES2022', 'DOM'], module: 'NodeNext', moduleResolution: 'NodeNext', types: [], skipLibCheck: false }, files: ['consumer.mts'] }));
      return spawnSync(tsc, ['--project', path.join(project, 'tsconfig.browser.json')], { cwd: project, encoding: 'utf8' });
    };
    const nodeDependent = await run('export type Payload = import("node:buffer").Buffer;');
    assert.notEqual(nodeDependent.status, 0);
    assert.match(nodeDependent.stdout + nodeDependent.stderr, /dist[\\/]payload\.d\.ts\(1,30\): error TS2307:/);
    const browserOnly = await run('export type Payload = Uint8Array;');
    assert.equal(browserOnly.status, 0, browserOnly.stdout + browserOnly.stderr);
  } finally { await fs.rm(directory, { recursive: true, force: true }); }
});
