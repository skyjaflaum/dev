import test from 'node:test';
import assert from 'node:assert/strict';
import { materializeFixtureProject } from './fixture-project.mjs';
import { compileFixtureProject } from '../../../../scripts/type-refinement/compiler.mjs';

test('[TS-147.02] fixture resolves native Request.json and local Mock.json separately', async t => {
  const fixture = await materializeFixtureProject({ files: {
    'entry.ts': `interface Mock { json(): Promise<unknown> }
function decode(value: unknown) {
  if (value === null || typeof value !== 'object' || !('id' in value) || typeof value.id !== 'string') {
    throw new TypeError('invalid payload');
  }
  return { id: value.id };
}
async function native(request: Request) { const body: any = await request.json(); return decode(body); }
async function local(request: Mock) { const body: any = await request.json(); return decode(body); }
`,
  }, compilerOptions: { noEmit: true, strict: true, lib: ['ES2022', 'DOM'], types: [] } });
  t.after(fixture.cleanup);
  const result = await compileFixtureProject({
    project: fixture.project, fixtureRoot: fixture.fixtureRoot,
    inspect: ({ program, checker, ts }) => {
      const source = program.getSourceFile(`${fixture.fixtureRoot}/entry.ts`);
      const functions = source.statements.filter(ts.isFunctionDeclaration).slice(1);
      const calls = functions.map(fn => {
        const parameter = fn.parameters[0];
        const call = fn.body.statements[0].declarationList.declarations[0].initializer.expression;
        const receiver = checker.getSymbolAtLocation(call.expression.expression);
        assert.equal(receiver.valueDeclaration, parameter);
        const method = checker.getResolvedSignature(call).declaration;
        return [checker.getTypeAtLocation(parameter).symbol.getName(), method.getSourceFile().fileName.split('/').at(-1)];
      });
      return { calls, output: ts.transpileModule(source.text, { compilerOptions: { target: ts.ScriptTarget.ES2022 } }).outputText };
    },
  });
  assert.equal(result.ok, true, JSON.stringify(result.diagnostics));
  assert.deepEqual(result.inspection.calls, [['Request', 'lib.dom.d.ts'], ['Mock', 'entry.ts']]);
  const adapters = Function(`${result.inspection.output}\nreturn { native, local };`)();
  const request = value => new Request('https://example.invalid/', { method: 'POST', body: JSON.stringify(value) });
  const mock = value => ({ json: async () => value });
  assert.deepEqual(await adapters.native(request({ id: 'native' })), { id: 'native' });
  await assert.rejects(adapters.native(request({ id: 1 })), /invalid payload/);
  assert.deepEqual(await adapters.local(mock({ id: 'mock' })), { id: 'mock' });
  await assert.rejects(adapters.local(mock({ id: 1 })), /invalid payload/);
});

test('[TS-158.03] checker traces the real parameter and preserves its intentional mutation', async t => {
  const mutable = [
    'type Job = { attempts: number };',
    'function next(job: Job) { job.attempts++; }',
    'const pending: Job = { attempts: 0 }; next(pending);',
    'if (pending.attempts !== 1) throw new Error("expected increment");',
    'function compares(job: Job) { { const job = { attempts: 0 }; job.attempts++; } }',
  ].join('\n');
  const fixture = await materializeFixtureProject({ files: { 'entry.ts': mutable } });
  t.after(fixture.cleanup);
  const result = await compileFixtureProject({
    project: fixture.project, fixtureRoot: fixture.fixtureRoot,
    inspect: ({ program, checker, ts }) => {
      const source = program.getSourceFile(`${fixture.fixtureRoot}/entry.ts`);
      const writes = [];
      function visit(node) {
        if (ts.isPostfixUnaryExpression(node) && ts.isPropertyAccessExpression(node.operand)) {
          const receiver = checker.getSymbolAtLocation(node.operand.expression);
          writes.push(receiver.valueDeclaration.kind);
        }
        ts.forEachChild(node, visit);
      }
      visit(source);
      return { writes, kinds: [ts.SyntaxKind.Parameter, ts.SyntaxKind.VariableDeclaration],
        output: ts.transpileModule(source.text, { compilerOptions: { target: ts.ScriptTarget.ES2022 } }).outputText };
    },
  });
  assert.equal(result.ok, true, JSON.stringify(result.diagnostics));
  assert.deepEqual(result.inspection.writes, result.inspection.kinds);
  assert.equal(Function(`${result.inspection.output}\ncompares(pending); return pending.attempts;`)(), 1);

  const readonly = await materializeFixtureProject({ files: {
    'entry.ts': 'type Job = { attempts: number };\nfunction rejects(job: Readonly<Job>) { job./* @expect-error TS2540:start */attempts/* @expect-error TS2540:end */++; }',
  } });
  t.after(readonly.cleanup);
  const rejected = await compileFixtureProject({ project: readonly.project, fixtureRoot: readonly.fixtureRoot });
  assert.equal(rejected.ok, true, JSON.stringify(rejected.diagnostics));
  assert.deepEqual(rejected.diagnostics.map(item => item.code), [2540]);
});

test('[TS-153.01] checker distinguishes global, shadowed globalThis, alias, and setter path', async t => {
  const fixture = await materializeFixtureProject({ files: {
    'entry.ts': `declare const hook: unknown;
(globalThis as any).debugHook = hook;
function local(globalThis: object) { (globalThis as any).debugHook = hook; }
const alias = window;
function setDebug(target: Window) { (target as any).debugHook = hook; }
setDebug(alias);
`,
  }, compilerOptions: { noEmit: true, strict: true, lib: ['ES2022', 'DOM'], types: [] } });
  t.after(fixture.cleanup);
  const result = await compileFixtureProject({ project: fixture.project, fixtureRoot: fixture.fixtureRoot, inspect: ({ program, checker, ts }) => {
    const source = program.getSourceFiles().find(item => item.fileName.endsWith('/entry.ts'));
    const writes = [];
    const visit = node => {
      if (ts.isBinaryExpression(node) && node.operatorToken.kind === ts.SyntaxKind.EqualsToken && ts.isPropertyAccessExpression(node.left)) {
        let receiver = node.left.expression;
        while (ts.isAsExpression(receiver) || ts.isParenthesizedExpression(receiver)) receiver = receiver.expression;
        const symbol = checker.getSymbolAtLocation(receiver);
        const declaration = symbol?.valueDeclaration;
        const global = checker.resolveName('globalThis', undefined, ts.SymbolFlags.Value, false);
        assert.ok(symbol);
        if (symbol === global) assert.deepEqual(symbol.declarations, []);
        else assert.ok(ts.isParameter(declaration));
        writes.push([symbol.getName(), symbol === global ? 'compiler global' : declaration.name.getText()]);
      }
      ts.forEachChild(node, visit);
    };
    visit(source);
    const alias = source.statements[3].declarationList.declarations[0];
    const windowSymbol = checker.getSymbolAtLocation(alias.initializer);
    const call = source.statements[5].expression;
    const setter = checker.getResolvedSignature(call).declaration;
    assert.equal(checker.getSymbolAtLocation(call.arguments[0]).valueDeclaration, alias);
    assert.equal(checker.getSymbolAtLocation(call.expression).valueDeclaration, setter);
    return { writes, alias: windowSymbol.getName(), aliasFile: windowSymbol.valueDeclaration.getSourceFile().fileName.split('/').at(-1), setterCall: setter.name.getText() };
  } });
  assert.equal(result.ok, true, JSON.stringify(result.diagnostics));
  assert.deepEqual(result.inspection.writes, [['globalThis', 'compiler global'], ['globalThis', 'globalThis'], ['target', 'target']]);
  assert.equal(result.inspection.aliasFile, 'lib.dom.d.ts');
  assert.equal(result.inspection.alias, 'window');
  assert.equal(result.inspection.setterCall, 'setDebug');
});

test('[TS-220.03] identical fallback and exhaustive caller fail at different compiler boundaries', async t => {
  const variants = [
    { annotation: 'number', returnMarker: '', callerMarker: 'TS2345', code: 2345 },
    { annotation: '200 | 503', returnMarker: 'TS2322', callerMarker: '', code: 2322 },
  ];
  const mark = (text, code) => code ? `/* @expect-error ${code}:start */${text}/* @expect-error ${code}:end */` : text;
  for (const { annotation, returnMarker, callerMarker, code } of variants) {
    const fixture = await materializeFixtureProject({ files: {
      'entry.ts': `type Status = 200 | 503;
function unreachable(value: never): never { throw new Error(String(value)); }
export function status(ok: boolean): ${annotation} { if (ok) return 200; ${mark('return', returnMarker)} 504; }
function consume(value: Status) { switch (value) { case 200: return 'ok'; case 503: return 'unavailable'; default: return unreachable(value); } }
consume(${mark('status(true)', callerMarker)});
`,
    } });
    t.after(fixture.cleanup);
    const result = await compileFixtureProject({ project: fixture.project, fixtureRoot: fixture.fixtureRoot });
    assert.equal(result.ok, true, JSON.stringify(result.diagnostics));
    assert.deepEqual(result.diagnostics.map(item => item.code), [code]);
  }
});
