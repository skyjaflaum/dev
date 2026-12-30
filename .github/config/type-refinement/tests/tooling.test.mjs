import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { createRequire } from 'node:module';
import ts from 'typescript';
import { compileFixtureProject } from '../../../../scripts/type-refinement/compiler.mjs';

const require = createRequire(import.meta.url);

async function writeProject(root, files, { include, exclude = [] } = {}) {
  for (const [name, source] of Object.entries(files)) {
    const file = path.join(root, name);
    await fs.mkdir(path.dirname(file), { recursive: true });
    await fs.writeFile(file, source);
  }
  const config = path.join(root, 'tsconfig.json');
  await fs.writeFile(config, JSON.stringify({
    compilerOptions: { noEmit: true, strict: true, target: 'ES2022', lib: ['ES2022'], types: [] },
    include: include ?? ['src/**/*.ts', 'generated/**/*.d.ts'], exclude,
  }));
  return config;
}

test('[transpile] transpile-only accepts a marked type error that the scoped project checker rejects', async t => {
  const root = await fs.mkdtemp(path.join(os.tmpdir(), 'type-refinement-transpile-'));
  t.after(() => fs.rm(root, { recursive: true, force: true }));
  const config = await writeProject(root, {
    'src/entry.ts': 'const record: { count: number } = { /* @expect-error TS2322:start */count/* @expect-error TS2322:end */: "not a number" };\nvoid record;\n',
  });
  const source = await fs.readFile(path.join(root, 'src/entry.ts'), 'utf8');
  const transpiled = ts.transpileModule(source, { compilerOptions: { target: ts.ScriptTarget.ES2022 }, reportDiagnostics: true });
  assert.equal((transpiled.diagnostics ?? []).some(d => d.category === ts.DiagnosticCategory.Error), false);
  const checked = await compileFixtureProject({ project: config, fixtureRoot: root });
  assert.equal(checked.ok, true, JSON.stringify(checked.diagnostics));
  assert.deepEqual(checked.diagnostics.map(d => d.code), [2322]);
  const packagePath = require.resolve('typescript/package.json');
  const executable = path.resolve(path.dirname(packagePath), '..', '.bin', 'tsc');
  const realCheck = spawnSync(executable, ['--noEmit', '-p', config], { encoding: 'utf8' });
  assert.notEqual(realCheck.status, 0, realCheck.stdout);
  assert.match(realCheck.stdout, /error TS2322/);
});

test('[membership] pinned tsc --listFilesOnly includes a required local generated declaration and omits excluded inputs', async t => {
  const root = await fs.mkdtemp(path.join(os.tmpdir(), 'type-refinement-files-'));
  t.after(() => fs.rm(root, { recursive: true, force: true }));
  const projectRoot = path.join(root, 'worker');
  const config = await writeProject(projectRoot, {
    'src/entry.ts': 'export const binding: GeneratedBinding = { id: "ok" };\n',
    'generated/bindings.d.ts': 'interface GeneratedBinding { id: string }\n',
    'fixtures/ignored.ts': 'export const excluded: MissingFixtureType = 1;\n',
    '../other-root/cross.ts': 'export const crossRoot: MissingCrossRootType = 1;\n',
  }, { include: ['src/**/*.ts', 'generated/**/*.d.ts'], exclude: ['fixtures/**', '../other-root/**'] });
  const packagePath = require.resolve('typescript/package.json');
  const executable = path.resolve(path.dirname(packagePath), '..', '.bin', 'tsc');
  const broadConfig = path.join(projectRoot, 'tsconfig.json');
  await fs.writeFile(broadConfig, JSON.stringify({
    compilerOptions: { noEmit: true, strict: true, target: 'ES2022', lib: ['ES2022'], types: [] },
    include: ['**/*.ts', '../other-root/**/*.ts'],
  }));
  const broadListing = spawnSync(executable, ['--listFilesOnly', '-p', broadConfig], { encoding: 'utf8' });
  assert.equal(broadListing.status, 0, broadListing.stderr);
  const broadFiles = broadListing.stdout.split(/\r?\n/).filter(Boolean).map(file => path.resolve(file));
  assert.ok(broadFiles.includes(path.join(projectRoot, 'fixtures/ignored.ts')));
  assert.ok(broadFiles.includes(path.join(root, 'other-root/cross.ts')));

  await fs.writeFile(broadConfig, JSON.stringify({
    compilerOptions: { noEmit: true, strict: true, target: 'ES2022', lib: ['ES2022'], types: [] },
    include: ['src/**/*.ts', 'generated/**/*.d.ts'],
    exclude: ['fixtures/**', '../other-root/**'],
  }));
  const listing = spawnSync(executable, ['--listFilesOnly', '-p', config], { encoding: 'utf8' });
  assert.equal(listing.status, 0, listing.stderr);
  const files = listing.stdout.split(/\r?\n/).filter(Boolean).map(file => path.resolve(file));
  assert.ok(files.includes(path.join(projectRoot, 'src/entry.ts')));
  assert.ok(files.includes(path.join(projectRoot, 'generated/bindings.d.ts')));
  assert.ok(!files.includes(path.join(projectRoot, 'fixtures/ignored.ts')));
  assert.ok(!files.includes(path.join(root, 'other-root/cross.ts')));
  const checked = await compileFixtureProject({ project: config, fixtureRoot: root });
  assert.equal(checked.ok, true, JSON.stringify(checked.diagnostics));
  await fs.rm(path.join(projectRoot, 'generated/bindings.d.ts'));
  const missingGenerated = spawnSync(executable, ['--noEmit', '-p', config], { encoding: 'utf8' });
  assert.notEqual(missingGenerated.status, 0, missingGenerated.stdout);
  assert.match(missingGenerated.stdout, /Cannot find name 'GeneratedBinding'/);
});
