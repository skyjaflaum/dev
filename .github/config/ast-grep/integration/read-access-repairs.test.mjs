import assert from 'node:assert/strict';
import { test } from 'node:test';
import { enable, id, project, worker } from './project.mjs';

function byteStarts(source, fragments) {
  return fragments.map(fragment => {
    const offset = source.indexOf(fragment);
    assert.ok(offset >= 0, fragment);
    return Buffer.byteLength(source.slice(0, offset));
  });
}

for (const ext of ['ts', 'tsx']) {
  test(ext + ' shared read roles preserve evaluated keys, defaults, and receivers', t => {
    const { write, scan } = project(t);
    const file = worker + '/src/read-roles.' + ext;
    const source = [
      'declare const source: Record<string, number>;',
      'declare const array: number[];',
      'declare let output: number;',
      'function lookup(object: Record<string, number>, key: string) {',
      '  ({[object[key] /* computed */]: output = object[key] /* default */, write: object[key]} = source);',
      '  const value = { value: object[key] /* literal value */ };',
      '  array[object[key] /* outer index */] = 1;',
      '  for (object[key] of array) {}',
      '}',
      'function invoke(object: Record<string, () => void>, key: string) {',
      '  ((object[key] as () => void) satisfies () => void)!();',
      '  (object[key] /* ordinary value */);',
      '}',
      'function whole(value: unknown) {',
      '  [(value as any).name] = array;',
      '  ((value as any).name!)();',
      '  ((value as any).name /* outer receiver */).other = 1;',
      '}',
      'function destinations(record: Record<string, number>) {',
      '  for (const key in record) { [record[key]] = array; }',
      '}',
      'function reads(record: Record<string, number>) {',
      '  for (const key in record) { [record[key]] = array; const value = { selected: record[key] }; }',
      '}',
    ].join('\n');
    write(file, source);
    const keys = ['091-02', '133-03', '225-01'].map(suffix => id(suffix, ext));
    const hits = scan(...enable(keys), file);
    const want = [
      ['object[key] /* computed */', 'object[key] /* default */', 'object[key] /* literal value */',
        'object[key] /* outer index */', 'object[key] /* ordinary value */'],
      ['(value as any).name /* outer receiver */'],
      ['for (const key in record) { [record[key]] = array; const value'],
    ];
    assert.equal(hits.length, want.flat().length);
    for (const [index, key] of keys.entries()) {
      assert.deepEqual(hits.filter(match => match.ruleId === key).map(match => match.range.byteOffset.start), byteStarts(source, want[index]));
    }
  });
}
