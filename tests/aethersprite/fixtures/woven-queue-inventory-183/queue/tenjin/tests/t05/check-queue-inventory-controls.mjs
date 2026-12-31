// Exercise the checker against an actual supplied, digest-pinned local run.
// Recompute hashes for structural negatives to test more than byte integrity.
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {readFileSync} from 'node:fs';
import {checkQueueInventory} from './check-queue-inventory.mjs';

const [path,sha256,aethersprite,tenjin]=process.argv.slice(2);
const raw=readFileSync(path);
const expected={sha256,aethersprite,tenjin};
const result=checkQueueInventory(raw,expected);
const hash=b=>createHash('sha256').update(b).digest('hex');
const original=JSON.parse(raw);
const rejected=[];
function reject(name,bytes,anchor={...expected,sha256:hash(bytes)}) {
  assert.throws(()=>checkQueueInventory(bytes,anchor),/^Error: local queue inventory rejected$/,name);
  rejected.push(name);
}
function change(name,mutate) {
  const journal=structuredClone(original);
  mutate(journal.events);
  journal.events.forEach((e,i)=>e.seq=i+1);
  reject(name,Buffer.from(JSON.stringify(journal)));
}
reject('stale journal',Buffer.concat([raw,Buffer.from(' ')]),expected);
reject('wrong sender pin',raw,{...expected,aethersprite:'0'.repeat(40)});
reject('wrong consumer pin',raw,{...expected,tenjin:'0'.repeat(40)});
reject('duplicate keys',Buffer.from(raw.toString().replace('{"manifest":','{"manifest":0,"manifest":')));
reject('interrupted write',raw.subarray(0,-5));
for (const {seq,kind} of original.events) {
  if (kind==='sample') continue;
  change('missing '+kind+' '+seq,events=>events.splice(seq-1,1));
}
const row=(events,kind)=>events.find(e=>e.kind===kind);
change('late new work',events=>events.splice(-2,0,{...row(events,'publish'),ms:events.at(-2).ms}));
change('extra receiver effect',events=>events.splice(row(events,'effect').seq,0,{...row(events,'effect')}));
change('cross-attempt effect',events=>row(events,'effect').attempt=1);
change('cross-delivery request',events=>row(events,'request').broker=events.findLast(e=>e.kind==='start').broker);
change('retry changed broker ID',events=>events.filter(e=>e.kind==='start')[1].broker='a'.repeat(64));
change('retry reported as ack',events=>row(events,'broker').acked=1);
change('ack without matching broker',events=>events.findLast(e=>e.kind==='broker').acked=0);
change('delay removed',events=>row(events,'publish').delay_ms=0);
change('delayed backlog hidden',events=>{
  const first=row(events,'accepted'),last=row(events,'start');
  events.splice(first.seq,last.seq-first.seq-1);
});
change('inflight backlog hidden',events=>{
  const first=row(events,'effect'),last=row(events,'response');
  events.splice(first.seq,last.seq-first.seq-1);
});
change('incomplete samples',events=>{
  const begin=row(events,'quiet_start').seq;
  events.splice(begin,events.slice(begin).findIndex(e=>e.kind==='readback'));
});
change('clock reversal',events=>row(events,'effect').ms=0);
change('bad final age',events=>events.at(-1).ms+=2001);
change('busy final sample',events=>events.findLast(e=>e.kind==='sample').backlog=1);
change('extra fields',events=>row(events,'sample').raw='private-marker');
change('false resolution',events=>events.findLast(e=>e.kind==='readback').outcome='success');
change('second reservation',events=>row(events,'readback').reservations=2);
change('projected despite uncertainty',events=>row(events,'readback').transport_epoch=1);
change('second effect',events=>events.findLast(e=>e.kind==='readback').effects=2);
change('gap',events=>row(events,'quiet_start').kind='gap');
change('short observation',events=>{
  const begin=row(events,'quiet_start');
  const final=events.find(e=>e.kind==='readback' && e.seq>begin.seq);
  const cut=final.ms-begin.ms-29999;
  for (const e of events.slice(final.seq-1)) {
    e.ms-=cut;
    if(e.kind==='sample') e.from-=cut;
  }
  const start=events.findIndex(e=>e.kind==='sample' && e.ms>=final.ms && e.seq<final.seq);
  if(start>=0) events.splice(start,final.seq-1-start);
});
console.log(JSON.stringify({result,rejected:rejected.length,controls:rejected}));
