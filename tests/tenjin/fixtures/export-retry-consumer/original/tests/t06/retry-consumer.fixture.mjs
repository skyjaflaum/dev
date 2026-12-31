import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';

// Exercise the actual fixture consumer with modeled probe process replies.
const body=readFileSync(new URL('./workflow-restart.mjs',import.meta.url),'utf8')
  .split('let retryIdentity, retryPrevious;')[1].split('if (watch) {')[0];
const load=new Function('spawnSync','assert','directory','console','retryExpectedJob',
  'let retryIdentity, retryPrevious;'+body+'return {retrySnapshot,alarmSnapshot}');
const first={attempts:1,successes:0,pending:true,due:false,deadlineMs:1000,observedMs:900,overdueMs:0,
  identity:{group:'demo',device:1,inode:2,enqueueId:1,failureId:3,deadlineMs:1000,store:'demo',jobId:'job-1',queuedId:1,queuedDigest:'f'.repeat(64),rosterDigest:'1'.repeat(64)},
  history:{states:[[2,10,'a'.repeat(64)],[3,12,'b'.repeat(64)]],queue:[[1,1,1000]]}};
const done=structuredClone(first);
done.attempts=2;done.successes=1;done.pending=false;done.due=true;done.observedMs=2000;done.overdueMs=1000;
done.history.states.push([4,10,'c'.repeat(64)],[5,11,'d'.repeat(64)]);
done.history.queue.push([2,0,1000]);
const ok=value=>({status:0,stdout:JSON.stringify(value)});
const open=replies=>load(()=>replies.shift(),assert,'synthetic',{},'job-1').retrySnapshot;

test('bound response accepts a coherent extension only',()=>{
  const read=open([ok(first),ok(done)]);
  assert.equal(read().pending,true);
  assert.equal(read().successes,1);
});
for (const [name,mutate] of Object.entries({
  noIdentity:x=>delete x.identity,
  wrongGroup:x=>x.identity.group='foreign',
  wrongJob:x=>x.identity.jobId='different-job',
  extraField:x=>x.unapproved=true,
  wrongDeadline:x=>x.identity.deadlineMs=999,
  badHistory:x=>x.history.states[0][2]='e'.repeat(64),
  pendingSecond:x=>{x.attempts=2;x.history.states.push([4,10,'c'.repeat(64)])},
  impossibleDue:x=>{x.due=true},
})) test(`bound consumer rejects ${name}`,()=>{
  const invalid=structuredClone(first);mutate(invalid);
  const read=open([ok(first),ok(invalid)]);read();assert.throws(()=>read());
});
test('missing initial identity is rejected instead of rediscovery',()=>{
  const invalid=structuredClone(first);delete invalid.identity;
  const read=open([ok(invalid)]);assert.throws(()=>read());
});
test('unavailable bound probe is rejected',()=>{
  const read=open([ok(first),{status:1}]);read();assert.throws(()=>read());
});

test('duplicate top-level and nested probe keys fail closed',()=>{
  const baseline=JSON.stringify(first);
  for (const raw of [baseline.replace('"attempts":1','"attempts":9,"attempts":1'),
    baseline.replace('"group":"demo"','"group":"foreign","group":"demo"'),
    baseline.replace('"group":"demo"','"gr\\u006fup":"foreign","group":"demo"')]) {
    const read=open([ok(first),{status:0,stdout:raw}]);read();assert.throws(()=>read(),/invalid retry diagnostic JSON/);
  }
});
test('observation clock regression fails closed even when fields are coherent',()=>{
  const later=structuredClone(first);later.observedMs=899;
  const read=open([ok(first),ok(later)]);read();assert.throws(()=>read(),/clock regressed/);
});

test('first sample must precede a pending retry and removal cannot be seen early',()=>{
  assert.throws(()=>open([ok(done)])(),/initial retry observation/);
  const removed=structuredClone(first);removed.pending=false;removed.history.queue.push([2,0,1000]);
  const read=open([ok(first),ok(removed)]);read();
  assert.throws(()=>read(),/retry removal observed before deadline/);
});

test('admission must precede the first attempt and roster must remain bound',()=>{
  for (const queuedId of [2,3,9]) {
    const bad=structuredClone(first);bad.identity.queuedId=queuedId;
    assert.throws(()=>open([ok(bad)])(),/admission ordering/);
  }
  const changed=structuredClone(first);changed.identity.rosterDigest='2'.repeat(64);
  const read=open([ok(first),ok(changed)]);read();assert.throws(()=>read());
});

test('alarm consumer accepts a bounded aggregate with its own label',()=>{
  const entries=[];
  const alarm=load(()=>ok({alarm_stores:1,rows:1,scheduled_rows:1,scheduled_ms:[1234]}),assert,'synthetic',{log:x=>entries.push(JSON.parse(x))},'job-1').alarmSnapshot;
  alarm('before-stop');assert.deepEqual(entries,[{event:'local-alarm-snapshot',label:'before-stop',alarm_stores:1,rows:1,scheduled_rows:1,scheduled_ms:[1234]}]);
});
test('alarm consumer rejects substituted output and duplicate keys',()=>{
  for (const response of [ok({alarm_stores:0,rows:0,scheduled_rows:0,scheduled_ms:[],label:'synthetic-secret'}),
    ok({alarm_stores:0,rows:0,scheduled_rows:1,scheduled_ms:[]}),
    ok({alarm_stores:0,rows:2,scheduled_rows:2,scheduled_ms:[100,200]}),
    ok({alarm_stores:1,rows:2,scheduled_rows:2,scheduled_ms:[200,100]}),
    {status:0,stdout:'{"alarm_stores":1,"alarm_stores":0,"rows":0,"scheduled_rows":0,"scheduled_ms":[]}'}]) {
    const entries=[];const alarm=load(()=>response,assert,'synthetic',{log:x=>entries.push(x)},'job-1').alarmSnapshot;
    assert.throws(()=>alarm('before-stop'));assert.deepEqual(entries,[]);
  }
});

test('unexpected keys and values do not escape in diagnostics',()=>{
  const bad=structuredClone(first);bad['synthetic-secret-key']='synthetic-secret-value';
  const read=open([ok(first),ok(bad)]);read();
  assert.throws(()=>read(),error=>{assert.doesNotMatch(String(error),/synthetic-secret/);return true});
  const alarm=load(()=>ok({alarm_stores:0,rows:0,scheduled_rows:0,scheduled_ms:[],'synthetic-secret-key':'synthetic-secret-value'}),assert,'synthetic',{log:()=>{}},'job-1').alarmSnapshot;
  assert.throws(()=>alarm('before-stop'),error=>{assert.doesNotMatch(String(error),/synthetic-secret/);return true});
});
