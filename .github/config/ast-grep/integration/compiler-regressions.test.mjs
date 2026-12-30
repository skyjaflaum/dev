import assert from 'node:assert/strict';
import { test } from 'node:test';
import ts from 'typescript';

function compile(file, text, options = {}) {
  const settings = { target: ts.ScriptTarget.ESNext, jsx: ts.JsxEmit.Preserve, strict: true, noLib: true, ...options };
  const source = ts.createSourceFile(file, text, settings.target, true);
  const host = ts.createCompilerHost(settings);
  const files = [];
  host.getSourceFile = path => path === file ? source : undefined;
  host.writeFile = (_path, content) => files.push(content);
  const program = ts.createProgram([file], settings, host);
  return {
    codes: ts.getPreEmitDiagnostics(program).filter(diagnostic => diagnostic.file === source).map(diagnostic => diagnostic.code),
    emit: () => {
      program.emit();
      return files.join('\n');
    },
  };
}

for (const ext of ['ts', 'tsx']) {
  test(ext + ' compiler recognizes suppression whitespace and leading references', () => {
    const file = 'directives.' + ext;
    const body = "\nconst count: number = 'invalid';";
    assert.deepEqual(compile(file, '//\uFEFF@ts-ignore' + body).codes, []);
    assert.deepEqual(compile(file, '//\u0085@ts-ignore' + body).codes, [2322]);
    const directives = ts.preProcessFile('/// <Reference LiB="es2020" />\n/// <reference path="" />\n');
    assert.deepEqual(directives.libReferenceDirectives.map(directive => directive.fileName), ['es2020']);
    assert.deepEqual(directives.referencedFiles.map(directive => directive.fileName), ['']);
  });

  test(ext + ' compiler rejects a new switch member with a later never declarator', () => {
    const branch = "function run(job: Job) { switch ((job.kind)) { case 'start': case 'stop': return; default: let audit = 1, missed: never = job; } }";
    const job = "type Job = { kind: 'start' } | { kind: 'stop' }";
    assert.deepEqual(compile('exhaustive.' + ext, job + ';\n' + branch).codes, []);
    assert.deepEqual(compile('exhaustive.' + ext, job + " | { kind: 'pause' };\n" + branch).codes, [2322]);
  });

  test(ext + ' compiler distinguishes a finite registry alias from an open alias', () => {
    const registry = 'type Record<K extends string | number | symbol, V> = { [Key in K]: V };\n' +
      'const registry = { fall: 4 } satisfies Record<Season, number>;';
    const finite = "type Season = 'fall' | 'spring';\n";
    const open = 'type Season = string;\n';
    assert.deepEqual(compile('registry.' + ext, finite + registry).codes, [1360]);
    assert.deepEqual(compile('registry.' + ext, open + registry).codes, []);
  });

  test(ext + ' compiler retains a hidden signature type and erases this from JavaScript signatures', () => {
    const declarations = compile('emit.' + ext, [
      'interface Hidden { key: string }',
      'export function read(value: Hidden): Hidden;',
      'export function read(value: unknown): unknown { return value; }',
    ].join('\n'), { declaration: true, emitDeclarationOnly: true });
    assert.deepEqual(declarations.codes, []);
    assert.match(declarations.emit(), /interface Hidden/);
    assert.match(declarations.emit(), /declare function read\(value: Hidden\): Hidden/);

    const receiver = compile('receiver.' + ext, [
      'function size(this: string): number;',
      'function size(this: number): number;',
      'function size(this: string | number) { return 1; }',
    ].join('\n'));
    assert.deepEqual(receiver.codes, []);
    assert.match(receiver.emit(), /function size\(\)/);
  });

  test(ext + ' compiler recognizes an escaped quoted constructor parameter property', () => {
    const source = 'class Queue { "constr\\u0075ctor"(readonly id: string) {} }';
    const regular = compile('constructor.' + ext, source);
    assert.deepEqual(regular.codes, []);
    assert.deepEqual(compile('constructor.' + ext, source, { erasableSyntaxOnly: true }).codes, [1294]);
    assert.match(regular.emit(), /constructor\(id\)/);
  });
}


for (const ext of ['ts', 'tsx']) {
  test(ext + ' SourceFile preserves reference recognition separately from lexical shape and precedence', () => {
    const parse = text => ts.createSourceFile('reference.' + ext, text, ts.ScriptTarget.Latest, true,
      ext === 'tsx' ? ts.ScriptKind.TSX : ts.ScriptKind.TS);
    const clean = parse('/// <reference types="node" />\nexport {};');
    const malformed = parse('/// <reference types="node" trailing-garbage />\nexport {};');
    const mixed = parse('/// <reference no-default-lib="true" types="node" />\nexport {};');
    assert.deepEqual(clean.typeReferenceDirectives.map(item => item.fileName), ['node']);
    assert.equal(clean.hasNoDefaultLib, false);
    assert.deepEqual(malformed.typeReferenceDirectives.map(item => item.fileName), ['node']);
    assert.equal(malformed.parseDiagnostics.length, 0);
    assert.deepEqual(mixed.typeReferenceDirectives, []);
    assert.equal(mixed.hasNoDefaultLib, true);
  });
}
