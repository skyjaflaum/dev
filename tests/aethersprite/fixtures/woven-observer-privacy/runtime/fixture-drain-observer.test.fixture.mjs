import {test} from 'node:test';
import assert from 'node:assert/strict';
import {spawnSync} from 'node:child_process';
import {createFixtureDrainObserver} from './fixture-drain-observer.mjs';
function rig() {
  let now=0,tick,cleared=false;
  const observer=createFixtureDrainObserver({clock:()=>now,watchdog:()=>now,interval:fn=>{tick=fn;return {};},clear:()=>{cleared=true;}});
  return {observer,set:value=>{now=value;},tick:()=>tick(),cleared:()=>cleared};
}
test('links publication and receiver in a run without exposing identifiers',()=>{
  const a=rig();a.observer.publication('private-marker');a.set(10);a.observer.receiver('private-marker','request');
  a.set(20);a.observer.receiver('private-marker','response',429);a.set(1000);a.tick();
  const result=a.observer.finish(), publication=result.events.find(e=>e.kind==='work_start'), request=result.events.find(e=>e.event==='request');
  assert.equal(a.cleared(),true);assert.equal(result.complete,false);assert.equal(result.collector_failed,false);
  assert.equal(result.events.at(-1).kind,'gap');assert.equal(publication.delivery_ref,request.ref);
  assert.ok(result.events.every(e=>e.run===result.run));assert.doesNotMatch(JSON.stringify(result),/private-marker/);
  assert.equal(a.observer.publication('private-marker'),null);assert.equal(a.observer.receiver('private-marker','request'),false);assert.equal(a.observer.finish(),null);
  const b=rig();b.observer.publication('private-marker');assert.notEqual(b.observer.finish().events.find(e=>e.kind==='work_start').delivery_ref,publication.delivery_ref);
});
test('fails closed for backward, non-finite, unsafe, frozen and overdue clocks',()=>{
  for(const value of [-1,NaN,Infinity,Number.MAX_SAFE_INTEGER+10]) {
    const a=rig();a.set(value);assert.equal(a.observer.publication('id'),null);assert.equal(a.observer.finish().collector_failed,true);
  }
  for(const value of [0,2001]) {const a=rig();a.set(value);a.tick();assert.equal(a.observer.finish().collector_failed,true);}
});
test('contains throwing clocks, conversions and timer cleanup without leaking markers',()=>{
  let shouldThrow=false,tick;
  const a=createFixtureDrainObserver({clock:()=>{if(shouldThrow)throw Error('private-clock');return 0;},interval:fn=>{tick=fn;return {};},clear:()=>{throw Error('private-clear');}});
  shouldThrow=true;assert.doesNotThrow(()=>tick());assert.equal(a.publication('id'),null);const result=a.finish();
  assert.equal(result.collector_failed,true);assert.doesNotMatch(JSON.stringify(result),/private-clock|private-clear/);
  const b=rig();assert.equal(b.observer.publication({toString(){throw Error('private-id');}}),null);
  assert.equal(b.observer.finish().collector_failed,true);
  const c=createFixtureDrainObserver({clock:()=>{throw Error('private-init');},interval:()=>({}),clear:()=>{}});
  assert.equal(c.finish().collector_failed,true);
  shouldThrow=false;const d=createFixtureDrainObserver({clock:()=>{if(shouldThrow)throw Error('private-finish');return 0;},interval:()=>({}),clear:()=>{}});
  shouldThrow=true;assert.equal(d.finish().collector_failed,true);
});
test('rejects invalid events and inputs without invoking string conversion',()=>{
  const a=rig();assert.equal(a.observer.receiver('id','effect'),false);assert.equal(a.observer.finish().collector_failed,true);
  const b=rig();assert.equal(b.observer.receiver('id','response',NaN),false);assert.equal(b.observer.finish().collector_failed,true);
});
test('sets a failure flag if its bounded memory is exhausted',()=>{
  const a=rig();for(let i=0;i<10001;i++) a.observer.publication('id');
  const result=a.observer.finish();assert.equal(result.collector_failed,true);assert.equal(result.events.length,10000);
});
test('detects missing callbacks and a frozen primary clock at finish',()=>{
  let primary=0,watch=0;
  const options={clock:()=>primary,watchdog:()=>watch,interval:()=>({}),clear:()=>{}};
  const lost=createFixtureDrainObserver(options);primary=10000;watch=10000;assert.equal(lost.finish().collector_failed,true);
  primary=0;watch=0;const frozen=createFixtureDrainObserver(options);watch=100;assert.equal(frozen.finish().collector_failed,true);
});
test('contains throwing option getters and rejected asynchronous hooks',()=>{
  const url=new URL('./fixture-drain-observer.mjs',import.meta.url).href;
  const source=`import {createFixtureDrainObserver as create} from ${JSON.stringify(url)};
    const o={};Object.defineProperty(o,'clock',{get(){throw Error('private-marker')}});
    const cases=[o,{clock:Promise.reject(Error('private-marker'))},{clock:()=>Promise.reject(Error('private-marker'))},
      {watchdog:()=>Promise.reject(Error('private-marker'))},
      {interval:()=>Promise.reject(Error('private-marker'))},
      {interval:()=>({unref:()=>Promise.reject(Error('private-marker'))}),clear:()=>{}},
      {interval:()=>({}),clear:()=>Promise.reject(Error('private-marker'))}];
    for(const input of cases){const result=create(input).finish();if(!result.collector_failed)process.exitCode=2;}
    await new Promise(resolve=>setImmediate(resolve));`;
  const child=spawnSync(process.execPath,['--unhandled-rejections=strict','--input-type=module','-e',source],{encoding:'utf8',timeout:5000});
  assert.equal(child.status,0);assert.doesNotMatch(child.stderr,/private-marker/);assert.doesNotMatch(child.stdout,/private-marker/);
});

test('uses one checked final sample and validates raw readings between ticks',async()=>{
  const clock=()=>{let index=0;return ()=>[0,0,0,1999,3500][index++];};
  const options={interval:()=>1,clear:()=>{}};
  const result=createFixtureDrainObserver({...options,clock:clock(),watchdog:clock()}).finish();
  assert.equal(result.collector_failed,false);
  assert.equal(result.events.at(-1).ms,1999);
  for (const [x,y] of [[100,99],['100',100],[100,'100'],[155,100],[100,155]]) {
    let primary=0,watch=0;
    const observer=createFixtureDrainObserver({...options,clock:()=>primary,watchdog:()=>watch});
    primary=watch=100;observer.publication('first');
    primary=x;watch=y;observer.publication('second');
    primary=watch=125;
    assert.equal(observer.finish().collector_failed,true);
  }
  const frozen=createFixtureDrainObserver({...options,clock:()=>0,watchdog:()=>0});
  await new Promise(resolve=>setTimeout(resolve,80));
  assert.equal(frozen.finish().collector_failed,true);
});
