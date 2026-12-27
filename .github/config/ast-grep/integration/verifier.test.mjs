import assert from 'node:assert/strict';
import { test } from 'node:test';
import { enable, id, project, worker } from './project.mjs';

function checkRange(match, source, expected, offset = source.indexOf(expected)) {
  assert.equal(match.text, expected);
  assert.deepEqual(match.range.byteOffset, {
    start: Buffer.byteLength(source.slice(0, offset)),
    end: Buffer.byteLength(source.slice(0, offset + expected.length)),
  });
  assert.deepEqual(match.labels.filter(label => label.style === 'primary'),
    [{ text: expected, range: match.range, style: 'primary' }]);
}

for (const ext of ['ts', 'tsx']) {
  test(`${ext} verifies complete typeof comparisons in both operand orders`, t => {
    const { write, run, npm } = project(t, true);
    const file = `${worker}/src/precedence.${ext}`;
    const comparisons = [
      ...['==', '===', '!=', '!=='].flatMap(operator => ["'null'", '"null"'].flatMap(tag => [
        `typeof source! ${operator} ${tag}`,
        `${tag} ${operator} typeof source!`,
      ])),
      `typeof source!.name === 'null'`,
      `'null' !== typeof source!.name`,
      `'null' !==\r\n  typeof source!.name`,
      `('null') !== ((typeof (source!)))`,
    ];
    const key = id('403-01', ext);
    const source = '\uFEFF' + [
      'const caption = "é📚"; const a = ok && ' + comparisons[0] + ';',
      ...comparisons.slice(1).map(comparison => `inspect(ok && ${comparison});`),
      `inspect('null' !== (typeof source)!);`,
      `inspect(((typeof source))! !== 'null');`,
      `inspect('null' !== typeof source! + suffix);`,
      `inspect('null' === read(typeof source!));`,
      `// ast-grep-ignore: ${key}`,
      `inspect('null' !== typeof suppressed!.name);`,
      'const earlier = ok &&',
      '// ast-grep-ignore: other, ' + key,
      "typeof suppressed!.name !== 'null';",
      ext === 'tsx' ? `<div>{'null' === typeof source!.name}</div>;` : `'null' === typeof source!.name;`,
    ].join('\r\n');
    write(file, source);
    write(`${worker}/tests/ignored.${ext}`, source);
    const standalone = new Map([
      ['forward', "typeof source!.name !== 'null'"],
      ['reverse', "'null' !== typeof source!.name"],
      ['chain', "'null' !== typeof source!"],
      ['call', "typeof load!() !== 'null'"],
      ['tagged', "typeof tag!`token` !== 'null'"],
    ].map(([name, comparison]) => [`${worker}/src/standalone-${name}.${ext}`, comparison]));
    for (const [path, comparison] of standalone) write(path, `const audit = ok && ${comparison};`);
    const allHits = run('lint').filter(match => match.ruleId === key);
    for (const [path, comparison] of standalone) {
      const matches = allHits.filter(match => match.file.replace(/^\.\//, '') === path);
      assert.equal(matches.length, 1, path);
      checkRange(matches[0], `const audit = ok && ${comparison};`, comparison);
    }
    const hits = allHits.filter(match => !standalone.has(match.file.replace(/^\.\//, '')));
    const expected = [...comparisons, "'null' === typeof source!.name"];
    assert.equal(hits.length, expected.length);
    let offset = 0;
    for (const [index, match] of hits.entries()) {
      const snippet = expected[index];
      offset = source.indexOf(snippet, offset);
      assert.ok(offset >= 0);
      assert.equal(match.file.replace(/^\.\//, ''), file);
      assert.equal(match.severity, 'warning');
      checkRange(match, source, snippet, offset);
      offset += snippet.length;
    }
    assert.equal(hits[0].range.start.column, [...source.slice(0, source.indexOf(expected[0]))].length);
    assert.equal(hits[0].range.start.line, 0);
    const human = npm('lint');
    assert.ok(human.includes(key));
    assert.ok(human.includes(file));
    assert.ok(human.includes(`'null' !== typeof source!.name`));
  });

  test(`${ext} checks leading comments on the owning export or statement`, t => {
    const { write, run, scan, enroll, npm } = project(t, true);
    const api = `${worker}/src/public-api.${ext}`;
    const registry = `${worker}/src/registry.${ext}`;
    const apiSource = [
      '\uFEFF/** @typeParam T The input. */ export function documented<T>(value: T) { return value; }',
      'prepare(); /** @typeParam T Trailing description. */',
      'export function trailing<T>(value: T) { return value; }',
      'prepare(); /* trailing\nmultiline */',
      'export function trailingBlock() {}',
      '/** Leading description. */',
      '// Intervening non-doc comment.',
      'export function interrupted() {}',
      '/** @typeParam T Leading description. */',
      '',
      'export abstract class Documented<T> {}',
      '/*',
      ' * @typeParam T This is an ordinary comment.',
      ' */',
      'export type Ordinary<T> = T;',
      '/** @typeParam - */',
      'export type Malformed<T> = T;',
      'prepare();\r/** @typeParam T Legacy line breaks. */\rexport type Legacy<T> = T;',
      'export default function namedDefault() {}',
    ].join('\r\n');
    const registrySource = [
      '// This rationale belongs to the export.',
      'export const initial = raw as Entry;',
      '/* This rationale belongs to the var. */',
      'export var second = raw as Entry;',
      'prepare(); // This rationale belongs to prepare.',
      'export const unrelated = raw as Entry;',
      'export const inside = /* Inside the declaration. */ raw as Entry;',
      'prepare();\r// Legacy line breaks.\rexport const legacy = raw as Entry;',
      'function inner() {',
      '  // This rationale belongs to the return.',
      '  return raw as Entry;',
      '}',
      'export const safe = { status: true } as const;',
    ].join('\r\n');
    write(api, apiSource);
    write(registry, registrySource);
    write(`${worker}/src/unenrolled.${ext}`, apiSource);
    const suffixes = ['170-01', '266-01', '288-03'];
    const keys = suffixes.map(suffix => id(suffix, ext));
    const raw = scan(...enable(keys), api, registry);
    assert.ok(raw.some(match => match.text.includes('function documented')));
    assert.ok(raw.some(match => match.text === 'const initial = raw as Entry;'));
    assert.deepEqual(run('partial:scoped'), []);
    enroll(suffixes.map((suffix, index) => ({
      rule: id(suffix), files: [index === 2 ? registry : api], severity: 'info',
    })));
    const matches = run('partial:scoped');
    const expected = [
      ['export function trailing<T>(value: T) { return value; }', 'export type Ordinary<T> = T;', 'export type Malformed<T> = T;'],
      ['export function trailing<T>(value: T) { return value; }', 'export function trailingBlock() {}', 'export function interrupted() {}', 'export type Ordinary<T> = T;'],
      ['const unrelated = raw as Entry;', 'const inside = /* Inside the declaration. */ raw as Entry;'],
    ];
    assert.equal(matches.length, expected.flat().length);
    for (const [index, rule] of keys.entries()) {
      const hits = matches.filter(match => match.ruleId === rule);
      assert.deepEqual(hits.map(match => match.text), expected[index]);
      for (const match of hits) {
        assert.equal(match.file.replace(/^\.\//, ''), index === 2 ? registry : api);
        assert.equal(match.severity, 'info');
        checkRange(match, index === 2 ? registrySource : apiSource, match.text);
      }
    }
    const human = npm('partial:scoped');
    assert.ok(human.includes('export function trailingBlock() {}'));
    assert.ok(!human.includes('export function documented'));
    assert.ok(!human.includes('const initial'));
  });

  test(`${ext} verifies escaped constructor names in the advisory and search`, t => {
    const { write, run, scan } = project(t, true);
    const file = `${worker}/src/constructors.${ext}`;
    const source = String.raw`class Escaped { private "constr\u0075ctor"(public id: string) {} }
class Ordinary { private "constructor"(private idx: number) {} }
class Named { protected "m\u0065thod"() {} }
class Static { protected static "constr\u0075ctor"() {} }
class Computed { protected ["constr\u0075ctor"]() {} }
declare class Ambient { private "constr\u0075ctor"(id: string); }
`;
    write(file, source);
    const lintKey = id('335-02', ext);
    const searchKey = id('335-04', ext);
    const raw = scan(...enable([searchKey]), file);
    assert.ok(raw.some(match => match.text === 'private' && match.lines.includes('class Escaped')));
    const lint = run('lint').filter(match => match.ruleId === lintKey);
    assert.deepEqual(lint.map(match => match.text), ['public id: string', 'private idx: number']);
    for (const match of lint) checkRange(match, source, match.text);
    const search = run('search').filter(match => match.ruleId === searchKey);
    assert.equal(search.length, 3);
    for (const [index, label] of ['Named', 'Static', 'Computed'].entries()) {
      const match = search[index];
      assert.equal(match.severity, 'info');
      checkRange(match, source, 'protected', source.indexOf('protected', source.indexOf(`class ${label}`)));
    }
  });
}
