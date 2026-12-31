// Compares one synthetic run with a separately supplied complete observation manifest.
// A matching manifest is not an independently held effect journal or a gate.
import {readFile} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import assert from 'node:assert/strict';

// Detect duplicate JSON object keys without reproducing untrusted values in errors.
function parseUnique(line) {
  const objects=[];
  for(let i=0;i<line.length;i++) {
    if(line[i]==='"') {
      const start=i++;
      while(i<line.length && line[i]!=='"') { if(line[i]==='\\') i++; i++; }
      if(i>=line.length) throw Error();
      let j=i+1; while(/\s/.test(line[j] ?? '') && j<line.length) j++;
      if(objects.length && line[j]===':') {
        const key=JSON.parse(line.slice(start,i+1));
        const keys=objects.at(-1);
        if(keys.has(key)) throw Error();
        keys.add(key);
      }
    } else if(line[i]==='{') objects.push(new Set());
    else if(line[i]==='}') objects.pop();
  }
  return JSON.parse(line);
}

async function main() {
  const [file,tenjin,aethersprite,manifestFile,manifestDigest]=process.argv.slice(2);
  assert.equal(process.argv.length,7);
  assert.ok(/^[0-9a-f]{40}$/.test(tenjin??'') && /^[0-9a-f]{40}$/.test(aethersprite??''));
  assert.ok(/^[0-9a-f]{64}$/.test(manifestDigest??''));
  const manifest=await readFile(manifestFile,'utf8');
  assert.equal(createHash('sha256').update(manifest).digest('hex'),manifestDigest);
  const expected=parseUnique(manifest);
  assert.deepEqual(Object.keys(expected).sort(),['aethersprite','events','tenjin','version']);
  assert.equal(expected.version,1); assert.equal(expected.tenjin,tenjin); assert.equal(expected.aethersprite,aethersprite);
  // This checker targets the versioned 47-event T05 fixture profile only.
  assert.ok(Array.isArray(expected.events) && expected.events.length===47);
  const log=await readFile(file,'utf8');
  const lines=log.split('\n');
  // Structured records are canonical JSON lines, never indented.
  assert.ok(!lines.some(line=>/^\s+[\[{]/.test(line)));
  // This framed profile uses JSON objects only at column zero; prefixed or
  // array-wrapped structures are not admissible evidence.
  assert.ok(!lines.some(line=>!line.startsWith('{') && /[\[{]/.test(line)));
  assert.ok(!lines.some(line=>/^\s*not\s+ok\b/i.test(line)));
  const aetherLines=lines.filter(line=>line.includes('Aethersprite revision '));
  assert.deepEqual(aetherLines,['Aethersprite revision '+aethersprite]);
  assert.equal(lines[0],aetherLines[0]);
  assert.ok(!/^\s*(?:(?:FAIL(?:ED|URE)?|ERROR)\b|AssertionError\b|Traceback\b)/im.test(log));
  const headers=lines.filter(line=>line.includes('Tenjin revision '));
  assert.deepEqual(headers,['Tenjin revision '+tenjin]);
  const start=lines.indexOf(headers[0]);
  assert.ok(start>0);
  const section=lines.slice(start+1).join('\n');
  const sectionLines=section.split('\n');
  const skip='SKIP replay fixture by explicit local setting';
  const pass='PASS persisted wall-clock retry deadlines, three-send budget, denied permit and early hint uncharged, one exhausted receipt and rejected late DLQ mark';
  assert.equal(sectionLines.filter(line=>line===skip).length,1);
  assert.equal(sectionLines.filter(line=>line===pass).length,1);
  assert.ok(log.split('\n').filter(line=>/\breplay\b/i.test(line) && !line.startsWith('{')).every(line=>line===skip));
  assert.ok(!log.split('\n').some(line=>!line.startsWith('{') && /(?:\bFAIL(?:ED|URE)?\b|\bERROR\b|AssertionError|Traceback|local_transport_observation|local_retry_timing|local_early_wakeup)/i.test(line)));
  for(const line of lines) if(line.startsWith('{')) {
    const record=parseUnique(line);
    assert.ok(record && typeof record==='object' && !Array.isArray(record));
    const inspect=(value, depth=0)=>{
      if (!value || typeof value!=='object') return;
      if (Array.isArray(value)) { for(const item of value) inspect(item,depth+1); return; }
      if (typeof value.status==='string') assert.ok(!/^(fail|failed|failure|error)$/i.test(value.status.trim()));
      if (value.replay===true) assert.fail();
      if (typeof value.replay==='string') assert.ok(!/^(enabled|performed|true)$/i.test(value.replay.trim()));
      if (Object.hasOwn(value,'event')) assert.equal(typeof value.event,'string');
      if (typeof value.event==='string') {
        assert.ok(!/replay/i.test(value.event));
        if (/^local_(transport_observation|retry_timing|early_wakeup)$/.test(value.event)) assert.equal(depth,0);
      }
      for (const item of Object.values(value)) inspect(item,depth+1);
    };
    inspect(record);
    if (/^local_(transport_observation|retry_timing|early_wakeup)$/.test(record.event??'')) assert.ok(lines.indexOf(line)>start);
  }
  const events=[],timings=[],early=[];
  for(const line of section.split('\n')) {
    if(!line.startsWith('{')) continue;
    const event=parseUnique(line);
    assert.ok(event && typeof event==='object' && !Array.isArray(event));
    assert.ok(event.status!=='failed' && event.status!=='error');
    if(event.event==='local_retry_timing') {timings.push(event);continue;}
    if(event.event==='local_early_wakeup') {early.push(event);continue;}
    if(event?.event!=='local_transport_observation') continue;
    const keys=['delivery_ref','event','operation','outcome','role','version','utc_ms','attempt'];
    if(event.role==='receiver') keys.push('channel');
    assert.deepEqual(Object.keys(event).sort(),keys.sort());
    assert.equal(event.version,1);
    assert.ok(Number.isSafeInteger(event.utc_ms) && event.utc_ms>0);
    assert.ok(typeof event.delivery_ref==='string' && /^[0-9a-f]{64}$/.test(event.delivery_ref));
    assert.ok(Number.isSafeInteger(event.attempt) && event.attempt>0);
    assert.ok(typeof event.role==='string' && typeof event.operation==='string' && typeof event.outcome==='string');
    const allowed={tenjin:{permit:['allowed','denied','unavailable'],projection:['pending','success','failed','exhausted']},
      aethersprite:{permit:['allowed'],reservation:['authorized'],settlement:['success','pending','ambiguous','failed','exhausted']},
      receiver:{receive:['received']}};
    assert.ok(allowed[event.role]?.[event.operation]?.includes(event.outcome));
    if(event.role==='receiver') assert.ok(['signed','unsigned'].includes(event.channel));
    const {utc_ms,...rest}=event; events.push({utc_ms,record:rest});
  }
  assert.equal(events.length,expected.events.length);
  assert.ok(events.at(-1).utc_ms>events[0].utc_ms);
  for(let i=0;i<events.length;i++) {
    assert.deepEqual(events[i].record,expected.events[i]);
    if(i>0) assert.ok(events[i].utc_ms>=events[i-1].utc_ms);
  }
  assert.equal(timings.length,3); assert.equal(early.length,2);
  for(let i=0;i<3;i++) {
    const t=timings[i];
    assert.deepEqual(Object.keys(t).sort(),['attempt','delivery_ref','due_at','event','prior_recorded_at','received_at_ms','retry_delay','send_count'].sort());
    assert.ok(typeof t.delivery_ref==='string' && /^[0-9a-f]{64}$/.test(t.delivery_ref));
    assert.ok(['attempt','due_at','prior_recorded_at','received_at_ms','retry_delay','send_count'].every(k=>Number.isSafeInteger(t[k]) && t[k]>0));
    assert.equal(t.send_count,i+1); assert.equal(t.due_at,t.prior_recorded_at+t.retry_delay);
    // Pinned profile: staged no-send denial is 1s, first 503 is 5s,
    // and second 503 is 5–6s under the local retry policy.
    assert.ok(i===0 ? t.retry_delay===1 : i===1 ? t.retry_delay===5 : [5,6].includes(t.retry_delay));
    assert.ok(t.received_at_ms>=t.due_at*1000);
    const authorizations=events.filter(({record})=>record.delivery_ref===t.delivery_ref && record.attempt===t.attempt &&
      ((record.role==='tenjin' && record.operation==='permit') ||
       (record.role==='aethersprite' && ['permit','reservation'].includes(record.operation))));
    assert.equal(authorizations.length,3);
    assert.ok(authorizations.every(({utc_ms})=>utc_ms>=t.due_at*1000 && utc_ms<=t.received_at_ms));
    assert.ok(events.some(({record,utc_ms})=>record.role==='receiver' && record.delivery_ref===t.delivery_ref && record.attempt===t.attempt && utc_ms===t.received_at_ms));
    const settlements=events.filter(({record})=>record.role==='aethersprite' && record.operation==='settlement' && record.delivery_ref===t.delivery_ref && record.attempt===t.attempt);
    assert.equal(settlements.length,1);
    assert.equal(settlements[0].record.outcome,i===2?'exhausted':'pending');
    if(i>0) {
      assert.equal(t.delivery_ref,timings[0].delivery_ref); assert.ok(t.attempt>timings[i-1].attempt);
      // The pinned fixture's 503 receiver response specifies Retry-After: 5.
      // This static expectation is not an independent response receipt.
      assert.ok(t.retry_delay>=5);
      const e=early[i-1];
      assert.deepEqual(Object.keys(e).sort(),['authorized_sends','delivery_ref','due_at','epoch','event','observed_at_ms','tag'].sort());
      assert.equal(e.delivery_ref,t.delivery_ref); assert.equal(e.due_at,t.due_at); assert.equal(e.tag,'early-'+(i+1));
      assert.equal(e.authorized_sends,i); assert.equal(e.epoch,timings[i-1].attempt);
      const previous=events.filter(({record})=>record.role==='aethersprite' && record.operation==='settlement' && record.delivery_ref===t.delivery_ref && record.attempt===timings[i-1].attempt);
      assert.equal(previous.length,1);
      const priorReceives=events.filter(({record})=>record.role==='receiver' && record.operation==='receive' && record.delivery_ref===t.delivery_ref && record.attempt===timings[i-1].attempt);
      assert.equal(priorReceives.length,1);
      // A settlement cannot precede the response it classifies.
      assert.ok(t.prior_recorded_at>=Math.floor(priorReceives[0].utc_ms/1000));
      // The receipt's SQL timestamp is chosen before the later log write;
      // they can legitimately land on opposite sides of a second boundary.
      assert.ok(t.prior_recorded_at*1000<=previous[0].utc_ms);
      assert.ok(t.due_at>timings[i-1].due_at);
      assert.ok(Number.isSafeInteger(e.observed_at_ms) && e.observed_at_ms>=previous[0].utc_ms && e.observed_at_ms<e.due_at*1000);
    }
  }
  const passIndex=lines.indexOf(pass);
  assert.ok(passIndex>start);
  for (const event of [...timings,...early]) {
    const lineIndex=lines.findIndex(line=>line.startsWith('{') && (()=>{ try {const x=parseUnique(line); return x.event===event.event && x.delivery_ref===event.delivery_ref && (event.event==='local_retry_timing' ? x.attempt===event.attempt : x.tag===event.tag);} catch {return false;} })());
    assert.ok(lineIndex>start && lineIndex<passIndex);
    if(event.event==='local_retry_timing') {
      const receiveIndex=lines.findIndex(line=>line.startsWith('{') && (()=>{try {const x=parseUnique(line); return x.event==='local_transport_observation' && x.role==='receiver' && x.operation==='receive' && x.delivery_ref===event.delivery_ref && x.attempt===event.attempt;} catch{return false;}})());
      assert.ok(receiveIndex>start && receiveIndex<lineIndex);
    }
  }
  for (const line of lines) {
    if (!line.startsWith('{')) continue;
    const record=parseUnique(line);
    if (record.event==='local_transport_observation' && record.delivery_ref===timings[0].delivery_ref &&
        ['receiver','aethersprite'].includes(record.role)) assert.ok(lines.indexOf(line)<passIndex);
  }
  const successful=new Map();
  for(const {record:e} of events) {
    const key=e.delivery_ref+':'+e.attempt;
    if(!successful.has(key))successful.set(key,[]);
    successful.get(key).push(e);
  }
  const pattern=['tenjin:permit:allowed','aethersprite:permit:allowed','aethersprite:reservation:authorized',
    'receiver:receive:received','aethersprite:settlement:success','tenjin:projection:success'];
  const complete=[...successful.values()].filter(rows=>rows.length===pattern.length &&
    rows.every((x,i)=>`${x.role}:${x.operation}:${x.outcome}`===pattern[i]));
  assert.ok(complete.some(a=>a[3].channel==='signed' && complete.some(b=>b[3].channel==='unsigned' && a[0].delivery_ref!==b[0].delivery_ref)));
  console.log(JSON.stringify({event:'local_transport_join_check',tenjin,aethersprite,joinedAttempts:complete.length,
    receiverAttemptJoinPresent:true,receiverAttemptProven:false,independentManifestRequired:true,replaySkipped:true}));
}
main().catch(()=>{console.error('FAIL local evidence validation');process.exitCode=1;});
