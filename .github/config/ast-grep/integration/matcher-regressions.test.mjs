import assert from 'node:assert/strict';
import { test } from 'node:test';
import { enable, id, pkg, project } from './project.mjs';

for (const ext of ['ts', 'tsx']) {
  test(ext + ' compares types across comments and stops local scope at class initialization', t => {
    const { write, scan } = project(t);
    const file = pkg + '/src/scopes.' + ext;
    const source = [
      'function f(a: string, b: /* note */ string) {}',
      'function g(left: /* A */ T, right: /* B */ T) {}',
      'function skip(x: /* note */ T, y: /* note */ U) {}',
      'function uneven(x: T, y: /* note */ T = init, z: T) {}',
      'function factory() { class Nested {',
      '  static { let ignored: number = 1; function inner() { let local: number = 2 } }',
      '  method() { let ready: boolean = true }',
      '} }',
      ext === 'tsx' ? 'const view = <T,>(p: T, q: /* second */ T) => <p />' : '',
    ].join('\n');
    write(file, source);
    const expected = [
      ['107-01', 'a: string'], ['107-01', 'left: /* A */ T'],
      ['015-01', 'local: number = 2'], ['015-01', 'ready: boolean = true'],
    ];
    if (ext === 'tsx') expected.push(['107-01', 'p: T']);
    assert.deepEqual(scan().map(h => [h.file, h.ruleId, h.text, h.severity, h.range.byteOffset]).sort(),
      expected.map(([number, text]) => {
        const start = source.indexOf(text);
        return [file, id(number, ext), text, number === '107-01' ? 'warning' : 'info',
          { start, end: start + text.length }];
      }).sort());
  });

  test(ext + ' reports ordinary for-of loops while leaving asynchronous loop headers quiet', t => {
    const { write, scan } = project(t);
    const file = pkg + '/src/iteration.' + ext;
    const loops = [
      'for (const { value } of values) { await publish(value); }',
      'for (const await of values) { publish(await); }',
    ];
    const source = [
      'async function emit(values: Entry[]) {',
      '  for /* header */ await (const { value } of values) publish(value);',
      '  for await (const value of values) publish(value);',
      '  ' + loops[0],
      '  if (values.length) { for (const value of values) await publish(value); }',
      '}',
      'function emitSync(values: string[]) { ' + loops[1] + ' }',
    ].join('\n');
    write(file, source);
    write(pkg + '/tests/iteration.' + ext, source);
    assert.deepEqual(scan(), []);

    const rule = id('066-03', ext);
    const hints = ['--filter', '^' + rule + '$', '--hint=' + rule];
    const matches = scan(...hints).map(hit => [hit.file, hit.ruleId, hit.text, hit.severity, hit.range.byteOffset]);
    assert.deepEqual(matches, loops.map(text => {
      const start = Buffer.byteLength(source.slice(0, source.indexOf(text)));
      return [file, rule, text, 'hint', { start, end: start + Buffer.byteLength(text) }];
    }));
  });

  test(ext + ' inventories static methods named constructor only in search mode', t => {
    const { write, scan } = project(t);
    const file = pkg + '/src/factory.' + ext;
    const source = [
      'class A { public constructor() {} public static constructor() {} }',
      'class B { private static "constructor"() {} }',
      "class C { protected static 'constructor'() {} }",
    ].join('\n');
    write(file, source);
    assert.deepEqual(scan(), []);
    const rule = id('335-04', ext);
    assert.deepEqual(scan(...enable([rule])).map(h => [h.file, h.ruleId, h.text, h.severity, h.range.byteOffset]).sort(),
      ['public', 'private', 'protected'].map(text => {
        const start = source.indexOf(text + ' static');
        return [file, rule, text, 'info', { start, end: start + text.length }];
      }).sort());
  });
}
