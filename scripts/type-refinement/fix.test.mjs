import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import test from 'node:test';
import ts from 'typescript';

const repo = path.resolve(import.meta.dirname, '../..');

test('explicit fix previews and applies one TS/TSX candidate, while refusing stale and ambiguous inputs', t => {
  const root = fs.realpathSync(fs.mkdtempSync(path.join(os.tmpdir(), 'ast-grep-fix-')));
  t.after(() => fs.rmSync(root, { recursive: true, force: true }));
  const workspace = path.join(root, 'workers/fixture');
  const runtime = path.join(root, 'scripts/type-refinement');
  fs.mkdirSync(runtime, { recursive: true });
  fs.mkdirSync(workspace, { recursive: true });
  fs.mkdirSync(path.join(root, 'node_modules'));
  fs.cpSync(path.join(repo, 'node_modules/typescript'), path.join(root, 'node_modules/typescript'), { recursive: true });
  fs.copyFileSync(path.join(repo, 'package-lock.json'), path.join(root, 'package-lock.json'));
  for (const module of ['fix.mjs', 'project.mjs']) fs.copyFileSync(path.join(repo, 'scripts/type-refinement', module), path.join(runtime, module));
  assert.equal(spawnSync('git', ['init', '-q'], { cwd: root }).status, 0);
  fs.writeFileSync(path.join(root, '.gitignore'), 'ignored.ts\n');
  const manifest = path.join(workspace, 'package.json');
  fs.writeFileSync(manifest, '{"name":"ast-grep-fix-fixture","type":"module"}');
  const base = path.join(workspace, 'tsconfig.json');
  fs.writeFileSync(base, JSON.stringify({ compilerOptions: {
    strict: true, noEmit: true, target: 'ES2022', lib: ['ES2022'], types: [],
    module: 'NodeNext', moduleResolution: 'NodeNext', jsx: 'preserve',
  } }));
  const dir = fs.mkdtempSync(path.join(workspace, '.fix-fixture-'));
  function run(project, file, extra = []) {
    return spawnSync(process.execPath, [
      path.join(runtime, 'fix.mjs'), '--project', project, '--rule', 'ts-refinement-335-04', '--file', file, ...extra,
    ], { cwd: root, encoding: 'utf8' });
  }
  for (const ext of ['ts', 'tsx']) {
    const caseDir = path.join(dir, ext);
    fs.mkdirSync(caseDir);
    const tsconfig = path.join(caseDir, 'tsconfig.json');
    fs.writeFileSync(tsconfig, JSON.stringify({ extends: '../../tsconfig.json', include: [`./*.${ext}`] }));
    const file = path.join(caseDir, `candidate.${ext}`);
    const before = ext === 'tsx'
      ? 'declare global { namespace JSX { interface IntrinsicElements { span: object } } }\n'
        + 'export class Candidate { public run() { return <span />; } }\n'
      : 'export class Candidate { public run() { return 1; } }\n';
    fs.writeFileSync(file, before);
    const preview = run(tsconfig, file);
    assert.equal(preview.status, 0, `${file}: ${preview.stderr}`);
    assert.match(preview.stdout, /^Preview [a-f0-9]{64}/m);
    assert.match(preview.stdout, /-export class Candidate \{ public run/);
    assert.match(preview.stdout, /\+export class Candidate \{ run/);
    assert.equal(fs.readFileSync(file, 'utf8'), before, 'preview must not write');
    const digest = preview.stdout.match(/^Preview ([a-f0-9]{64})/m)[1];
    fs.writeFileSync(file, `${before}// changed after preview\n`);
    const stale = run(tsconfig, file, ['--apply', digest]);
    assert.notEqual(stale.status, 0);
    assert.match(stale.stderr, /No eligible|stale|changed/i);
    fs.writeFileSync(file, before);
    const current = run(tsconfig, file);
    const currentDigest = current.stdout.match(/^Preview ([a-f0-9]{64})/m)[1];
    const applied = run(tsconfig, file, ['--apply', currentDigest]);
    assert.equal(applied.status, 0, applied.stderr);
    assert.equal(fs.readFileSync(file, 'utf8'), before.replace('public ', ''));
    assert.notEqual(run(tsconfig, file).status, 0, 'rewrite is idempotent');
    fs.writeFileSync(file, before);
    const configPreview = run(tsconfig, file);
    const configDigest = configPreview.stdout.match(/^Preview ([a-f0-9]{64})/m)[1];
    fs.appendFileSync(tsconfig, '\n');
    const changedProject = run(tsconfig, file, ['--apply', configDigest]);
    assert.notEqual(changedProject.status, 0, 'project changes invalidate preview');
    assert.equal(fs.readFileSync(file, 'utf8'), before);
  }
  const negativeDir = path.join(dir, 'negative');
  fs.mkdirSync(negativeDir);
  const negativeConfig = path.join(negativeDir, 'tsconfig.json');
  fs.writeFileSync(negativeConfig, JSON.stringify({ extends: '../../tsconfig.json', include: ['./*.ts'] }));
  const skipped = path.join(negativeDir, 'inherited.ts');
  fs.writeFileSync(skipped, 'class Base {} class Candidate extends Base { public run() {} }\n');
  const negative = run(negativeConfig, skipped);
  assert.notEqual(negative.status, 0);
  assert.match(negative.stderr, /No eligible/);
  fs.writeFileSync(skipped, 'class Candidate { /* contract note */ public run() {} }\n');
  assert.notEqual(run(negativeConfig, skipped).status, 0, 'comment-boundary cases remain manual');

  const preserveDir = path.join(dir, 'preserve');
  fs.mkdirSync(preserveDir);
  const preserveConfig = path.join(preserveDir, 'tsconfig.json');
  fs.writeFileSync(preserveConfig, JSON.stringify({ extends: '../../tsconfig.json', include: ['./*.ts'] }));
  const preserveFile = path.join(preserveDir, 'bom-crlf.ts');
  const originalBytes = Buffer.from('\uFEFFexport class Candidate {\r\n  public run() { return 1; }\r\n}\r\n');
  fs.writeFileSync(preserveFile, originalBytes);
  const preservePreview = run(preserveConfig, preserveFile);
  const preserveDigest = preservePreview.stdout.match(/^Preview ([a-f0-9]{64})/m)[1];
  const preserveApply = run(preserveConfig, preserveFile, ['--apply', preserveDigest]);
  assert.equal(preserveApply.status, 0, preserveApply.stderr);
  assert.deepEqual(fs.readFileSync(preserveFile), Buffer.from('\uFEFFexport class Candidate {\r\n  run() { return 1; }\r\n}\r\n'));

  const excluded = [
    ['decorated.ts', 'function decorate<T>(value: T) { return value; } @decorate class Candidate { public run() {} }', /No eligible/],
    ['overload.ts', 'class Candidate { "run"(value: string): string; public run(value: string) { return value; } }', /No eligible/],
    ['generated.ts', '// This file was generated. DO NOT EDIT.\nclass Candidate { public run() {} }', /Generated/],
    ['ignored.ts', 'class Candidate { public run() {} }', /Ignored/],
    ['module.mts', 'class Candidate { public run() {} }', /authored/],
  ];
  for (const [name, source, expected] of excluded) {
    const file = path.join(negativeDir, name);
    fs.writeFileSync(file, source);
    if (name === 'ignored.ts') assert.equal(spawnSync('git', ['add', '-f', '--', file], { cwd: root }).status, 0);
    fs.writeFileSync(negativeConfig, JSON.stringify({ extends: '../../tsconfig.json', files: [name] }));
    const rejected = run(negativeConfig, file);
    assert.notEqual(rejected.status, 0, name);
    assert.match(rejected.stderr, expected);
    assert.equal(fs.readFileSync(file, 'utf8'), source);
  }

  const symlink = path.join(dir, 'linked');
  fs.symlinkSync(preserveDir, symlink, 'dir');
  const linked = run(path.join(symlink, 'tsconfig.json'), path.join(symlink, 'bom-crlf.ts'));
  assert.notEqual(linked.status, 0);
  assert.match(linked.stderr, /Symbolic links/);

  const dependencyDir = path.join(dir, 'dependency');
  fs.mkdirSync(dependencyDir);
  const dependencyConfig = path.join(dependencyDir, 'tsconfig.json');
  fs.writeFileSync(dependencyConfig, JSON.stringify({ extends: '../../tsconfig.json', include: ['./*.ts'] }));
  const dependencyFile = path.join(dependencyDir, 'helper.ts');
  const dependentFile = path.join(dependencyDir, 'dependent.ts');
  fs.writeFileSync(dependencyFile, 'export const helper = () => 1;\n');
  fs.writeFileSync(dependentFile, "import { helper } from './helper.js';\nexport class Candidate { public run() { return helper(); } }\n");
  const dependencyPreview = run(dependencyConfig, dependentFile);
  assert.equal(dependencyPreview.status, 0, dependencyPreview.stderr);
  const dependencyDigest = dependencyPreview.stdout.match(/^Preview ([a-f0-9]{64})/m)[1];
  fs.appendFileSync(dependencyFile, '// changed dependency\n');
  assert.notEqual(run(dependencyConfig, dependentFile, ['--apply', dependencyDigest]).status, 0, 'import changes invalidate preview');
  assert.match(fs.readFileSync(dependentFile, 'utf8'), /public run/);
  for (const input of [base, manifest]) {
    const preview = run(dependencyConfig, dependentFile);
    assert.equal(preview.status, 0, preview.stderr);
    const digest = preview.stdout.match(/^Preview ([a-f0-9]{64})/m)[1];
    fs.appendFileSync(input, '\n');
    const rejected = run(dependencyConfig, dependentFile, ['--apply', digest]);
    assert.notEqual(rejected.status, 0, input);
    assert.match(rejected.stderr, /stale/);
  }
  assert.deepEqual(fs.readdirSync(dependencyDir).sort(), ['dependent.ts', 'helper.ts', 'tsconfig.json']);
});

test('manual edit reviews compile eligible examples and reject unsafe alternatives in TS and TSX', t => {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'ast-grep-manual-'));
  t.after(() => fs.rmSync(root, { recursive: true, force: true }));
  const fixtures = path.join(repo, '.github/config/type-refinement/fixtures');
  const source = fs.readFileSync(path.join(fixtures, 'manual-edit-eligibility.ts'), 'utf8');
  const expected = [
    [18046, 'return replacement.message'],
    [2741, 'const replacement: Canonical<Shape> = original'],
    [2322, 'const constructorReplacement: string = wrapper'],
    [2322, 'const replacement: string = original'],
    [2322, 'const replacementUsingIndexSignature: Record<string, unknown> = replacement'],
  ];
  for (const ext of ['ts', 'tsx']) {
    const file = path.join(root, 'manual-edit-eligibility.' + ext);
    fs.writeFileSync(file, source);
    const program = ts.createProgram([file], { noEmit: true, strict: true, types: [], jsx: ts.JsxEmit.Preserve });
    const actual = ts.getPreEmitDiagnostics(program).map(diagnostic => {
      const line = diagnostic.file.getLineAndCharacterOfPosition(diagnostic.start).line;
      return [diagnostic.code, source.split('\n')[line].trim()];
    });
    assert.deepEqual(actual, expected, ext);
  }
});
