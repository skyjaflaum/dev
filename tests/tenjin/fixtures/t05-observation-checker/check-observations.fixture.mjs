import {test} from 'node:test';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {mkdtempSync,writeFileSync,rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {spawnSync} from 'node:child_process';

test('complete pinned fixture checker rejects malformed evidence without leaking',()=>{
  const dir=mkdtempSync(join(tmpdir(),'tenjin-obs-check-'));
  const tenjin='b'.repeat(40),aethersprite='d'.repeat(40),file=join(dir,'fixture.log'),manifest=join(dir,'manifest.json');
  const event=(id,role,operation,outcome,attempt=1,channel)=>({event:'local_transport_observation',version:1,utc_ms:1700000000000,role,operation,outcome,delivery_ref:id,attempt,...(channel?{channel}:{})});
  const records=(id,channel)=>[event(id,'tenjin','permit','allowed'),event(id,'aethersprite','permit','allowed'),
    event(id,'aethersprite','reservation','authorized'),event(id,'receiver','receive','received',1,channel),
    event(id,'aethersprite','settlement','success'),event(id,'tenjin','projection','success')];
  const original=[...records('a'.repeat(64),'signed'),...records('c'.repeat(64),'unsigned')];
  for(let i=0;i<20;i++)original.push(event(i.toString(16).padStart(64,'0'),'tenjin','permit','denied'));
  for(let i=2;i<=4;i++)for(const [role,operation,outcome] of [['tenjin','permit','allowed'],['aethersprite','permit','allowed'],['aethersprite','reservation','authorized'],['receiver','receive','received'],['aethersprite','settlement',i===4?'exhausted':'pending']]) original.push(event('f'.repeat(64),role,operation,outcome,i,role==='receiver'?'unsigned':undefined));
  assert.equal(original.length,47);
  original.forEach((row,i)=>{row.utc_ms+=i+(i>=32?Math.floor((i-32)/5)*6000:0);});
  const timing=[2,3,4].map((attempt,i)=>{const prior=i===0?1699999999:Math.floor(original.find(x=>x.role==='aethersprite' && x.operation==='settlement' && x.delivery_ref==='f'.repeat(64) && x.attempt===attempt-1).utc_ms/1000); return {event:'local_retry_timing',delivery_ref:'f'.repeat(64),attempt,prior_recorded_at:prior,retry_delay:i===0?1:5,due_at:prior+(i===0?1:5),received_at_ms:original.find(x=>x.role==='receiver' && x.delivery_ref==='f'.repeat(64) && x.attempt===attempt).utc_ms,send_count:i+1};});
  const early=[2,3].map((n,i)=>({event:'local_early_wakeup',delivery_ref:'f'.repeat(64),tag:'early-'+n,due_at:timing[i+1].due_at,observed_at_ms:original.find(x=>x.role==='aethersprite' && x.operation==='settlement' && x.delivery_ref==='f'.repeat(64) && x.attempt===i+2).utc_ms+1,authorized_sends:i+1,epoch:i+2}));
  const pass='PASS persisted wall-clock retry deadlines, three-send budget, denied permit and early hint uncharged, one exhausted receipt and rejected late DLQ mark';
  const manifestText=JSON.stringify({version:1,tenjin,aethersprite,events:original.map(({utc_ms,...x})=>x)});
  const run=(rows,extra='',options={})=>{
    const data=options.manifest??manifestText;writeFileSync(manifest,data);
    const digest=createHash('sha256').update(data).digest('hex');
    const start='Aethersprite revision '+aethersprite+'\nTenjin revision '+tenjin+'\nSKIP replay fixture by explicit local setting\n';
    const allTimings=[...(options.timing??timing),...(options.early??early)];
    const late=options.lateTiming ? allTimings.splice(2,1) : [];
    writeFileSync(file,(options.prefix??'')+start+(options.earlyRecord?JSON.stringify(allTimings.shift())+'\n':'')+rows.map(x=>typeof x==='string'?x:JSON.stringify(x)).join('\n')+'\n'+(options.noTiming?'':allTimings.map(JSON.stringify).join('\n')+'\n')+(options.fakePass?'NOT ':'')+pass+'\n'+late.map(JSON.stringify).join('\n')+'\n'+extra);
    const result=spawnSync(process.execPath,[new URL('./check-observations.mjs',import.meta.url).pathname,file,tenjin,aethersprite,manifest,options.digest??digest],{encoding:'utf8'});
    assert.doesNotMatch(result.stderr,/SECRET_MARKER/);
    if(result.status===0) {const report=JSON.parse(result.stdout);assert.equal(report.receiverAttemptJoinPresent,true);assert.equal(report.receiverAttemptProven,false);}
    return result.status;
  };
  try {
    assert.equal(run(original),0);
    const boundaryRows=original.map(x=>x.role==='aethersprite' && x.operation==='settlement' && x.delivery_ref==='f'.repeat(64) && x.attempt===2?{...x,utc_ms:x.utc_ms+1000}:x);
    const boundaryEarly=structuredClone(early);boundaryEarly[0].observed_at_ms+=1000;
    assert.equal(run(boundaryRows,'',{early:boundaryEarly}),0);
    const long=structuredClone(timing);long[0].retry_delay=12;long[0].prior_recorded_at=long[0].due_at-12;
    assert.notEqual(run(original,'',{timing:long}),0);
    const short=structuredClone(timing); short[1].retry_delay=1; short[1].due_at=short[1].prior_recorded_at+1;
    const shortEarly=structuredClone(early);shortEarly[0].due_at=short[1].due_at;
    assert.notEqual(run(original,'',{timing:short,early:shortEarly}),0);
    const backdated=structuredClone(timing);backdated[1].prior_recorded_at-=4;backdated[1].due_at=backdated[1].prior_recorded_at+5;
    const backdatedEarly=structuredClone(early);backdatedEarly[0].due_at=backdated[1].due_at;
    assert.notEqual(run(original,'',{timing:backdated,early:backdatedEarly}),0);
    const premature=original.map(x=>x.delivery_ref==='f'.repeat(64) && x.attempt===3 && ['permit','reservation'].includes(x.operation)?{...x,utc_ms:early[0].observed_at_ms-1}:x);
    assert.notEqual(run(premature),0);
    const mutations=[original.slice(1),[...original,original[3]],[...original].reverse(),
      original.map((x,i)=>i===3?{...x,attempt:2}:x),original.map((x,i)=>i===3?{...x,delivery_ref:'e'.repeat(64)}:x),
      original.map((x,i)=>i===2?{...x,outcome:'failed'}:x),original.map((x,i)=>i===0?{...x,token:'SECRET_MARKER'}:x),
      original.map((x,i)=>i===5?{...x,utc_ms:0}:x),original.map((x,i)=>i===3?{...x,channel:'signed',role:'tenjin'}:x),
      original.map(x=>x.delivery_ref==='f'.repeat(64) && x.operation==='settlement' && x.attempt===4?{...x,outcome:'pending'}:x),
      [...original,event('e'.repeat(64),'receiver','receive','received',1,'unsigned')],
      original.map((x,i)=>i===0?JSON.stringify(x).replace('"version":1','"version":1,"version":2'):x)];
    for(const rows of mutations)assert.notEqual(run(rows),0);
    for(const extra of ['FAILED SECRET_MARKER','FAIL SECRET_MARKER','AssertionError: SECRET_MARKER',' '+JSON.stringify(original[0]),'[info] '+JSON.stringify(original[0]),JSON.stringify([original[0]]),'PASS replay performed','[worker] ERROR SECRET_MARKER','{"status":"failed"}','{"status":"FAILED"}','{"status":"FAILURE"}','{"status":" FAIL "}','{"replay":"enabled"}',JSON.stringify({wrapper:original[0]}),'Tenjin revision '+tenjin])assert.notEqual(run(original,extra),0);
    for (const extra of ['[fixture] '+JSON.stringify(original[0]).replace('_observation','_observ\\u0061tion'), '['+JSON.stringify(original[0]).replace('_observation','_observ\\u0061tion')+']', '{\"status\":\" failed \"}', '{\"replay\":\" enabled \"}', 'not ok 1 - failed']) assert.notEqual(run(original,extra),0);
    assert.notEqual(run(original,'',{earlyRecord:true}),0);assert.notEqual(run(original,'',{noTiming:true}),0);assert.notEqual(run(original,'',{lateTiming:true}),0);assert.notEqual(run(original,'',{fakePass:true}),0);
    assert.notEqual(run(original,'',{prefix:'FAIL SECRET_MARKER\n'}),0);
    assert.notEqual(run(original,'',{digest:'0'.repeat(64)}),0);
    assert.notEqual(run(original.map(x=>({...x,utc_ms:1700000000000}))),0);
    const changed=original.map((x,i)=>i===12?{...x,role:['tenjin']}:x);
    assert.notEqual(run(changed,'',{manifest:JSON.stringify({version:1,tenjin,aethersprite,events:changed.map(({utc_ms,...x})=>x)})}),0);
    assert.notEqual(run(original.slice(0,12),'',{manifest:JSON.stringify({version:1,tenjin,aethersprite,events:original.slice(0,12).map(({utc_ms,...x})=>x)})}),0);
  } finally {rmSync(dir,{recursive:true,force:true});}
});
