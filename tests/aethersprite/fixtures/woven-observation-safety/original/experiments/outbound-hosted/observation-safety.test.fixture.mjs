import {test} from 'node:test';
import assert from 'node:assert/strict';
import {observeFixtureQueue,completeFixtureMessage} from './background.mjs';
import {safeInfo} from './observability.mjs';
import {dispatchMlflow} from './mlflow-dispatch.mjs';
import {readSigningKey} from './dispatch.mjs';
import {localDeadline} from './local-deadline.mjs';

test('local deadline detects noncooperative and synchronously late work',async()=>{
  await assert.rejects(localDeadline(20,()=>new Promise(()=>{})),/deadline/);
  await assert.rejects(localDeadline(20,()=>{Atomics.wait(new Int32Array(new SharedArrayBuffer(4)),0,0,30);return true;}),/deadline/);
});

test('fixture queue observation rejects untyped inputs and never waits for a sink',async()=>{
  let count=0;
  const env={MLFLOW_LOCAL_FIXTURE:'1',MLFLOW_QUEUE_OBSERVE:{fetch(){count++;return new Promise(()=>{});}}};
  const id='a'.repeat(64);
  observeFixtureQueue(env,id,['early-2'],'pending');
  observeFixtureQueue(env,'bad','early-2','pending');
  const bounded=observeFixtureQueue(env,id,'early-2','pending');
  await new Promise(resolve=>setTimeout(resolve,5));
  assert.equal(count,1);
  observeFixtureQueue({...env,MLFLOW_QUEUE_OBSERVE:{fetch(){throw Error('synthetic');}}},id,'early-3','pending');
  observeFixtureQueue({...env,MLFLOW_QUEUE_OBSERVE:{fetch:3}},id,'early-3','pending');
  await new Promise(resolve=>setTimeout(resolve,5));
  assert.equal(await Promise.race([bounded.then(()=>true),new Promise(resolve=>setTimeout(()=>resolve(false),1000))]),true);
});
test('a rejected asynchronous console sink does not escape',async()=>{
  const original=console.info;
  try {console.info=()=>Promise.reject(Error('synthetic'));safeInfo('not captured');await new Promise(resolve=>setImmediate(resolve));}
  finally {console.info=original;}
});
test('a stuck queue observer does not delay acknowledgement or retry',async()=>{
  const env={MLFLOW_LOCAL_FIXTURE:'1',MLFLOW_QUEUE_OBSERVE:{fetch(){return new Promise(()=>{});}}};
  for(const result of [{outcome:'pending',settled:true},{outcome:'pending',terminal:true}]) {
    let ack=0,retry=0,background;
    const message={body:{fixtureObservation:'early-2'},ack(){ack++;},retry(){retry++;}};
    await completeFixtureMessage(message,env,{waitUntil(p){background=p;}},'a'.repeat(64),result);
    assert.equal(ack,result.settled?1:0);
    assert.equal(retry,result.settled?0:1);
    assert.equal(await Promise.race([background.then(()=>true),new Promise(resolve=>setTimeout(()=>resolve(false),1000))]),true);
  }
});
test('a stuck acknowledgement receipt cannot hold message completion',{timeout:1000},async()=>{
  let ack=0;const background=[];
  const env={MLFLOW_LOCAL_FIXTURE:'1',MLFLOW_ACK_RECEIPT:{fetch(){return new Promise(()=>{});}},
    MLFLOW_QUEUE_OBSERVE:{fetch(){return new Promise(()=>{});}}};
  await completeFixtureMessage({body:{fixtureObservation:'early-2'},ack(){ack++;},retry(){assert.fail('unexpected retry');}},
    env,{waitUntil(p){background.push(p);}},'a'.repeat(64),{outcome:'pending',settled:true});
  assert.equal(ack,1);
  assert.equal(background.length,2);
  assert.equal(await Promise.race([Promise.all(background).then(()=>true),new Promise(resolve=>setTimeout(()=>resolve(false),1000))]),true);
});
test('late receiver and signer successes fail closed after their deadline',async()=>{
  const original=AbortSignal.timeout;
  const receiver='https://mlflow-receiver.example.invalid/fixture';
  const attempt={id:'a'.repeat(64),epoch:1,signing_key_ref:null};
  const now=1700000000;let resultClass;
  const store={async start(){return {...attempt,lease_until:now+30,attempts:1,authorized_sends:0,send_limit:3,body:Buffer.from('{}'),policy_receiver:receiver,policy_key_ref:null};},
    async currentStart(){return true;},async authorizeSend(){return true;},async settle(_s,_i,_e,_t,_o,_d,c){resultClass=c;return true;}};
  let controller;
  try {
    AbortSignal.timeout=()=>{controller=new AbortController();return controller.signal;};
    const env={MLFLOW_SCOPE:'scope',MLFLOW_RECEIVER_URL:receiver,TENJIN_PERMIT_TOKEN:'p'.repeat(43),
      TENJIN_PERMIT:{async fetch(){return new Response(null,{status:204});}},
      RECEIVER:{async fetch(){controller.abort();return new Response(null,{status:204});}}};
    assert.deepEqual(await dispatchMlflow({store,attempt,env,clock:()=>now*1000,random:()=>0}),{outcome:'uncertain',settled:true,ambiguous:true});
    assert.equal(resultClass,'ambiguous');
    const signer={async fetch(){controller.abort();return Response.json({data:{data:{key:Buffer.alloc(32).toString('base64')},metadata:{version:1}}},{headers:{'cache-control':'no-store'}});}};
    assert.equal(await readSigningKey(signer,new URL('https://mlflow-signer.example.invalid/v1/secret/data/fixture'),'synthetic',1),null);
  } finally {AbortSignal.timeout=original;}
});
test('receiver body cancellation failure does not suppress settlement',async()=>{
  const receiver='https://mlflow-receiver.example.invalid/fixture';const now=1700000000;
  const attempt={id:'a'.repeat(64),epoch:1,signing_key_ref:null};let settled=0;
  const store={async start(){return {...attempt,lease_until:now+30,attempts:1,authorized_sends:0,send_limit:3,body:Buffer.from('{}'),policy_receiver:receiver,policy_key_ref:null};},
    async currentStart(){return true;},async authorizeSend(){return true;},async settle(){settled++;return true;}};
  const env={MLFLOW_SCOPE:'scope',MLFLOW_RECEIVER_URL:receiver,TENJIN_PERMIT_TOKEN:'p'.repeat(43),TENJIN_PERMIT:{async fetch(){return new Response(null,{status:204});}},
    RECEIVER:{async fetch(){return {status:204,body:{cancel(){return Promise.reject(Error('synthetic'));}},headers:new Headers()};}}};
  assert.equal((await dispatchMlflow({store,attempt,env,clock:()=>now*1000})).outcome,'success');
  assert.equal(settled,1);
});
test('HTTP error telemetry records uncertainty even at the send limit',async()=>{
  const receiver='https://mlflow-receiver.example.invalid/fixture',now=1700000000;
  const attempt={id:'a'.repeat(64),epoch:3,signing_key_ref:null};const events=[];
  const store={async start(){return {...attempt,lease_until:now+30,attempts:3,authorized_sends:2,send_limit:3,body:Buffer.from('{}'),policy_receiver:receiver,policy_key_ref:null};},
    async currentStart(){return true;},async authorizeSend(){return true;},async settle(){return true;}};
  const env={MLFLOW_SCOPE:'scope',MLFLOW_RECEIVER_URL:receiver,TENJIN_PERMIT_TOKEN:'p'.repeat(43),TENJIN_OBSERVE_LOCAL:'1',
    TENJIN_PERMIT:{async fetch(){return new Response(null,{status:204});}},RECEIVER:{async fetch(){return new Response(null,{status:503});}}};
  const saved=console.info;
  try {
    console.info=value=>events.push(JSON.parse(value));
    assert.equal((await dispatchMlflow({store,attempt,env,clock:()=>now*1000,random:()=>0})).outcome,'uncertain');
    assert.equal(events.find(x=>x.event==='local_transport_observation' && x.operation==='settlement').outcome,'ambiguous');
  } finally {console.info=saved;}
});

test('uncertain settlement is acknowledged before an optional throwing receipt lookup', async () => {
  let ack=0,retry=0,background=[];
  const env={MLFLOW_LOCAL_FIXTURE:'1',get MLFLOW_ACK_RECEIPT(){throw Error('private observer error')}};
  await completeFixtureMessage({body:{},ack(){ack++},retry(){retry++}},env,{waitUntil(p){background.push(p)}},'a'.repeat(64),{outcome:'uncertain',settled:true});
  await Promise.all(background);
  assert.equal(ack,1);assert.equal(retry,0);
});
