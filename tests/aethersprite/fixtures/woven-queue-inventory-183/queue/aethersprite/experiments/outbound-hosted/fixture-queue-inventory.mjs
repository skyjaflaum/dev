// One fresh Miniflare broker, one producer binding and a serial, batch-one
// consumer. Its anonymous "QUEUE n/1" log can only be joined under these bounds.
// This is local test instrumentation and never part of a deployable bundle.
import assert from 'node:assert/strict';
import {createHash, createHmac, randomUUID} from 'node:crypto';
import {execFileSync} from 'node:child_process';
import {closeSync, constants, fsyncSync, openSync, readFileSync, realpathSync, writeFileSync} from 'node:fs';
import {dirname} from 'node:path';
import {stripVTControlCharacters} from 'node:util';
import {setTimeout as wait} from 'node:timers/promises';
import {Log,LogLevel} from 'miniflare';

const sha = value => createHash('sha256').update(value).digest('hex');
function pin(cwd) {
  const git = (...args) => execFileSync('git',args,{cwd,encoding:'utf8'}).trim();
  assert.equal(git('status','--porcelain','--untracked-files=normal'),'','clean local fixture checkout required');
  return git('rev-parse','HEAD');
}

export function createInventory(path, tenjin) {
  assert.ok(realpathSync(dirname(path)).startsWith('/private/tmp/'));
  const run = randomUUID();
  const manifest = {version:1,run,aethersprite:pin(new URL('.',import.meta.url)),tenjin:pin(tenjin),
    profile:'isolated-miniflare-batch-one',retry_ms:2000,delay_ms:1000,quiet_ms:30000,heartbeat_max_ms:2000};
  const fd = openSync(path, constants.O_CREAT|constants.O_EXCL|constants.O_WRONLY|constants.O_NOFOLLOW,0o600);
  const events = [];
  // Preserve the collected prefix on interruption. Only a closed, verified
  // stream can be consumed. A partial write must never look like an empty run.
  writeFileSync(fd, '{"manifest":'+JSON.stringify(manifest)+',"events":[');
  const ref = (type,value) => {
    assert.ok(typeof value==='string' && value.length>0 && value.length<=128);
    return sha([run,type,value].join('\0'));
  };
  const delivery = id => ref('delivery',id);
  const zero = process.hrtime.bigint();
  const start = performance.now();
  let failed=false, timer, sampling=false, stopping=false, completed=false, disposed=false;
  let active=null;
  const now = () => Number((process.hrtime.bigint()-zero)/1000000n);
  function add(kind, data={}) {
    const ms=now();
    if (events.length>=4096 || ms<(events.at(-1)?.ms ?? 0) ||
        Math.abs(performance.now()-start-ms)>100) { failed=true; return; }
    const row={seq:events.length+1,ms,kind,...data};
    try { writeFileSync(fd,(events.length?',':'')+JSON.stringify(row)); }
    catch { failed=true; }
    events.push(row);
  }
  add('begin',{binding:sha(JSON.stringify(manifest))});
  function publication(kind, id, publication, source, delay) {
    const fields={delivery:delivery(id),publication:ref('publication',publication)};
    if (kind==='publish') Object.assign(fields,{source,delay_ms:delay*1000});
    add(kind,fields);
  }
  function notification(data) {
    if (['publish','accepted'].includes(data.kind)) {
      publication(data.kind,data.delivery,data.publication,'repair',data.delay);
      return;
    }
    const identity={delivery:delivery(data.delivery),publication:ref('publication',data.publication),
      broker:ref('broker',data.broker),attempt:data.attempt};
    if (data.kind==='start') {
      assert.equal(data.count,1);
      assert.equal(active,null);
      active=identity;
      add('start',{...identity,backlog:data.backlog});
    } else {
      assert.equal(data.kind,'decision');
      assert.deepEqual(data.decisions.length,1);
      assert.ok(['ack','retry'].includes(data.decisions[0]));
      assert.deepEqual(identity,active);
      add('decision',{...identity,action:data.decisions[0]});
    }
  }
  class BrokerLog extends Log {
    logWithLevel(level,text) {
      try {
        const line=stripVTControlCharacters(String(text));
        if (!line.includes('fixture-hints')) return;
        const match=/^QUEUE fixture-hints ([01])\/1(?: \(\d+ms\))?$/.exec(line);
        if (match && level===LogLevel.INFO && active) {
          add('broker',{...active,acked:Number(match[1])});
          active=null;
        } else if (/^Retrying message /.test(line) && level===LogLevel.DEBUG) {
          const id=/^Retrying message "([^"]+)"/.exec(line)?.[1];
          assert.equal(ref('broker',id),active?.broker);
          add('retry_scheduled',{...active,delay_ms:manifest.retry_ms});
        } else if (level<=LogLevel.INFO) failed=true;
      } catch { failed=true; }
    }
  }
  function configure(options) {
    const bg=options.workers.find(w=>w.config.name==='background').config;
    const {modules,mainModule}=bg.manifest;
    const [trigger]=bg.triggers;
    assert.equal(bg.triggers.length,1);
    assert.equal(trigger.name,'fixture-hints');
    assert.equal(trigger.maxBatchSize,1);
    assert.equal(trigger.maxRetries,1);
    assert.equal(trigger.deadLetterQueue,undefined);
    trigger.retryDelay=manifest.retry_ms/1000;
    bg.manifest={...bg.manifest,mainModule:'fixture-queue-wrapper.mjs',modules:{
      'background.js':modules[mainModule],
      'fixture-queue-wrapper.mjs':{type:'esm',contents:readFileSync(new URL('./fixture-queue-wrapper.mjs',import.meta.url),'utf8')},
    }};
    bg.env.INVENTORY={type:'fetcher',handler:async request=>{
      try { notification(await request.json()); } catch { failed=true; }
      return new Response(null,{status:204});
    }};
    options.log=new BrokerLog(LogLevel.DEBUG);
  }
  function receiver(request,stage,status) {
    try {
      const fields={delivery:delivery(request.headers.get('x-mlflow-delivery-id')),
        broker:ref('broker',request.headers.get('x-fixture-queue-id')),
        attempt:Number(request.headers.get('x-fixture-queue-attempt')),
        epoch:Number(request.headers.get('x-tenjin-fixture-attempt'))};
      if (stage==='response') fields.status=status;
      add(stage,fields);
    } catch { failed=true; }
  }
  async function until(test) {
    const deadline=now()+12000;
    while (!test()) {
      if (failed || now()>=deadline) throw Error('local inventory incomplete');
      await wait(25);
    }
  }
  async function exercise({mf,client,d1,admit,bindTransport,syncTransportReceipt,event,scope,token,
    body,timestamp,key,received,acknowledgements,effectResponses}) {
    const producer=await mf.getWorker('producer');
    const background=await mf.getWorker('background');
    const queue=await mf.getQueueProducer('HINTS','background');
    async function sample() {
      if (sampling || stopping) return;
      sampling=true;
      const from=now();
      try {
        const m=await queue.metrics();
        add('sample',{from,backlog:m.backlogCount,bytes:m.backlogBytes});
      } catch { failed=true; }
      finally { sampling=false; }
    }
    await sample();
    timer=setInterval(sample,250);
    const targets=[];
    let admissionOpen=true, schedulerOpen=true;
    for (const [sub,status] of [['a',429],['b',503]]) {
      assert.ok(admissionOpen);
      const {delivery_id:id}=await admit(d1,event,sub,1);
      assert.equal(await bindTransport(d1,scope,id,event,sub,1),true);
      targets.push({id,sub,status});
      effectResponses.set(id,status);
      const response=await producer.fetch('https://producer.example.invalid/internal/mlflow/delivery',{
        method:'POST',headers:{authorization:'Bearer '+token,'content-type':'application/json'},
        body:JSON.stringify({id,subscriber:sub,revision:1,timestamp,body:body.toString('base64'),
          signingKeyRef:sub==='a'?'fixture-key':null})});
      assert.equal(response.status,200);
      add('admitted',{delivery:delivery(id),status});
    }
    admissionOpen=false;
    add('source_stop',{source:'admission'});
    async function publish(id,source) {
      const pub=randomUUID(), seconds=manifest.delay_ms/1000;
      publication('publish',id,pub,source,seconds);
      await queue.send({mlflowDeliveryId:id,fixturePublication:pub},{delaySeconds:seconds});
      publication('accepted',id,pub);
    }
    async function scan() {
      assert.ok(schedulerOpen);
      add('scan_start');
      const result=await background.scheduled({cron:'* * * * *'});
      assert.equal(result.outcome,'ok');
      add('scan_end');
    }
    const results=()=>events.filter(e=>e.kind==='broker');
    // Make the first signed dispatch too early. Only after the broker reports
    // retry do we restore eligibility, without issuing another publication.
    const first=targets[0].id;
    await client.query('UPDATE mlflow_delivery SET due_at=ceil(extract(epoch FROM clock_timestamp()))+60 WHERE id=$1',[first]);
    await publish(first,'initial');
    await until(()=>results().length===1);
    assert.equal(results()[0].acked,0);
    assert.equal(received.length,0);
    await client.query('UPDATE mlflow_delivery SET due_at=0 WHERE id=$1',[first]);
    add('eligible',{delivery:delivery(first)});
    await until(()=>results().length===2);
    // No producer hint for the unsigned delivery. Only the real scheduled
    // scan can discover and publish it, and the next scan must be idle.
    await scan();
    await until(()=>results().length===3);
    for (const [i,{id}] of targets.entries()) {
      await publish(id,'duplicate');
      await until(()=>results().length===4+i);
    }
    await scan();
    schedulerOpen=false;
    add('source_stop',{source:'scheduler'});
    async function readback() {
      assert.equal(acknowledgements.length,4);
      assert.equal(received.length,2);
      await client.query('BEGIN ISOLATION LEVEL REPEATABLE READ READ ONLY');
      try {
      const {rows}=await client.query(`SELECT d.id,d.epoch,d.outcome,d.lease_until::int,
        (SELECT count(*)::int FROM mlflow_attempt_start s WHERE s.delivery_id=d.id AND s.send_authorized_at IS NOT NULL) AS reservations,
        (SELECT count(*)::int FROM mlflow_attempt_receipt r WHERE r.delivery_id=d.id) AS receipts,
        (SELECT count(*)::int FROM mlflow_attempt_receipt r WHERE r.delivery_id=d.id AND r.epoch=d.epoch
          AND r.outcome='uncertain' AND r.result_class='ambiguous') AS ambiguous,
        (SELECT count(*)::int FROM fixture_receiver_effect e WHERE e.delivery_id=d.id) AS effects
        FROM mlflow_delivery d ORDER BY d.subscriber`);
      assert.equal(rows.length,2);
      assert.equal((await client.query('SELECT count(*)::int n FROM fixture_receiver_effect')).rows[0].n,2);
      assert.equal((await client.query('SELECT count(*)::int n FROM mlflow_replay')).rows[0].n,0);
      assert.equal((await d1.prepare('SELECT count(*) n FROM hook_receipts').first()).n,2);
      for (const {id,sub} of targets) {
        const {id:rowId,...sender}=rows.find(row=>row.id===id);
        const projection=await d1.prepare('SELECT outcome AS projection, transport_epoch FROM hook_receipts WHERE delivery_id=?').bind(rowId).first();
        const calls=received.filter(r=>r.id===id);
        assert.equal(calls.length,1);
        const [call]=calls;
        assert.ok(call.body.equals(body) && call.binding===sub && call.attempt===1);
        const expected=sub==='b'?null:'v1,'+createHmac('sha256',key).update(`${id}.${call.timestamp}.`).update(body).digest('base64');
        assert.ok(call.signature===expected);
        const permits=(await d1.prepare('SELECT count(*) n FROM hook_send_permits WHERE delivery_id=?').bind(id).first()).n;
        add('readback',{delivery:delivery(id),...sender,...projection,permits,calls:calls.length,
          signed:call.signature!==null,notices:acknowledgements.filter(r=>r.id===id).length});
      }
      } finally { await client.query('ROLLBACK'); }
    }
    for (const {id} of targets) assert.equal(await syncTransportReceipt(d1,producer,scope,token,id),false);
    await readback();
    add('quiet_start');
    await wait(manifest.quiet_ms+250);
    await readback();
    await until(()=>!sampling);
    await sample();
    assert.ok(!active && !failed);
    completed=true;
    clearInterval(timer);
    stopping=true;
  }
  function stopped() {
    disposed=true;
    add('worker_stop');
  }
  function finish() {
    stopping=true;
    clearInterval(timer);
    add(completed && disposed && !failed && !sampling ? 'seal':'gap');
    try { writeFileSync(fd,']}\n'); fsyncSync(fd); }
    finally { closeSync(fd); }
  }
  return {configure,receiver,exercise,stopped,finish,connectionLost(){failed=true;}};
}
