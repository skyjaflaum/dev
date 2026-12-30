import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
import { compileFixtureProject } from '../../../../scripts/type-refinement/compiler.mjs';

const require = createRequire(import.meta.url);

async function project(root, name, files, options = {}) {
  const directory = path.join(root, name);
  await fs.mkdir(directory, { recursive: true });
  for (const [file, source] of Object.entries(files)) {
    const target = path.join(directory, file);
    await fs.mkdir(path.dirname(target), { recursive: true });
    await fs.writeFile(target, source);
  }
  const config = path.join(directory, 'tsconfig.json');
  await fs.writeFile(config, JSON.stringify({
    extends: '../tsconfig.base.json',
    compilerOptions: options,
    files: Object.keys(files),
  }));
  return config;
}

test('[hosts] effective host projects keep Worker, browser, Node and tooling ambient inputs isolated', async t => {
  const root = await fs.mkdtemp(path.join(os.tmpdir(), 'type-refinement-environment-'));
  t.after(() => fs.rm(root, { recursive: true, force: true }));
  await fs.writeFile(path.join(root, 'tsconfig.base.json'), JSON.stringify({
    compilerOptions: { noEmit: true, strict: true, target: 'ES2022', lib: ['ES2022'], types: [] },
  }));

  const worker = await project(root, 'worker', {
    'host.d.ts': 'declare const env: { readonly KIND: "worker" };\ndeclare function addEventListener(type: "fetch", listener: (event: FetchEvent) => void): void;\ninterface FetchEvent { readonly request: Request; }\ninterface Request { readonly url: string; }\n',
    'entry.ts': 'if (env.KIND !== "worker") throw new Error("bad host");\naddEventListener("fetch", event => event.request.url);\n/* @expect-error TS2584:start */document/* @expect-error TS2584:end */;\n/* @expect-error TS2591:start */process/* @expect-error TS2591:end */;\n',
  });
  const browser = await project(root, 'browser', {
    'host.d.ts': 'declare const document: { readonly title: string };\n',
    'entry.ts': 'document.title;\n/* @expect-error TS2304:start */env/* @expect-error TS2304:end */;\n/* @expect-error TS2591:start */process/* @expect-error TS2591:end */;\n',
  });
  const node = await project(root, 'node', {
    'host.d.ts': 'declare const process: { readonly version: string };\n',
    'entry.ts': 'process.version;\nprocess./* @expect-error TS2339:start */argv/* @expect-error TS2339:end */;\n/* @expect-error TS2584:start */document/* @expect-error TS2584:end */;\n/* @expect-error TS2304:start */env/* @expect-error TS2304:end */;\n',
  });
  const tooling = await project(root, 'tooling', {
    'host.d.ts': 'declare const process: { readonly argv: string[] };\n',
    'entry.ts': 'process.argv;\nprocess./* @expect-error TS2339:start */version/* @expect-error TS2339:end */;\n/* @expect-error TS2584:start */document/* @expect-error TS2584:end */;\n/* @expect-error TS2304:start */env/* @expect-error TS2304:end */;\n',
  });

  for (const [name, config] of Object.entries({ worker, browser, node, tooling })) {
    const result = await compileFixtureProject({ project: config, fixtureRoot: path.dirname(config) });
    assert.equal(result.ok, true, `${name}: expected=${JSON.stringify(result.expected)} actual=${JSON.stringify(result.diagnostics)}`);
  }
});

test('[leak] project include membership excludes sibling host declarations and detects deliberate contamination', async t => {
  const root = await fs.mkdtemp(path.join(os.tmpdir(), 'type-refinement-membership-'));
  t.after(() => fs.rm(root, { recursive: true, force: true }));
  await fs.mkdir(path.join(root, 'worker'), { recursive: true });
  await fs.mkdir(path.join(root, 'browser'), { recursive: true });
  await fs.writeFile(path.join(root, 'worker', 'entry.ts'), '/* @expect-error TS2584:start */document/* @expect-error TS2584:end */;\n');
  await fs.writeFile(path.join(root, 'browser', 'ambient.d.ts'), 'declare const document: { title: string };\n');
  const config = path.join(root, 'worker', 'tsconfig.json');
  await fs.writeFile(config, JSON.stringify({ compilerOptions: { noEmit: true, strict: true, lib: ['ES2022'], types: [] }, include: ['entry.ts'] }));
  const clean = await compileFixtureProject({ project: config, fixtureRoot: root });
  assert.equal(clean.ok, true, JSON.stringify({ expected: clean.expected, diagnostics: clean.diagnostics }));

  await fs.writeFile(path.join(root, 'worker', 'tsconfig.json'), JSON.stringify({
    compilerOptions: { noEmit: true, strict: true, lib: ['ES2022'], types: [] },
    include: ['entry.ts', '../browser/ambient.d.ts'],
  }));
  const contaminated = await compileFixtureProject({ project: config, fixtureRoot: root });
  assert.equal(contaminated.ok, false, 'browser declaration must invalidate the expected Worker diagnostic');
  assert.deepEqual(contaminated.diagnostics, []);
  await assert.rejects(
    compileFixtureProject({ project: config, fixtureRoot: path.join(root, 'worker') }),
    /includes files outside fixtureRoot/,
  );
});

test('[compiler] project TypeScript 5.9.3 resolves from this install and runs through its local executable', () => {
  const packagePath = require.resolve('typescript/package.json');
  const packageInfo = require(packagePath);
  const installRoot = path.resolve(path.dirname(packagePath), '..');
  assert.equal(packageInfo.version, '5.9.3');
  const repoRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../../../');
  assert.equal(packagePath.startsWith(path.join(repoRoot, 'node_modules', 'typescript')), true);

  const lock = require('../../../../package-lock.json');
  assert.equal(lock.packages[''].devDependencies.typescript, '5.9.3');
  assert.equal(lock.packages['node_modules/typescript'].version, '5.9.3');
  const executable = path.resolve(installRoot, '.bin', 'tsc');
  const result = spawnSync(executable, ['--version'], { encoding: 'utf8' });
  assert.equal(result.status, 0, result.stderr);
  assert.equal(result.stdout.trim(), 'Version 5.9.3');
});
