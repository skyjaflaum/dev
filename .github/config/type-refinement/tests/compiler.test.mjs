import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { compileFixtureProject } from '../../../../scripts/type-refinement/compiler.mjs';
import { materializeFixtureProject } from './fixture-project.mjs';

async function fixture(t, source, config = { compilerOptions: { noEmit: true, strict: true }, include: ['*.ts'] }) {
  const parent = await fs.mkdtemp(path.join(os.tmpdir(), 'type-refinement-'));
  const root = path.join(parent, 'fixtures');
  await fs.mkdir(root);
  t.after(() => fs.rm(parent, { recursive: true, force: true }));
  await fs.writeFile(path.join(root, 'tsconfig.json'), JSON.stringify(config));
  await fs.writeFile(path.join(root, 'case.ts'), source);
  return root;
}

test('[markers] compiler fixture markers match exact diagnostic code, file and span', async t => {
  const root = await fixture(t, 'const /* @expect-error TS2322:start */value/* @expect-error TS2322:end */: string = 123;\n');
  const result = await compileFixtureProject({ project: path.join(root, 'tsconfig.json'), fixtureRoot: root });
  assert.equal(result.ok, true, JSON.stringify(result.diagnostics));
});

test('[072.02] readonly array is shallow and callers retain mutable aliases', async t => {
  const root = await fixture(t, [
    'type Row = { id: number };',
    'function inspect(rows: readonly Row[]) {',
    '  /* @expect-error TS2542:start */rows[0]/* @expect-error TS2542:end */ = { id: 2 };',
    '  rows./* @expect-error TS2339:start */push/* @expect-error TS2339:end */({ id: 3 });',
    '  rows[0].id++;',
    '}',
    'const mutable: Row[] = [{ id: 1 }];',
    'inspect(mutable);',
    'mutable.push({ id: 4 });',
  ].join('\n'));
  const result = await compileFixtureProject({ project: path.join(root, 'tsconfig.json'), fixtureRoot: root });
  assert.equal(result.ok, true, JSON.stringify(result.diagnostics));
  assert.deepEqual(result.expected.map(item => item.code), [2542, 2339]);
});

test('[inspection] synchronous compiler inspection runs only after exact agreement and sees isolated cross-file symbols', async t => {
  const fixture = await materializeFixtureProject({
    files: {
      'entry.ts': 'import { answer } from "./helper";\nconst /* @expect-error TS2322:start */value/* @expect-error TS2322:end */: string = answer;\n',
      'helper.ts': 'export const answer = 42;\n',
    },
  });
  t.after(fixture.cleanup);
  const result = await compileFixtureProject({
    project: fixture.project,
    fixtureRoot: fixture.fixtureRoot,
    inspect: ({ program, checker, ts }) => {
      const entry = program.getSourceFile(path.join(fixture.fixtureRoot, 'entry.ts'));
      const declaration = entry.statements[1].declarationList.declarations[0];
      const helper = program.getSourceFile(path.join(fixture.fixtureRoot, 'helper.ts'));
      assert.equal(checker.getTypeAtLocation(declaration.initializer).flags & ts.TypeFlags.NumberLiteral, ts.TypeFlags.NumberLiteral);
      assert.ok(helper);
      return program.getSourceFiles().filter(source => !program.isSourceFileDefaultLibrary(source))
        .map(source => path.resolve(source.fileName)).sort();
    },
  });
  assert.equal(result.ok, true, JSON.stringify(result.diagnostics));
  assert.deepEqual(result.inspection, [path.join(fixture.fixtureRoot, 'entry.ts'), path.join(fixture.fixtureRoot, 'helper.ts')].sort());
});

test('[inspection-gate] mismatch and omitted callbacks do not expose inspection; async callbacks are rejected', async t => {
  const fixture = await materializeFixtureProject({ files: { 'entry.ts': 'const value = 1;\n' } });
  t.after(fixture.cleanup);
  const base = { project: fixture.project, fixtureRoot: fixture.fixtureRoot };
  const plain = await compileFixtureProject(base);
  assert.equal(Object.hasOwn(plain, 'inspection'), false);
  const mismatch = await compileFixtureProject({ ...base, expected: [{ code: 9999, file: path.join(fixture.fixtureRoot, 'entry.ts'), start: 0, end: 1 }], inspect: () => 'must not run' });
  assert.equal(mismatch.ok, false);
  assert.equal(Object.hasOwn(mismatch, 'inspection'), false);
  await assert.rejects(compileFixtureProject({ ...base, inspect: async () => { throw new Error('async inspector failure'); } }), /inspect must be synchronous/);
});

test('[fixture-helper] rejects unsafe relative file maps and removes a materialized project', async () => {
  await assert.rejects(materializeFixtureProject({ files: { '../escape.ts': 'export {}' } }), /Unsafe fixture file path/);
  const fixture = await materializeFixtureProject({ files: { 'nested/entry.ts': 'export {}' }, compilerOptions: { noEmit: true } });
  await fixture.cleanup();
  await assert.rejects(fs.stat(fixture.parent), { code: 'ENOENT' });
});

test('[extras] unrelated diagnostics cannot satisfy a marked expected error', async t => {
  const root = await fixture(t, 'const /* @expect-error TS2322:start */value/* @expect-error TS2322:end */: string = 123;\nconst other: number = "wrong";\n');
  const result = await compileFixtureProject({ project: path.join(root, 'tsconfig.json'), fixtureRoot: root });
  assert.equal(result.ok, false);
  assert.equal(result.diagnostics.some(d => d.code === 2322 && d.start > 70), true);
});

test('[malformed] marker-looking text in strings is ignored and malformed comments fail', async t => {
  const root = await fixture(t, 'const text = "/* @expect-error TS2322:start */";\n');
  assert.equal((await compileFixtureProject({ project: path.join(root, 'tsconfig.json'), fixtureRoot: root })).ok, true);
  await fs.writeFile(path.join(root, 'case.ts'), '/* @expect-error TS2322:begin */\nconst value = 1;\n');
  await assert.rejects(compileFixtureProject({ project: path.join(root, 'tsconfig.json'), fixtureRoot: root }), /Malformed diagnostic marker/);
});

test('[template] template literal tails cannot forge markers and markers after interpolation remain active', async t => {
  const root = await fixture(t, [
    'const text = `literal ${1} /* @expect-error TS2322:start */ tail /* @expect-error TS2322:end */`;',
    'const /* @expect-error TS2322:start */value/* @expect-error TS2322:end */: string = 123;',
    '',
  ].join('\n'));
  const result = await compileFixtureProject({ project: path.join(root, 'tsconfig.json'), fixtureRoot: root });
  assert.equal(result.ok, true, JSON.stringify(result.diagnostics));
  assert.equal(result.expected.length, 1);
});

test('[literal] markers immediately before a string literal argument remain visible', async t => {
  const root = await fixture(t, [
    'declare function accept(value: number): void;',
    "accept(/* @expect-error TS2345:start */'wrong'/* @expect-error TS2345:end */);",
    '',
  ].join('\n'));
  const result = await compileFixtureProject({ project: path.join(root, 'tsconfig.json'), fixtureRoot: root });
  assert.equal(result.ok, true, JSON.stringify(result.diagnostics));
});

test('[imports] transitive project imports cannot pull unrelated sources into fixtures', async t => {
  const root = await fixture(t, 'import { outside } from "../outside";\nconst value: string = outside;\n');
  await fs.writeFile(path.join(path.dirname(root), 'outside.ts'), 'export const outside = 1;\n');
  await assert.rejects(compileFixtureProject({ project: path.join(root, 'tsconfig.json'), fixtureRoot: root }), /outside fixtureRoot/);
});

test('[membership] only loaded fixture files contribute their marked diagnostic spans', async t => {
  const root = await fixture(t, 'import "./dependency";\n', {
    compilerOptions: { noEmit: true, strict: true, types: [] },
    files: ['case.ts'],
  });
  await fs.writeFile(path.join(root, 'dependency.ts'), 'export const /* @expect-error TS2322:start */value/* @expect-error TS2322:end */: string = 123;\n');
  await fs.writeFile(path.join(root, 'ignored.ts'), '/* @expect-error TS2322:start */\n');
  const result = await compileFixtureProject({ project: path.join(root, 'tsconfig.json'), fixtureRoot: root });
  assert.equal(result.ok, true, JSON.stringify(result.diagnostics));
  assert.equal(result.expected.length, 1);
  assert.equal(path.basename(result.expected[0].file), 'dependency.ts');
});

test('[no-emit] compiler fixture projects reject emit and noCheck configurations', async t => {
  for (const compilerOptions of [{ noEmit: false }, { noEmit: true, noCheck: true }]) {
    const root = await fixture(t, 'const value = 1;\n', { compilerOptions, include: ['*.ts'] });
    await assert.rejects(compileFixtureProject({ project: path.join(root, 'tsconfig.json'), fixtureRoot: root }));
  }
});


for (const ext of ['ts', 'tsx']) {
  test(`[suppressions-${ext}] only real native directives are rejected in loaded fixture inputs`, async t => {
    const file = 'dependency.' + ext;
    const root = await fixture(t, `import "./dependency";`, {
      compilerOptions: { strict: true, noEmit: true, types: [], jsx: 'preserve', lib: ['ES2022'] },
      files: ['case.ts'],
    });
    const compile = () => compileFixtureProject({ project: path.join(root, 'tsconfig.json'), fixtureRoot: root });
    const write = source => fs.writeFile(path.join(root, file), source);
    const marked = 'const /* @expect-error TS2322:start */value/* @expect-error TS2322:end */: string = 123;';
    const invalid = 'export const hidden: number = "wrong";';
    for (const [directive, prefix] of [
      ['// @ts-nocheck', ''], ['// @ts-ignore', ''], ['// @ts-expect-error', ''],
      ['// @ts-ignore', marked + '\r\n'], ['/* @ts-expect-error */', ''], ['/// @ts-ignore', ''],
    ]) {
      await write(`${prefix}${directive}\n${invalid}`);
      await assert.rejects(compile(), error => {
        assert.ok(error.message.includes(`${file}:${prefix ? 2 : 1}:1`), error.message);
        assert.ok(error.message.includes(directive.match(/@\S+/)[0]), error.message);
        return true;
      });
    }
    await fs.writeFile(path.join(root, 'ignored.ts'), '// @ts-nocheck\n' + invalid);
    await write([
      'export const literal = "// @ts-nocheck";',
      'const template = `literal ${42} // @ts-expect-error`;',
      'const regex = /\\/\\/ @ts-ignore/;',
      '// This comment discusses @ts-ignore without suppressing anything.',
      ext === 'tsx' ? 'declare global { namespace JSX { interface IntrinsicElements { span: {} } } }\n' +
        'const view = <span>// @ts-ignore</span>;' : '',
      marked,
    ].join('\r\n'));
    const result = await compile();
    assert.ok(result.ok, JSON.stringify(result));
    assert.equal(result.expected.length, 1);
  });
}

test('[ast-grep evidence] reordered exact object bodies stay distinct lexically while remaining assignable', async t => {
  const fixture = await materializeFixtureProject({ files: { 'case.ts': [
    'type A = { id: string; n: number };',
    'type Exact = { id: string; n: number };',
    'type Reordered = { n: number; id: string };',
    'declare const a: A; declare const exact: Exact; declare const reordered: Reordered;',
    'const exactForward: Exact = a; const exactReverse: A = exact;',
    'const reorderedForward: Reordered = a; const reorderedReverse: A = reordered;',
  ].join('\n') } });
  t.after(fixture.cleanup);
  const result = await compileFixtureProject({ project: fixture.project, fixtureRoot: fixture.fixtureRoot });
  assert.equal(result.ok, true, JSON.stringify(result.diagnostics));
});

test('[ast-grep evidence] compiler resolves native Request.json separately from a same-named mock', async t => {
  const fixture = await materializeFixtureProject({ files: { 'case.ts': [
    'interface Mock { json(): Promise<unknown> }',
    'async function native(request: Request) { return request.json() }',
    'async function mocked(request: Mock) { return request.json() }',
  ].join('\n') }, compilerOptions: { noEmit: true, strict: true, lib: ['ES2022', 'DOM'], types: [] } });
  t.after(fixture.cleanup);
  const result = await compileFixtureProject({ project: fixture.project, fixtureRoot: fixture.fixtureRoot, inspect: ({ program, checker, ts }) => {
    const source = program.getSourceFile(path.join(fixture.fixtureRoot, 'case.ts'));
    const calls = [];
    const visit = node => { if (ts.isCallExpression(node) && ts.isPropertyAccessExpression(node.expression) && node.expression.name.text === 'json') {
      const receiverType = checker.getTypeAtLocation(node.expression.expression);
      const symbol = checker.getSymbolAtLocation(node.expression.name);
      calls.push({ receiver: checker.typeToString(receiverType), declaration: symbol?.declarations?.[0]?.getSourceFile().fileName });
    } ts.forEachChild(node, visit); };
    visit(source);
    return calls;
  } });
  assert.equal(result.ok, true, JSON.stringify(result.diagnostics));
  assert.deepEqual(result.inspection.map(call => ({
    receiver: call.receiver, declaration: path.basename(call.declaration),
  })), [
    { receiver: 'Request', declaration: 'lib.dom.d.ts' },
    { receiver: 'Mock', declaration: 'case.ts' },
  ]);
});

test('[ast-grep evidence] satisfies contextual inference, missing members, and shorter handlers', async t => {
  const fixture = await materializeFixtureProject({ files: { 'case.ts': [
    'interface Env { TOKEN: string }',
    'type Handler = { fetch(request: Request, env: Env): Response; scheduled(): void }',
    'const complete = { fetch(request, env) { return new Response(env.TOKEN) }, scheduled() {} } satisfies Handler;',
    'const asserted = { fetch(request: Request, env: Env) { return new Response(env.TOKEN) } } as Handler;',
    'const missing = { fetch(request: Request, env: Env) { return new Response(env.TOKEN) } } /* @expect-error TS1360:start */satisfies/* @expect-error TS1360:end */ Handler;',
    'const shorter = { fetch(request: Request) { return new Response() }, scheduled() {} } satisfies Handler;',
  ].join('\n') } });
  t.after(fixture.cleanup);
  const result = await compileFixtureProject({ project: fixture.project, fixtureRoot: fixture.fixtureRoot, inspect: ({ program, checker, ts }) => {
    const source = program.getSourceFile(path.join(fixture.fixtureRoot, 'case.ts'));
    const declaration = source.statements[2].declarationList.declarations[0];
    const object = ts.isSatisfiesExpression(declaration.initializer) ? declaration.initializer.expression : declaration.initializer;
    const method = object.properties.find(p => ts.isMethodDeclaration(p));
    return method.parameters.map(parameter => checker.typeToString(checker.getTypeAtLocation(parameter)));
  } });
  assert.equal(result.ok, true, JSON.stringify(result.diagnostics));
  assert.deepEqual(result.inspection, ['Request', 'Env']);
});

test('[ast-grep evidence] spread order, writes, and finite-key narrowing follow the checker', async t => {
  const fixture = await materializeFixtureProject({ files: { 'case.ts': [
    "type Tag = 'flush' | 'drain'; const incoming: { kind: Tag } = { kind: 'drain' }; const preferred = { kind: 'flush' as const };",
    'const openLast = { ...preferred, ...incoming }; const fixedLast = { ...incoming, ...preferred };',
    'const wide: Tag = openLast.kind; const fixedConsumer: \'flush\' = fixedLast.kind;',
    "const /* @expect-error TS2322:start */rejectedLiteral/* @expect-error TS2322:end */: 'flush' = openLast.kind;",
    'const mutable = { kind: \'flush\' }; mutable.kind = \'drain\';',
    "const fixed = { kind: 'flush' } as const; fixed./* @expect-error TS2540:start */kind/* @expect-error TS2540:end */ = 'drain';",
    'function guarded(obj: { id: number }, key: string) { if (key === "id") return obj[key] }',
    'function unguarded(obj: { id: number }, key: string) { return /* @expect-error TS7053:start */obj[key]/* @expect-error TS7053:end */ }',
    'function indexed(obj: Record<string, number>, key: string) { return obj[key] }',
    'function shadowed(obj: { id: number }, key: string) { if (key === "id") { const key = "id"; return obj[key] } }',
    'const fromFinite: number | undefined = guarded({ id: 1 }, "id");',
    'const fromIndexed: number = indexed({ id: 1 }, "id");',
  ].join('\n') } });
  t.after(fixture.cleanup);
  const result = await compileFixtureProject({ project: fixture.project, fixtureRoot: fixture.fixtureRoot, inspect: ({ program, checker, ts }) => {
    const source = program.getSourceFile(path.join(fixture.fixtureRoot, 'case.ts'));
    const names = new Set(['openLast', 'fixedLast']); const values = {};
    let guardedKeyType; let guardedAccessType;
    const guarded = source.statements.find(statement => ts.isFunctionDeclaration(statement) && statement.name?.text === 'guarded');
    const collectGuarded = node => { if (ts.isElementAccessExpression(node) && ts.isIdentifier(node.expression) && node.expression.text === 'obj') { guardedKeyType = checker.typeToString(checker.getTypeAtLocation(node.argumentExpression)); guardedAccessType = checker.typeToString(checker.getTypeAtLocation(node)); } ts.forEachChild(node, collectGuarded); }; collectGuarded(guarded);
    const visit = node => { if (ts.isVariableDeclaration(node) && ts.isIdentifier(node.name) && names.has(node.name.text)) values[node.name.text] = checker.typeToString(checker.getTypeAtLocation(node.name)); ts.forEachChild(node, visit); };
    visit(source);
    const shadow = source.statements.find(statement => ts.isFunctionDeclaration(statement) && statement.name?.text === 'shadowed');
    const branch = shadow.body.statements[0];
    const guardKey = branch.expression.left;
    const [localStatement, guardedReturn] = branch.thenStatement.statements;
    const innerDeclaration = localStatement.declarationList.declarations[0];
    const indexKey = guardedReturn.expression.argumentExpression;
    const parameter = shadow.parameters.find(candidate => candidate.name.getText() === 'key');
    return {
      values,
      guardedKeyType,
      guardedAccessType,
      guardUsesParameter: checker.getSymbolAtLocation(guardKey)?.declarations?.includes(parameter),
      accessUsesInnerBinding: checker.getSymbolAtLocation(indexKey)?.declarations?.includes(innerDeclaration),
    };
  } });
  assert.equal(result.ok, true, JSON.stringify(result.diagnostics));
  assert.match(result.inspection.values.openLast, /kind: Tag/);
  assert.match(result.inspection.values.fixedLast, /kind: "flush"/);
  assert.equal(result.inspection.guardUsesParameter, true);
  assert.equal(result.inspection.accessUsesInnerBinding, true);
  assert.equal(result.inspection.guardedKeyType, '"id"');
  assert.equal(result.inspection.guardedAccessType, 'number');
});
