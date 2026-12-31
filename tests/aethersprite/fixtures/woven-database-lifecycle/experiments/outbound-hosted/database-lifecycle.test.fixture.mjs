import test from 'node:test';
import assert from 'node:assert/strict';
import {EventEmitter} from 'node:events';
import {withOwnedClient} from './database.mjs';

class Client extends EventEmitter {
  ended = false;
  async connect() {}
  async end() { this.ended = true; }
}
const makeStore = client => ({client});

test('owned client returns a successful result and closes', async () => {
  const client = new Client();
  assert.equal(await withOwnedClient(client, makeStore, async () => 42), 42);
  assert.equal(client.ended, true);
});

test('connection events produce an unknown outcome, without exposing details', async () => {
  const client = new Client();
  await assert.rejects(withOwnedClient(client, makeStore, async () => {
    client.emit('error', new Error('synthetic secret diagnostic'));
    throw new Error('query failed with synthetic secret diagnostic');
  }), error => error.code === 'DB_CONNECTION_UNKNOWN' && error.message === 'database connection lost; outcome unknown' && !error.cause);
  assert.equal(client.ended, true);
  // The listener remains attached through and after close; no uncaught event.
  assert.doesNotThrow(() => client.emit('error', new Error('late diagnostic')));
});

test('connection error during close overrides an apparent success', async () => {
  const client = new Client();
  client.end = async () => {client.ended = true; client.emit('error', new Error('late close'));};
  await assert.rejects(withOwnedClient(client, makeStore, async () => 42), {code:'DB_CONNECTION_UNKNOWN'});
  assert.equal(client.ended, true);
});

test('ordinary query errors and close errors remain observable', async () => {
  const client = new Client();
  const expected = new Error('ordinary query failure');
  await assert.rejects(withOwnedClient(client, makeStore, async () => { throw expected; }), error => error === expected);
  assert.equal(client.ended, true);
  const closing = new Client();
  closing.end = async () => { throw expected; };
  await assert.rejects(withOwnedClient(closing, makeStore, async () => 42), error => error === expected);
});


test('falsy rejection values are preserved through cleanup', async () => {
  for (const reason of [false, null, undefined, 0, '']) {
    const client = new Client();
    let rejected = false;
    try { await withOwnedClient(client, makeStore, async () => { throw reason; }); }
    catch (error) { rejected = true; assert.equal(error, reason); }
    assert.equal(rejected, true);
    assert.equal(client.ended, true);
  }
  const client = new Client();
  client.end = async () => { throw null; };
  let rejected = false;
  try { await withOwnedClient(client, makeStore, async () => 'ok'); }
  catch (error) { rejected = true; assert.equal(error, null); }
  assert.equal(rejected, true);
});


test('a stuck close is bounded, destroys the owned transport, and reports unknown', async () => {
  const client = new Client();
  let destroyed = 0, rejectClose;
  client.connection = {stream:{destroy() {destroyed++;}}};
  client.end = () => new Promise((_resolve, reject) => {rejectClose = reject;});
  await assert.rejects(withOwnedClient(client, makeStore, async () => 42, {closeTimeoutMs:15}), {code:'DB_CONNECTION_UNKNOWN'});
  assert.equal(destroyed, 1);
  rejectClose(new Error('late close diagnostic'));
  await new Promise(resolve => setTimeout(resolve, 0));
});

test('a connection event while close is held takes unknown priority', async () => {
  const client = new Client();
  let release;
  client.end = () => new Promise(resolve => {release = resolve;});
  const result = withOwnedClient(client, makeStore, async () => {throw false;}, {closeTimeoutMs:1000});
  while (!release) await new Promise(resolve => setTimeout(resolve, 0));
  client.emit('error', new Error('late diagnostic'));
  release();
  await assert.rejects(result, {code:'DB_CONNECTION_UNKNOWN'});
});


test('a synchronous close stall beyond the deadline reports unknown', async () => {
  const client = new Client();
  client.end = () => {
    const start = performance.now();
    while (performance.now() - start < 30) { /* synthetic event-loop stall */ }
  };
  await assert.rejects(withOwnedClient(client, makeStore, async () => 42, {closeTimeoutMs:10}), {code:'DB_CONNECTION_UNKNOWN'});
});
