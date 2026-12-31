// Local diagnostics only. Neither this collector nor its clocks can establish
// complete broker inventory, independent administration or actual timer release.
import {createHash,randomUUID} from 'node:crypto';
import {performance} from 'node:perf_hooks';

export function createFixtureDrainObserver(options={}) {
  const run='run-'+randomUUID(), events=[];
  let clock=()=>performance.now(),watchdog=()=>Number(process.hrtime.bigint()/1000000n),interval=setInterval,clear=clearInterval;
  let start,watchStart,previous=0,previousWatch=0,lastHeartbeat=null,lastHeartbeatWatch=null,closed=false,failed=false,timer=null;
  // Asynchronous hooks do not satisfy this synchronous collector contract.
  // Consume rejections immediately and mark the result incomplete.
  function sync(value) {
    try {
      if(value!==null && (typeof value==='object' || typeof value==='function') && typeof value.then==='function') {
        Promise.resolve(value).catch(()=>{});failed=true;return undefined;
      }
      return value;
    } catch {failed=true;return undefined;}
  }
  try {
    clock=sync(options.clock) ?? clock;watchdog=sync(options.watchdog) ?? watchdog;
    interval=sync(options.interval) ?? interval;clear=sync(options.clear) ?? clear;
    if([clock,watchdog,interval,clear].some(value=>typeof value!=='function')) failed=true;
    if(!failed) {start=sync(clock());watchStart=sync(watchdog());}
    if(!Number.isFinite(start) || !Number.isFinite(watchStart)) failed=true;
  } catch {failed=true;}
  // Bound loss of both injected clocks against actual elapsed time, too.
  // All readings still share this process and are not independent evidence.
  const realStart=process.hrtime.bigint();
  function times() {
    try {
      const primary=sync(clock()),secondary=sync(watchdog());
      if (!Number.isFinite(primary) || !Number.isFinite(secondary)) {failed=true;return null;}
      const t=primary-start,w=secondary-watchStart;
      const real=Number((process.hrtime.bigint()-realStart)/1000000n);
      if(!Number.isFinite(t) || !Number.isFinite(w) || !Number.isSafeInteger(Math.floor(t)) ||
        !Number.isSafeInteger(Math.floor(w)) || t<previous || w<previousWatch ||
        Math.abs(t-w)>50 || Math.min(t,w)+50<real) {failed=true;return null;}
      return {t,w};
    } catch {failed=true;return null;}
  }
  function add(kind,fields={}) {
    if(closed || failed) return false;
    const now=times();if(!now || failed || events.length>=10000) {failed=true;return false;}
    const t=Math.floor(now.t);
    if(kind==='heartbeat' && lastHeartbeat!==null && (t<=lastHeartbeat || t-lastHeartbeat>2000 || now.w<lastHeartbeatWatch || now.w-lastHeartbeatWatch>2000)) {failed=true;return false;}
    if(kind==='gap' && (lastHeartbeat===null || now.t-lastHeartbeat>2000 ||
        now.w-lastHeartbeatWatch>2000)) {failed=true;return false;}
    previous=now.t;previousWatch=now.w;
    if(kind==='heartbeat') {lastHeartbeat=t;lastHeartbeatWatch=now.w;}
    events.push({seq:events.length+1,run,ms:t,kind,...fields});return true;
  }
  function reference(value) {
    if(typeof value!=='string' || value.length===0 || value.length>128) {failed=true;return null;}
    try {return createHash('sha256').update(run+'\0delivery\0'+value).digest('hex');}
    catch {failed=true;return null;}
  }
  add('begin');add('heartbeat');
  if(!failed) {
    try {timer=sync(interval(()=>add('heartbeat'),1000));if(timer?.unref) sync(timer.unref());}
    catch {failed=true;}
  }
  return {
    publication(id) {
      if(closed || failed) return null;
      try {
        const delivery_ref=reference(id);if(!delivery_ref)return null;
        const ref=createHash('sha256').update(run+'\0work\0'+randomUUID()).digest('hex');
        return add('work_start',{source:'queue',ref,delivery_ref}) ? ref : null;
      } catch {failed=true;return null;}
    },
    receiver(id,event,status) {
      if(closed || failed) return false;
      if(!['request','response'].includes(event)) {failed=true;return false;}
      const ref=reference(id);if(!ref)return false;
      if(event==='response' && (!Number.isInteger(status) || status<100 || status>599)) {failed=true;return false;}
      return add('receiver',event==='response'?{ref,event,status}:{ref,event});
    },
    finish() {
      if(closed) return null;
      try {if(timer!==null && timer!==undefined) sync(clear(timer));} catch {failed=true;}
      // Validate the exact sample appended as the final event.
      add('gap');closed=true;
      return {version:2,run,scope:'partial-local-fixture',complete:false,collector_failed:failed,
        limitations:['broker-work-inventory-unavailable','receiver-effects-not-independent','timer-release-unverified'],events};
    },
  };
}
