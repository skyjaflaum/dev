// This local binding has no Gateway route. Authorize only the registered model
// fixture profile, with an immutable snapshot and no replay generation.
import {createHash, timingSafeEqual} from 'node:crypto';
import {Buffer} from 'node:buffer';
import {observed,safeInfo} from '../observability.mjs';
import {transportPermitService} from './hook-transport-permit.mjs';

const tokenPattern=/^[A-Za-z0-9_-]{43}$/;

// A timed-out read is unavailable; the signal cannot prove downstream cancellation.
async function localDeadline(ms,work) {
  const started=performance.now(),signal=AbortSignal.timeout(ms);
  let timer,onAbort;
  const expired=new Promise((_,reject)=>{
    const fail=()=>reject(Error('local deadline exceeded'));onAbort=fail;
    if(signal.aborted) fail(); else signal.addEventListener('abort',fail,{once:true});
    timer=setTimeout(fail,ms);
  });
  try {
    const value=await Promise.race([Promise.resolve().then(()=>work(signal)),expired]);
    if(signal.aborted || performance.now()-started>=ms) throw Error('local deadline exceeded');
    return value;
  } finally {clearTimeout(timer);signal.removeEventListener('abort',onAbort);}
}

async function verifyStart(env, scope, id, epoch, receipt) {
  const snapshot=await env.DB.prepare(
    'SELECT event_type,payload,occurred_at FROM hook_event_snapshots WHERE event_id=?'
  ).bind(receipt.event_id).first();
  if (snapshot?.event_type!=='registered_model.created') return false;
  const data=JSON.parse(snapshot.payload);
  if (typeof data?.name!=='string' || Object.keys(data).length!==1) return false;
  const timestamp=Math.floor(Date.parse(snapshot.occurred_at)/1000);
  if (!Number.isSafeInteger(timestamp) || timestamp<=0) return false;
  const wire=JSON.stringify({entity:'registered_model',action:'created',timestamp:snapshot.occurred_at,
    data:{name:data.name,tags:{},description:''}});
  return localDeadline(3000,async signal=>{
  const response=await env.TRANSPORT_START.fetch('https://mlflow-start.example.invalid/check',{
    method:'POST',redirect:'manual',signal,
    headers:{'content-type':'application/json',authorization:'Bearer '+env.TRANSPORT_START_TOKEN},
    body:JSON.stringify({scope,id,epoch,subscriber:receipt.subscription_id,
      revision:receipt.subscription_revision,timestamp,bodySha256:createHash('sha256').update(wire).digest('hex')}),
  });
  if (signal.aborted) throw Error('start verification timed out');
  await response.body?.cancel();
  if (signal.aborted) throw Error('start verification timed out');
  if (response.status>=500) throw Error('start verification unavailable');
  return response.status===204;
  });
}

export default {
  fetch:observed('core','transport_permit',async (request,env)=>{
    if (env.MLFLOW_LOCAL_FIXTURE!=='1') return new Response(null,{status:404});
    if (!env.DB || !env.TRANSPORT_START || !env.MLFLOW_SCOPE ||
        !tokenPattern.test(env.TENJIN_PERMIT_TOKEN ?? '') || !tokenPattern.test(env.TRANSPORT_START_TOKEN ?? '') ||
        timingSafeEqual(Buffer.from(env.TENJIN_PERMIT_TOKEN),Buffer.from(env.TRANSPORT_START_TOKEN))) {
      return new Response(null,{status:503});
    }
    try {
      const observe=env.TENJIN_OBSERVE_LOCAL==='1' ? (id,epoch,status)=>{
        if (!/^[0-9a-f]{64}$/.test(id)) return;
        safeInfo(JSON.stringify({event:'local_transport_observation',version:1,utc_ms:Date.now(),role:'tenjin',
          operation:'permit',outcome:status===204?'allowed':status===403?'denied':'unavailable',
          delivery_ref:id,attempt:epoch}));
      } : undefined;
      return await transportPermitService(env.DB,env.MLFLOW_SCOPE,env.TENJIN_PERMIT_TOKEN,
        (...args)=>verifyStart(env,...args),observe).fetch(request);
    } catch { return new Response(null,{status:503}); }
  }),
};
