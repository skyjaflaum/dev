import { test } from 'node:test';
import assert from 'node:assert/strict';
import { observed, dispatchOutcome, admissionObservation, admissionOutcome, repairScanObservation, durableObservation } from './observability.mjs';
test('bounded invocation events preserve outcomes, redact errors, and tolerate sink failure', async () => {
  const save = console.info; const events = [];
  try {
    console.info = event => events.push(JSON.parse(event));
    const ok = observed('test','fetch',async () => new Response(null,{status:200}));
    const deny = observed('test','fetch',async () => new Response(null,{status:403}));
    const invalid = observed('test','fetch',async () => new Response(null,{status:400}));
    const missing = observed('test','fetch',async () => new Response(null,{status:404}));
    const queue = observed('test','queue',async () => undefined);
    const fail = observed('test','fetch',async () => { throw new Error('secret-sentinel'); });
    assert.equal((await ok()).status,200);
    assert.equal((await deny()).status,403);
    assert.equal((await invalid()).status,400);
    assert.equal((await missing()).status,404);
    await queue();
    await assert.rejects(fail(), /secret-sentinel/);
    assert.equal((await ok()).status,200);
    assert.deepEqual(events.map(e=>e.outcome),['success','denied','client_error','client_error','completed','error','success']);
    assert.equal(JSON.stringify(events).includes('secret-sentinel'),false);
    assert.ok(events.every(e=>Object.keys(e).sort().join(',')==='duration_ms,event,operation,outcome,role'));
    console.info = () => { throw new Error('sink failure'); };
    assert.equal((await ok()).status,200);
    await assert.rejects(fail(), /secret-sentinel/);
  } finally { console.info = save; }
});

test('ordinary dispatch outcomes stay bounded and distinct', () => {
  for (const value of ['succeeded','retry','held','stale','ambiguous','failed']) assert.equal(dispatchOutcome(value), value);
  assert.equal(dispatchOutcome('private-sentinel'), 'other');
});

test('queue retry is reported as invocation completion, not delivery success', async () => {
  const { default: worker } = await import('./background.mjs');
  const save = console.info;
  const events = [];
  let retries = 0;
  try {
    console.info = event => events.push(JSON.parse(event));
    await worker.queue({messages:[{body:{attemptId:'1'}, ack() { assert.fail('must retry'); }, retry() { retries++; }}]}, {});
    assert.equal(retries, 1);
    assert.equal(events.at(-1).role, 'dispatch');
    assert.equal(events.at(-1).outcome, 'completed');
  } finally { console.info = save; }
});

test('admission events use a fresh safe reference and a bounded vocabulary', () => {
  const save = console.info;
  const events = [];
  try {
    console.info = event => events.push(JSON.parse(event));
    const observe = admissionObservation();
    observe('started');
    observe('authorized');
    observe('committed');
    observe('credential-sentinel');
    const other = admissionObservation();
    other('denied');
    assert.deepEqual(events.map(event => event.outcome), ['started', 'authorized', 'committed', 'denied']);
    assert.match(events[0].operation_ref, /^[0-9a-f-]{36}$/);
    assert.equal(events[0].operation_ref, events[1].operation_ref);
    assert.equal(events[1].operation_ref, events[2].operation_ref);
    assert.notEqual(events[2].operation_ref, events[3].operation_ref);
    assert.ok(events.every(event => Object.keys(event).sort().join(',') ===
      'duration_ms,event,operation,operation_ref,outcome,role,schema'));
    assert.equal(JSON.stringify(events).includes('credential-sentinel'), false);
    console.info = () => { throw Error('sink failure'); };
    assert.doesNotThrow(() => observe('committed'));
  } finally { console.info = save; }
});

test('admission outcomes distinguish a commit, duplicate, conflict and unknown effect', () => {
  assert.equal(admissionOutcome(201, {}), 'committed');
  assert.equal(admissionOutcome(409, {id: 'EventAlreadyIngested'}), 'duplicate');
  assert.equal(admissionOutcome(409, {id: 'EventBodyConflict'}), 'conflict');
  assert.equal(admissionOutcome(409, {id: 'EventIdUnavailable'}), 'denied');
  assert.equal(admissionOutcome(401, {}), 'denied');
  assert.equal(admissionOutcome(400, {}), 'invalid');
  assert.equal(admissionOutcome(503, {}), 'unavailable');
});

test('durable correlation accepts only an opaque UUID and bounded lifecycle states', () => {
  const save = console.info;
  const events = [];
  const ref = '50c8e14e-e858-407c-9738-30facf558299';
  try {
    console.info = event => events.push(JSON.parse(event));
    const observe = admissionObservation();
    observe('started');
    observe.link(ref);
    durableObservation('producer', 'admit', 'committed', ref);
    durableObservation('dispatch', 'claim', 'claimed', ref);
    durableObservation('dispatch', 'dispatch_result', 'succeeded', ref);
    durableObservation('producer', 'admit', 'denied', ref);
    durableObservation('dispatch', 'dispatch_result', 'credential-sentinel', ref);
    durableObservation('dispatch', 'claim', 'claimed', 'payload-sentinel');
    const spoof = {toString() { return ref; }, marker:'object-sentinel'};
    observe.link(spoof);
    durableObservation('dispatch', 'claim', 'claimed', spoof);
    assert.deepEqual(events.map(event => event.event), ['admission','admission_link',
      'durable_operation','durable_operation','durable_operation']);
    assert.equal(events[0].operation_ref, events[1].invocation_ref);
    assert.ok(events.slice(1).every(event => event.operation_ref === ref));
    assert.equal(JSON.stringify(events).includes('sentinel'), false);
    console.info = () => { throw Error('sink failure'); };
    assert.doesNotThrow(() => observe.link(ref));
    assert.doesNotThrow(() => durableObservation('producer', 'admit', 'committed', ref));
  } finally { console.info = save; }
});

test('producer reports a denial without leaking the supplied credential', async () => {
  const { default: worker } = await import('./producer.mjs');
  const save = console.info;
  const events = [];
  try {
    console.info = event => events.push(JSON.parse(event));
    const response = await worker.fetch(new Request('https://example.invalid/api/v1/event', {
      method: 'POST', headers: {authorization: 'Bearer credential-sentinel', 'content-type': 'application/json'},
      body: '{"payload":"payload-sentinel"}',
    }), {});
    assert.equal(response.status, 401);
    assert.deepEqual(events.filter(event => event.event === 'admission').map(event => event.outcome), ['started', 'denied']);
    assert.equal(JSON.stringify(events).includes('credential-sentinel'), false);
    assert.equal(JSON.stringify(events).includes('payload-sentinel'), false);
    console.info = () => { throw Error('sink failure'); };
    assert.equal((await worker.fetch(new Request('https://example.invalid/api/v1/event', {method:'POST'}), {})).status, 401);
  } finally { console.info = save; }
});

test('repair scan telemetry bounds profiles and count and tolerates sink failure', () => {
  const save = console.info;
  const events = [];
  try {
    console.info = event => events.push(JSON.parse(event));
    repairScanObservation('ordinary', 0, Date.now());
    repairScanObservation('mlflow', 4, Date.now());
    repairScanObservation('private-sentinel', 1, Date.now());
    repairScanObservation('ordinary', 5, Date.now());
    assert.deepEqual(events.map(event => [event.profile, event.selected]), [['ordinary', 0], ['mlflow', 4]]);
    assert.ok(events.every(event => Object.keys(event).sort().join(',') ===
      'duration_ms,event,operation,outcome,profile,role,schema,selected'));
    assert.equal(JSON.stringify(events).includes('private-sentinel'), false);
    console.info = () => { throw Error('sink failure'); };
    assert.doesNotThrow(() => repairScanObservation('ordinary', 1, Date.now()));
  } finally { console.info = save; }
});
