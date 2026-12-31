import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { compileFixtureProject } from '../../../../scripts/type-refinement/compiler.mjs';

async function compile(t, source, options = {}) {
  const root = await fs.mkdtemp(path.join(os.tmpdir(), 'domain-evidence-'));
  t.after(() => fs.rm(root, { recursive: true, force: true }));
  const fixtureRoot = path.join(root, 'fixtures');
  await fs.mkdir(fixtureRoot);
  await fs.writeFile(path.join(fixtureRoot, 'sample.ts'), source);
  const project = path.join(root, 'tsconfig.json');
  await fs.writeFile(project, JSON.stringify({ compilerOptions: { strict: true, noEmit: true, types: [], ...options }, include: ['fixtures/**/*.ts'] }));
  return compileFixtureProject({ project, fixtureRoot });
}

test('[domain-completeness] bidirectional equality rejects missing values and runtime spread collisions overwrite keys', async t => {
  const good = await compile(t, `
type Equal<A, B> = (<T>() => T extends A ? 1 : 2) extends (<T>() => T extends B ? 1 : 2) ? true : false;
type Expect<T extends true> = T;
type U = 'a' | 'b';
const O = { a: 'a', b: 'b' } as const;
type Values = typeof O[keyof typeof O];
type Forward = Expect<Equal<Values extends U ? true : false, true>>;
type Reverse = Expect<Equal<U extends Values ? true : false, true>>;
`);
  assert.equal(good.ok, true, JSON.stringify(good.diagnostics));
  const bad = await compile(t, `
type Equal<A, B> = (<T>() => T extends A ? 1 : 2) extends (<T>() => T extends B ? 1 : 2) ? true : false;
type Expect<T extends true> = T;
type U = 'a' | 'b';
const base = { a: 'a', b: 'b' } as const;
const O = { ...base, a: 'c' } as const;
type Values = typeof O[keyof typeof O];
type Forward = Expect<Equal<Values extends U ? true : false, true>>;
type Reverse = Expect<Equal<U extends Values ? true : false, true>>;
`);
  assert.equal(bad.ok, false);
  assert.deepEqual(bad.diagnostics.map(item => item.code), [2344, 2344]);
  const runtime = { ...{ a: 'a', b: 'b' }, a: 'c' };
  assert.deepEqual(Object.values(runtime), ['c', 'b']);
});

test('[payload-correlation] producer states and consumer narrowing compile with exact optional semantics', async t => {
  const loose = await compile(t, `
type Loose = { status: 'pending' | 'ready'; value?: string };
const pendingWithValue: Loose = { status: 'pending', value: 'x' };
const readyWithoutValue: Loose = { status: 'ready' };
`);
  assert.equal(loose.ok, true, JSON.stringify(loose.diagnostics));
  const correlated = await compile(t, `
type State = { status: 'pending'; value?: never } | { status: 'ready'; value: string };
const pending: State = { status: 'pending' };
const ready: State = { status: 'ready', value: 'x' };
function consume(state: State) { if (state.status === 'ready') { const value: string = state.value; return value; } return undefined; }
`, { exactOptionalPropertyTypes: true });
  assert.equal(correlated.ok, true, JSON.stringify(correlated.diagnostics));
  const invalid = await compile(t, `
type State = { status: 'pending'; value?: never } | { status: 'ready'; value: string };
const badPending: State = { status: 'pending', value: 'x' };
const badUndefined: State = { status: 'pending', value: undefined };
const badReady: State = { status: 'ready' };
`, { exactOptionalPropertyTypes: true });
  assert.deepEqual(invalid.diagnostics.map(item => item.code), [2322, 2375, 2322]);
});

test('[open-domain] identical cases and fallback keep broad boundary acceptance distinct from narrowing', async t => {
  const broad = `function run(mode: string) { switch (mode) { case 'full': return 1; case 'delta': return 2; default: return 0; } }\nrun('unknown');`;
  const narrow = `function run(mode: 'full' | 'delta') { switch (mode) { case 'full': return 1; case 'delta': return 2; default: return 0; } }\nrun(/* @expect-error TS2345:start */'unknown'/* @expect-error TS2345:end */);`;
  const accepted = await compile(t, broad);
  assert.equal(accepted.ok, true, JSON.stringify(accepted.diagnostics));
  const rejected = await compile(t, narrow);
  assert.equal(rejected.ok, true, JSON.stringify(rejected.diagnostics));
  const run = Function('mode', `switch (mode) { case 'full': return 1; case 'delta': return 2; default: return 0; }`);
  assert.equal(run('unknown'), 0);
});

test('[require-provenance] identical calls resolve to ambient and local declarations', async t => {
  const cases = [
    ['ambient', 'declare function require(name: string): unknown;'],
    ['local', 'function require(name: string): unknown { return name; }'],
  ];
  for (const [kind, declaration] of cases) {
    const root = await fs.mkdtemp(path.join(os.tmpdir(), 'require-provenance-'));
    t.after(() => fs.rm(root, { recursive: true, force: true }));
    const fixtureRoot = path.join(root, 'fixtures');
    const project = path.join(root, 'tsconfig.json');
    const file = path.join(fixtureRoot, 'entry.ts');
    await fs.mkdir(fixtureRoot);
    await fs.writeFile(project, JSON.stringify({
      compilerOptions: { strict: true, noEmit: true, types: [] },
      include: ['fixtures/**/*.ts'],
    }));
    await fs.writeFile(file, declaration + '\nconst local = require("foo");\n');
    const result = await compileFixtureProject({
      project, fixtureRoot,
      inspect: ({ program, checker, ts }) => {
        const source = program.getSourceFile(file);
        const call = source.statements.find(ts.isVariableStatement).declarationList.declarations[0].initializer;
        assert.ok(ts.isCallExpression(call));
        const symbol = checker.getSymbolAtLocation(call.expression);
        const declaration = symbol.valueDeclaration;
        assert.ok(ts.isFunctionDeclaration(declaration));
        assert.equal(checker.getResolvedSignature(call).declaration, declaration);
        return {
          call: call.getText(), file: declaration.getSourceFile().fileName,
          ambient: Boolean(ts.getCombinedModifierFlags(declaration) & ts.ModifierFlags.Ambient),
          body: Boolean(declaration.body),
        };
      },
    });
    assert.equal(result.ok, true, JSON.stringify(result.diagnostics));
    assert.deepEqual(result.inspection, { call: 'require("foo")', file, ambient: kind === 'ambient', body: kind === 'local' });
  }
});

test('[module-migration] Node CommonJS and ESM fixtures preserve resolution, interop and conditional evaluation observations', async t => {
  const root = await fs.mkdtemp(path.join(os.tmpdir(), 'module-migration-'));
  t.after(() => fs.rm(root, { recursive: true, force: true }));
  await fs.writeFile(path.join(root, 'package.json'), '{"type":"module"}');
  await fs.writeFile(path.join(root, 'dep.cjs'), "globalThis.trace.push('dep'); module.exports = { value: 'ok' };\n");
  await fs.writeFile(path.join(root, 'original.cjs'), "globalThis.trace = []; if (process.env.LOAD === 'yes') { const loaded = require('./dep.cjs'); trace.push('run:' + loaded.value); } console.log(JSON.stringify(trace));\n");
  await fs.writeFile(path.join(root, 'migrated.mjs'), "globalThis.trace = []; if (process.env.LOAD === 'yes') { const loaded = await import('./dep.cjs'); trace.push('run:' + loaded.value + ':' + loaded.default.value); } console.log(JSON.stringify(trace));\n");
  const execute = (file, load) => spawnSync(process.execPath, [path.join(root, file)], { cwd: root, encoding: 'utf8', env: { ...process.env, LOAD: load } });
  const cjsOn = execute('original.cjs', 'yes'), esmOn = execute('migrated.mjs', 'yes');
  assert.equal(cjsOn.status, 0, cjsOn.stderr); assert.equal(esmOn.status, 0, esmOn.stderr);
  assert.deepEqual(JSON.parse(cjsOn.stdout), ['dep', 'run:ok']);
  assert.deepEqual(JSON.parse(esmOn.stdout), ['dep', 'run:undefined:ok']);
  const cjsOff = execute('original.cjs', 'no'), esmOff = execute('migrated.mjs', 'no');
  assert.deepEqual(JSON.parse(cjsOff.stdout), []); assert.deepEqual(JSON.parse(esmOff.stdout), []);
  const missing = spawnSync(process.execPath, ['-e', `console.log(typeof absentName === 'null'); try { absentName === null; } catch (error) { console.log(error.name); }`], { encoding: 'utf8' });
  assert.deepEqual(missing.stdout.trim().split('\n'), ['false', 'ReferenceError']);
});
