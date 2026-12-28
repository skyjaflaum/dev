import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { compileFixtureProject } from '../../../../scripts/type-refinement/compiler.mjs';

test('[TS-034.01] ordinary data agrees; getter reads and ordered effects can diverge', () => {
  const ordinary = { job: { ok: true } };
  const plain = ordinary.job;
  assert.equal(plain != null && plain.ok && ordinary.job, plain);
  const plainCache = ordinary.job;
  assert.equal(plainCache != null && plainCache.ok && plainCache, plain);

  const trace = [];
  let reads = 0;
  const source = { get job() { reads++; trace.push(`get:${reads}`); return reads === 1 ? { ok: true } : null; } };
  const seen = source.job;
  trace.push('work');
  const original = seen != null && seen.ok && source.job;
  assert.equal(original, null);
  assert.deepEqual(trace, ['get:1', 'work', 'get:2']);

  trace.length = 0; reads = 0;
  const cached = source.job;
  trace.push('work');
  const rewritten = cached != null && cached.ok && cached;
  assert.equal(rewritten, cached);
  assert.deepEqual(trace, ['get:1', 'work']);
});

test('[TS-034.02] removing a call changes the mutating callee path', () => {
  const pure = (_state, trace) => { trace.push('touch:pure'); };
  const nulling = (state, trace) => {
    trace.push('touch:nulling');
    state.job = null;
  };

  function original(state, touch, trace) {
    if (state.job) {
      trace.push('before');
      touch(state, trace);
      trace.push('between', 'use');
      return state.job.ok;
    }
  }

  function withoutTouch(state, _touch, trace) {
    if (state.job) {
      trace.push('before', 'between', 'use');
      return state.job.ok;
    }
  }

  function run(body, touch) {
    const state = { job: { ok: true } };
    const trace = [];
    try {
      return { result: body(state, touch, trace), trace };
    } catch (error) {
      return { error: error.name, trace };
    }
  }

  assert.deepEqual(run(original, pure), { result: true, trace: ['before', 'touch:pure', 'between', 'use'] });
  assert.deepEqual(run(original, nulling), { error: 'TypeError', trace: ['before', 'touch:nulling', 'between', 'use'] });
  for (const touch of [pure, nulling]) {
    assert.deepEqual(run(withoutTouch, touch), { result: true, trace: ['before', 'between', 'use'] });
  }
});

test('[TS-048.01] dense callback order agrees; sparse holes, iterators, Set, and alias mutation differ', () => {
  const dense = [{ id: 1 }, { id: 2 }];
  const loopTrace = [], mapTrace = [];
  const loopOut = [];
  for (const row of dense) { loopTrace.push(`visit:${row.id}`); loopOut.push(row.id); }
  const mapped = dense.map(row => { mapTrace.push(`visit:${row.id}`); return row.id; });
  assert.deepEqual(loopTrace, mapTrace);
  assert.deepEqual(loopOut, mapped);

  const sparse = [1, , 3];
  const sparseLoopTrace = [], sparseMapTrace = [];
  const sparseLoop = [];
  for (const value of sparse) { sparseLoopTrace.push(value); sparseLoop.push(value); }
  const sparseMap = sparse.map(value => { sparseMapTrace.push(value); return value; });
  assert.deepEqual(sparseLoopTrace, [1, undefined, 3]);
  assert.deepEqual(sparseMapTrace, [1, 3]);
  assert.equal(1 in sparseMap, false);

  const custom = [1, 2];
  custom[Symbol.iterator] = function* () { yield 9; };
  const iterated = [...custom];
  assert.deepEqual(iterated, [9]);
  assert.deepEqual(custom.map(x => x), [1, 2]);
  const set = new Set([1, 2]);
  const setAccumulated = [];
  for (const value of set) setAccumulated.push(value);
  assert.deepEqual(setAccumulated, [1, 2]);
  assert.throws(() => set.map(value => value), TypeError);

  const accumulator = [];
  const alias = accumulator;
  for (const value of [1, 2]) accumulator.push(value);
  assert.deepEqual(alias, [1, 2]);
  const replacement = [1, 2].map(value => value);
  replacement.push(3);
  assert.deepEqual(alias, [1, 2]);
  assert.notEqual(alias, replacement);
});

test('[TS-066.03] repeat traversal is array-specific and array-only callers fail after Iterable widening', async t => {
  const collect = iterable => [...iterable];
  const values = [1, 2];
  assert.deepEqual(collect(values), [1, 2]);
  assert.deepEqual(collect(values), [1, 2]);
  function* once() { yield 1; yield 2; }
  const generator = once();
  assert.deepEqual(collect(generator), [1, 2]);
  assert.deepEqual(collect(generator), []);

  const root = await fs.mkdtemp(path.join(os.tmpdir(), 'refinement-iterable-caller-'));
  t.after(() => fs.rm(root, { recursive: true, force: true }));
  const source = `function consume(values: Iterable<number>) {\n  values./* @expect-error TS2339:start */length/* @expect-error TS2339:end */;\n  /* @expect-error TS7053:start */values[0]/* @expect-error TS7053:end */;\n}\n`;
  await fs.writeFile(path.join(root, 'entry.ts'), source);
  const config = path.join(root, 'tsconfig.json');
  await fs.writeFile(config, JSON.stringify({ compilerOptions: { noEmit: true, strict: true, target: 'ES2022', lib: ['ES2022'], types: [] }, files: ['entry.ts'] }));
  const result = await compileFixtureProject({ project: config, fixtureRoot: root });
  assert.equal(result.ok, true, JSON.stringify({ expected: result.expected, diagnostics: result.diagnostics }));
  assert.deepEqual(result.expected.map(item => item.code).sort(), [2339, 7053]);
});

test('[TS-051.01] direct and awaited custom thenables, rejection and finally paths are explicit', async () => {
  const nativeLoad = () => Promise.reject(new Error('load failed'));
  async function nativeReturned() { try { return nativeLoad().then(value => value); } catch { return 'fallback'; } }
  async function nativeAwaited() { try { return await nativeLoad().then(value => value); } catch { return 'fallback'; } }
  await assert.rejects(nativeReturned(), /load failed/);
  assert.equal(await nativeAwaited(), 'fallback');

  const sentinel = { tag: 'sentinel' };
  const source = { then(resolve) { resolve('fulfilled'); return sentinel; } };
  async function directThenable() { try { return source.then(value => value); } catch { return 'caught'; } finally { /* sync cleanup */ } }
  async function awaitedThenable() { try { return await source.then(value => value); } catch { return 'caught'; } finally { /* awaited cleanup */ } }
  assert.equal(await directThenable(), sentinel);
  assert.equal(await awaitedThenable(), sentinel);
  assert.equal(await source, 'fulfilled');

  const order = [];
  const rejecting = { then(resolve, reject) { order.push('then'); return Promise.reject(new Error('thenable failed')); } };
  async function rejectedDirect() { try { return rejecting.then(value => value); } catch { order.push('catch-direct'); return 'fallback'; } finally { order.push('finally-direct'); } }
  async function rejectedAwaited() { try { return await rejecting.then(value => value); } catch { order.push('catch-awaited'); return 'fallback'; } finally { order.push('finally-awaited'); } }
  await assert.rejects(rejectedDirect(), /thenable failed/);
  assert.deepEqual(order.splice(0), ['then', 'finally-direct']);
  assert.equal(await rejectedAwaited(), 'fallback');
  assert.deepEqual(order, ['then', 'catch-awaited', 'finally-awaited']);
});
