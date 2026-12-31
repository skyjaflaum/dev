// Strict oracle for the isolated batch-one Miniflare experiment only. The
// expected byte digest and both commits must come from outside the journal.
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {readFileSync,realpathSync,statSync} from 'node:fs';
import {dirname,join} from 'node:path';
import {fileURLToPath,pathToFileURL} from 'node:url';
const file=realpathSync(fileURLToPath(import.meta.url));
const {parseUnique}=await import(pathToFileURL(join(dirname(file),'check-uncertain-evidence.mjs')).href);
const digest=bytes=>createHash('sha256').update(bytes).digest('hex');
const ref=value=>{ assert.match(value,/^[0-9a-f]{64}$/); return value; };
const time=t=>assert.ok(Number.isSafeInteger(t) && t>=0 && t<=120000);
function validate(raw,expected) {
  assert.ok(Buffer.isBuffer(raw) && raw.length>0 && raw.length<=1024*1024);
  assert.equal(digest(raw),ref(expected.sha256));
  const {aethersprite,tenjin}=expected;
  for(const pin of [aethersprite,tenjin]) assert.match(pin,/^[0-9a-f]{40}$/);
  const journal=parseUnique(new TextDecoder('utf-8',{fatal:true}).decode(raw));
  const {manifest,events}=journal;
  assert.deepEqual(Object.keys(journal).sort(),['events','manifest']);
  assert.match(manifest.run,/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/);
  assert.deepEqual(manifest,{version:1,run:manifest.run,aethersprite,tenjin,
    profile:'isolated-miniflare-batch-one',retry_ms:2000,delay_ms:1000,quiet_ms:30000,heartbeat_max_ms:2000});
  assert.ok(Array.isArray(events) && events.length<=4096);

  // Samples have a start and an end. Refuse slow reads, missing intervals,
  // overlapping reads, a late first sample or an unobserved final tail.
  const samples=[],steps=[];
  let last=0,maxGap=0;
  for (const [i,e] of events.entries()) {
    assert.equal(e.seq,i+1);
    time(e.ms);assert.ok(e.ms>=last);last=e.ms;
    if(e.kind!=='sample') {steps.push(e);continue;}
    time(e.from);
    assert.ok(e.from<=e.ms && e.from>=(samples.at(-1)?.ms ?? 0));
    const gap=e.ms-(samples.at(-1)?.from ?? 0);
    maxGap=Math.max(maxGap,gap);
    assert.ok(gap<=manifest.heartbeat_max_ms);
    // This deliberately serial workload has no queued batches at any sample.
    // Delayed messages and active invocations still count as outstanding work.
    assert.deepEqual(e,{seq:i+1,ms:last,kind:'sample',from:e.from,backlog:0,bytes:0});
    samples.push(e);
  }
  assert.ok(samples.length>1 && events[0].kind==='begin' && events.at(-1).kind==='seal');
  const tail=last-samples.at(-1).from;
  assert.ok(tail<=manifest.heartbeat_max_ms);
  maxGap=Math.max(maxGap,tail);
  let index=0;
  function take(kind,fields={}) {
    const e=steps[index++];
    assert.deepEqual(e,{seq:e.seq,ms:e.ms,kind,...fields});
    return e;
  }
  function emptyWhile(from,to) {
    assert.ok(samples.some(s=>s.from>from.ms && s.ms<to.ms));
  }
  take('begin',{binding:digest(JSON.stringify(manifest))});
  const signed=ref(steps[index].delivery);
  const admission=take('admitted',{delivery:signed,status:429});
  assert.ok(samples[0].seq<admission.seq);
  const unsigned=ref(steps[index].delivery);
  assert.notEqual(signed,unsigned);
  take('admitted',{delivery:unsigned,status:503});
  take('source_stop',{source:'admission'});

  // Every publication and actual Queue id must be unique, except that the
  // deliberate retry must reuse the same broker id at exactly attempt two.
  const ids=new Set([signed,unsigned]);
  function fresh(id) {
    ref(id);assert.ok(!ids.has(id));ids.add(id);return id;
  }
  function publish(delivery,source) {
    const publication=fresh(steps[index].publication);
    const delay_ms=source==='repair'?0:manifest.delay_ms;
    const sent=take('publish',{delivery,publication,source,delay_ms});
    const accepted=take('accepted',{delivery,publication});
    return {delivery,publication,sent,accepted,delay_ms};
  }
  function start(pub,previous) {
    const identity={delivery:pub.delivery,publication:pub.publication,
      broker:previous?.broker ?? fresh(steps[index].broker),attempt:previous?2:1};
    const begun=take('start',{...identity,backlog:0});
    if(previous) {
      assert.ok(begun.ms-previous.scheduled.ms>=manifest.retry_ms);
      emptyWhile(previous.result,begun);
    } else if(pub.delay_ms) {
      assert.ok(begun.ms-pub.sent.ms>=pub.delay_ms);
      emptyWhile(pub.accepted,begun);
    }
    return identity;
  }
  function acknowledge(identity) {
    take('decision',{...identity,action:'ack'});
    take('broker',{...identity,acked:1});
  }
  function effect(identity,status) {
    const {delivery,broker,attempt}=identity;
    const fields={delivery,broker,attempt,epoch:1};
    const request=take('request',fields);
    take('effect',fields);
    const response=take('response',{...fields,status});
    emptyWhile(request,response);
    acknowledge(identity);
  }
  const first=publish(signed,'initial');
  const early=start(first);
  take('decision',{...early,action:'retry'});
  const scheduled=take('retry_scheduled',{...early,delay_ms:manifest.retry_ms});
  const result=take('broker',{...early,acked:0});
  take('eligible',{delivery:signed});
  effect(start(first,{broker:early.broker,scheduled,result}),429);

  // The scan and its consumer overlap. Keep the send result distinct from
  // the handler start even when dispatch wins the race with the response.
  take('scan_start');
  const scanEnd=steps.findIndex((e,i)=>i>=index && e.kind==='scan_end');
  const repairEnd=steps.findIndex((e,i)=>i>=index && e.kind==='broker');
  const duplicate=steps.findIndex((e,i)=>i>=index && e.kind==='publish' && e.source==='duplicate');
  assert.ok(scanEnd>=index+2 && scanEnd<=repairEnd+2 && scanEnd<duplicate);
  const [end]=steps.splice(scanEnd,1);
  assert.deepEqual(end,{seq:end.seq,ms:end.ms,kind:'scan_end'});
  const acceptedIndex=steps.findIndex((e,i)=>i>=index && e.kind==='accepted');
  assert.ok(acceptedIndex>index && steps[acceptedIndex].seq<end.seq);
  const [accepted]=steps.splice(acceptedIndex,1);
  steps.splice(index+1,0,accepted);
  effect(start(publish(unsigned,'repair')),503);
  for(const id of [signed,unsigned]) acknowledge(start(publish(id,'duplicate')));
  take('scan_start');take('scan_end');
  take('source_stop',{source:'scheduler'});

  function readback() {
    for(const delivery of [signed,unsigned]) {
      take('readback',{delivery,epoch:1,outcome:'uncertain',lease_until:0,reservations:1,
        receipts:1,ambiguous:1,effects:1,projection:'pending',transport_epoch:0,permits:1,
        calls:1,signed:delivery===signed,notices:2});
    }
  }
  readback();
  const quiet=take('quiet_start');
  const after=steps[index];
  assert.ok(after.ms-quiet.ms>=manifest.quiet_ms);
  readback();
  const stop=take('worker_stop');
  assert.ok(samples.at(-1).seq<stop.seq && samples.at(-1).from>=steps[index-2].ms);
  take('seal');
  assert.equal(index,steps.length);
  return {event:'local_queue_inventory_consistent',version:1,aethersprite,tenjin,
    publications:4,attempts:5,local_batch_acks:4,retries:1,repair_publications:1,
    receiver_effects:2,open_sender_outcomes:2,unmatched_local_attempts:0,
    samples:samples.length,max_observation_gap_ms:maxGap,quiet_ms:after.ms-quiet.ms,
    independent_custody_proven:false,native_queue_ack_proven:false,qualification:false};
}
export function checkQueueInventory(raw,expected) {
  try { return validate(raw,expected); }
  catch { throw Error('local queue inventory rejected'); }
}
if(process.argv[1] && realpathSync(process.argv[1])===file) {
  try {
    const [path,sha256,aethersprite,tenjin]=process.argv.slice(2);
    assert.equal(process.argv.length,6);
    assert.ok(statSync(path).size<=1024*1024);
    console.log(JSON.stringify(checkQueueInventory(readFileSync(path),{sha256,aethersprite,tenjin})));
  } catch { console.error('local queue inventory rejected');process.exitCode=1; }
}
