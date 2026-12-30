import assert from 'node:assert/strict';
import { test } from 'node:test';
import ts from 'typescript';

test('[comment-parameter-correspondence] compare parsed tags with the declared formal', () => {
  for (const name of ['count', 'limit']) {
    const text = '/** @param {number} ' + name + ' Maximum entries. */ function list(limit: number) {}';
    const source = ts.createSourceFile('list.ts', text, ts.ScriptTarget.Latest, true);
    const signature = source.statements[0];
    const tag = ts.getJSDocTags(signature).find(ts.isJSDocParameterTag);
    assert.equal(tag.name.getText(source), name);
    assert.equal(tag.comment, 'Maximum entries.');
    assert.equal(signature.parameters[0].name.getText(source), 'limit');
    assert.equal(tag.name.getText(source) === signature.parameters[0].name.getText(source), name === 'limit');
  }
});

test('[comment-non-mutation] a helper can mutate through a parameter alias', () => {
  function clear(rows) {
    rows.length = 0;
  }
  function summarizeWithAlias(records) {
    const alias = records;
    clear(alias);
    return records.length;
  }
  function summarizeReadonly(records) {
    return records.length;
  }
  const changed = [{ id: 1 }];
  const unchanged = [{ id: 1 }];
  assert.equal(summarizeWithAlias(changed), 0);
  assert.deepEqual(changed, []);
  assert.equal(summarizeReadonly(unchanged), 1);
  assert.deepEqual(unchanged, [{ id: 1 }]);
});

test('[sentinel-contract] zero and empty values differ from a missing value', () => {
  function parseCount(value) {
    if (value === 'missing') return undefined;
    return Number(value);
  }
  const options = new Map([['configured', '']]);
  assert.equal(parseCount('0'), 0);
  assert.equal(parseCount('missing'), undefined);
  assert.equal(options.get('configured'), '');
  assert.equal(options.get('absent'), undefined);
});

test('[assertion-rationale] initialization does not establish membership for a caller key', () => {
  const registry = new Map([['startup', { value: 'ready' }]]);
  const assumeTarget = id => registry.get(id).value;
  function requireTarget(id) {
    const target = registry.get(id);
    if (target === undefined) throw new RangeError('Unregistered key');
    return target.value;
  }
  assert.equal(assumeTarget('startup'), 'ready');
  assert.equal(requireTarget('startup'), 'ready');
  assert.throws(() => assumeTarget('unknown'), TypeError);
  assert.throws(() => requireTarget('unknown'), /Unregistered key/);
});

test('[result-error-policy] a domain miss returns an error while an invariant reaches the caller', () => {
  const registry = new Map([['valid', { name: 'User' }], ['invalid', {}]]);
  function load(id) {
    if (!registry.has(id)) return { ok: false, error: 'missing' };
    const user = registry.get(id);
    if (typeof user.name !== 'string') throw new Error('Corrupt registry entry');
    return { ok: true, value: user };
  }
  function call(id) {
    try {
      return { result: load(id) };
    } catch (error) {
      return { boundaryError: error.message };
    }
  }
  assert.deepEqual(call('valid'), { result: { ok: true, value: { name: 'User' } } });
  assert.deepEqual(call('absent'), { result: { ok: false, error: 'missing' } });
  assert.deepEqual(call('invalid'), { boundaryError: 'Corrupt registry entry' });
});
