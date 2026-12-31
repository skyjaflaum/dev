import { observed, dispatchOutcome, repairScanObservation, durableObservation, safeInfo, safeWarn } from './observability.mjs';
import { withOrigin, withMlflow } from './database.mjs';
import { dispatch } from './dispatch.mjs';
import { dispatchMlflow } from './mlflow-dispatch.mjs';

const canonicalAttempt = /^[1-9][0-9]{0,18}$/;
const scanLimit = 4;
const hintGrace = 30_000;

export async function acknowledgeMlflow(message, receiptOrGetter, id, result, ctx) {
  message.ack();
  if (receiptOrGetter) {
    try {
      let timer;
      const observed=Promise.race([
        Promise.resolve().then(()=>{
          const receipt=typeof receiptOrGetter==='function'?receiptOrGetter():receiptOrGetter;
          if (!receipt) return;
          return receipt.fetch('https://receipt.example.invalid/', {
            method:'POST',body:JSON.stringify({id,outcome:result.outcome,terminal:result.terminal===true}),signal:AbortSignal.timeout(250),
          });
        }).catch(()=>{}),
        new Promise(resolve=>{timer=setTimeout(resolve,250);}),
      ]).finally(()=>clearTimeout(timer));
      ctx?.waitUntil(observed);
    } catch {
      // A fixture observer cannot reverse an acknowledgement or request retry.
    }
  }
}

function dispatchAttempt(id, env) {
  return withOrigin(env.ORIGIN, async (store) => {
    const attempt = await store.claim(id);
    if (!attempt) return;
    durableObservation('dispatch', 'claim', 'claimed', attempt.observation_ref);
    const result = await dispatch({
      attempt, store, clock: Date.now, receiverService: env.RECEIVER, signerService: env.SIGNER,
      receiverUrl: env.RECEIVER_URL, signerUrl: env.SIGNER_URL, signerToken: env.SIGNER_TOKEN,
      scope: env.SIGNING_SCOPE,
    });
    durableObservation('dispatch', 'dispatch_result', dispatchOutcome(result.outcome), attempt.observation_ref);
    if (typeof result.settled === 'boolean') {
      durableObservation('dispatch', 'settlement', result.settled ? 'committed' : 'stale', attempt.observation_ref);
    }
    safeInfo('aethersprite_dispatch', {outcome: dispatchOutcome(result.outcome), settled: result.settled === true});
  });
}

export function observeFixtureQueue(env,id,tag,outcome) {
  if (env.MLFLOW_LOCAL_FIXTURE !== '1' || typeof id !== 'string' || !/^[0-9a-f]{64}$/.test(id) ||
      typeof tag !== 'string' || !/^early-[23]$/.test(tag) || outcome !== 'pending') return Promise.resolve();
  let timer;
  const bounded=new Promise(resolve=>{timer=setTimeout(resolve,250);});
  const sink=Promise.resolve().then(() => env.MLFLOW_QUEUE_OBSERVE.fetch('https://receipt.example.invalid/', {
    method:'POST',body:JSON.stringify({id,tag,outcome}),signal:AbortSignal.timeout(250),
  })).catch(() => {});
  return Promise.race([sink,bounded]).finally(()=>clearTimeout(timer));
}

export async function completeFixtureMessage(message,env,ctx,id,result) {
  // The bounded observer is optional and never determines ack or retry.
  try { ctx?.waitUntil(observeFixtureQueue(env,id,message.body.fixtureObservation,result.outcome)); } catch { /* optional */ }
  if ((result.terminal && ['success','failed','exhausted','uncertain'].includes(result.outcome)) ||
      (result.settled && ['success','failed','pending','exhausted','uncertain'].includes(result.outcome))) {
    await acknowledgeMlflow(message,()=>env.MLFLOW_ACK_RECEIPT,id,result,ctx);
  } else message.retry();
}

export default {
  queue: observed('dispatch', 'queue', async (batch, env, ctx) => {
    for (const message of batch.messages) {
      if (env.MLFLOW_LOCAL_FIXTURE === '1' && typeof message.body?.mlflowDeliveryId === 'string' && /^[a-zA-Z0-9_-]{1,128}$/.test(message.body.mlflowDeliveryId)) {
        const id = message.body.mlflowDeliveryId;
        let result;
        try {
          result = await withMlflow(env.ORIGIN,async store => {
            const now = Math.floor(Date.now()/1000);
            const attempt = await store.claim(env.MLFLOW_SCOPE,id,now,now+30);
            if (!attempt) return {outcome:(await store.get(env.MLFLOW_SCOPE,id))?.outcome, terminal:true};
            return dispatchMlflow({store,attempt,env,clock:Date.now});
          });
        } catch { message.retry(); continue; }
        // Once a disposition is attempted, an exception is ambiguous: do not
        // issue a contradictory second disposition.
        await completeFixtureMessage(message,env,ctx,id,result);
        continue;
      }
      const id = message.body?.attemptId;
      if (typeof id !== 'string' || !canonicalAttempt.test(id) || BigInt(id) > 9223372036854775807n) {
        message.ack();
        continue;
      }
      try {
        await dispatchAttempt(id, env);
        message.ack();
      } catch {
        message.retry();
      }
    }
  }),
  scheduled: observed('repair', 'scheduled', async (_controller, env) => {
    if (env.MLFLOW_LOCAL_FIXTURE === '1') {
      const now = Math.floor(Date.now()/1000);
      const scanStarted = Date.now();
      const due = await withMlflow(env.ORIGIN,store=>store.due(env.MLFLOW_SCOPE,now,scanLimit));
      repairScanObservation('mlflow', due.length, scanStarted);
      for (const row of due) {
        try { await env.HINTS.send({mlflowDeliveryId:row.id}); }
        catch {
          await withMlflow(env.ORIGIN,store=>store.releaseHint(env.MLFLOW_SCOPE,row.id,now));
          safeWarn('mlflow_hint_unconfirmed');
        }
      }
    }
    const scanStarted = Date.now();
    const candidates = await withOrigin(env.ORIGIN, (store) => store.repairCandidates(scanLimit));
    repairScanObservation('ordinary', candidates.length, scanStarted);
    for (const {id, published_at: publishedAt} of candidates) {
      if (publishedAt === null) {
        try {
          await env.HINTS.send({attemptId: id});
          await withOrigin(env.ORIGIN, (store) => store.markPublished(id));
          continue;
        } catch {
          // The committed SQL row remains authoritative during a broker outage.
          safeWarn('aethersprite_hint_unconfirmed');
        }
      } else if (Number(publishedAt) > Date.now() - hintGrace) {
        continue;
      }
      try {
        await dispatchAttempt(id, env);
      } catch {
        safeWarn('aethersprite_repair_unsettled');
      }
    }
  }),
};
