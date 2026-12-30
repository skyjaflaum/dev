import test from 'node:test';
import assert from 'node:assert/strict';

test('[TS-225.01] for-in includes inherited keys and reads values during the body', () => {
  function make() {
    const trace = [];
    const value = Object.create({ inherited: 3 });
    Object.defineProperty(value, 'first', { enumerable: true, get() { trace.push('get:first'); return 1; } });
    value.later = 2;
    return { value, trace };
  }
  const a = make();
  const observed = [];
  for (const key in a.value) {
    const item = a.value[key]; observed.push([key, item]);
    if (key === 'first') a.value.later = 4;
  }
  assert.deepEqual(observed, [['first', 1], ['later', 4], ['inherited', 3]]);
  assert.deepEqual(a.trace, ['get:first']);

  const b = make();
  const entries = [];
  for (const [key, item] of Object.entries(b.value)) {
    entries.push([key, item]);
    if (key === 'first') b.value.later = 4;
  }
  assert.deepEqual(entries, [['first', 1], ['later', 2]]);
  assert.deepEqual(b.trace, ['get:first']);
});

test('[TS-225.02] entries eagerly reads values before early loop exit', () => {
  function make() {
    const trace = [];
    const target = { first: 1, later: 2 };
    const config = new Proxy(target, {
      ownKeys(object) { trace.push('ownKeys'); return Reflect.ownKeys(object); },
      get(object, key, receiver) { trace.push(`get:${String(key)}`); return Reflect.get(object, key, receiver); },
    });
    return { target, config, trace };
  }
  const a = make();
  for (const key of Object.keys(a.config)) {
    const value = a.config[key]; a.trace.push(`body:${key}:${value}`);
    a.target.later = 4; break;
  }
  assert.deepEqual(a.trace, ['ownKeys', 'get:first', 'body:first:1']);

  const b = make();
  for (const [key, value] of Object.entries(b.config)) {
    b.trace.push(`body:${key}:${value}`);
    b.target.later = 4; break;
  }
  assert.deepEqual(b.trace, ['ownKeys', 'get:first', 'get:later', 'body:first:1']);
  assert.equal(b.target.later, 4);
});
