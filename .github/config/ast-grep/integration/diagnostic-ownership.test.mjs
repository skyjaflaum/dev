import assert from 'node:assert/strict';
import { test } from 'node:test';
import { id, project, worker } from './project.mjs';

const cases = [
  ['function f(...args: [any]) {}', [['158-01', 'any']]],
  ['function f(...args: [any, any]) {}', [['158-01', 'any'], ['158-01', 'any']]],
  ['function f(...args: [any, string]) {}', [['158-01', 'any'], ['236-02', 'string']]],
  ['function f(...args: [value: any]) {}', [['158-01', 'any']]],
  ['function f(...args: [unknown]) {}', [['236-02', 'unknown']]],
  ['function f(...args: [Promise<any>]) {}', [['236-02', 'Promise<any>'], ['158-01', 'any']]],
  ['type T = | unknown', []],
  ['type T = | any', [['158-01', 'any']]],
  ['type T = | /* note */ any', [['158-01', 'any']]],
  ['type T = | any | string', [['402-01', 'any']]],
  ['type T = | string | unknown', [['402-01', 'unknown']]],
  ['type T =\n | /* α */ any\n | string\n | unknown', [['402-01', 'any'], ['402-01', 'unknown']]],
  ['type T = Promise<any> | string', [['158-01', 'any']]],
  ['function f(): | any { return 1 }', [['133-01', 'any']]],
  ['function f(): | any | string { return 1 }', [['402-01', 'any']]],
  ['type F = () => (| /* note */ any)', [['133-01', 'any']]],
];

for (const ext of ['ts', 'tsx']) {
  test(ext + ' assigns a single owner to each bare any and preserves distinct outer ranges', t => {
    const { write, scan } = project(t);
    const expected = [];
    for (const [i, [source, findings]] of cases.entries()) {
      const file = worker + '/src/ownership-' + i + '.' + ext;
      write(file, source);
      let cursor = 0;
      for (const [number, text] of findings) {
        const index = source.indexOf(text, cursor);
        assert.ok(index >= 0);
        cursor = index + 1; // The next token may be inside a reported tuple element.
        const start = Buffer.byteLength(source.slice(0, index));
        const severity = ['236-02', '402-01'].includes(number) ? 'hint' : 'warning';
        expected.push([file, id(number, ext), text, severity, start, start + Buffer.byteLength(text)]);
      }
    }
    const hits = scan();
    assert.ok(hits.every(hit => !('replacement' in hit)));
    assert.deepEqual(hits.map(({ file, ruleId, text, severity, range }) =>
      [file, ruleId, text, severity, range.byteOffset.start, range.byteOffset.end]).sort(), expected.sort());
  });
}
