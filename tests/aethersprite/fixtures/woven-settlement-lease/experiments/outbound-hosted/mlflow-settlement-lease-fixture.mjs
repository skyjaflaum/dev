import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import pg from 'pg';
import {mlflowStore} from './mlflow-store.mjs';
import {withMlflow} from './database.mjs';
import {setTimeout as delay} from 'node:timers/promises';
if (process.env.TENJIN_R2_LIVE !== '0' || process.env.TENJIN_REPLAY_ENABLED !== '0') throw Error('local-only fixture required');
const url=new URL(process.env.LOCAL_POSTGRES_URL ?? '');
if (url.protocol!=='postgresql:' || url.hostname!=='127.0.0.1' || url.pathname!=='/fixture' || url.search || url.hash) throw Error('disposable loopback fixture database required');
const cfg={connectionString:url.href,statement_timeout:12000};
const writer=new pg.Client(cfg), locker=new pg.Client(cfg), racer=new pg.Client(cfg), reader=new pg.Client({...cfg,options:'-c default_transaction_read_only=on'});
const now=()=>Math.floor(Date.now()/1000);
try {
 await Promise.all([writer.connect(),locker.connect(),racer.connect(),reader.connect()]);
 await writer.query(await readFile(new URL('./mlflow-store.sql',import.meta.url),'utf8'));
 await writer.query("INSERT INTO mlflow_policy(scope,subscriber,revision,enabled,receiver) VALUES ('scope','sub',1,true,'https://mlflow-receiver.example.invalid/fixture')");
 const store=mlflowStore(writer);
 const add=async id=>store.admit('scope',{id,subscriber:'sub',revision:1,body:Buffer.from('{}'),timestamp:now(),sendBudget:3});
 await add('lock-expiry');let t=now();const claim=await store.claim('scope','lock-expiry',t,t+7);
 const started=await store.start('scope','lock-expiry',claim.epoch,t);assert.ok(await store.authorizeSend('scope',started,t));
 await locker.query('BEGIN');await locker.query("SELECT id FROM mlflow_delivery WHERE id='lock-expiry' FOR UPDATE");
 const pending=store.settle('scope','lock-expiry',claim.epoch,t,'success',null,'success');
 let blocked=false;
 for(let i=0;i<30;i++){const {rows:[r]}=await reader.query("SELECT wait_event_type FROM pg_stat_activity WHERE pid=$1",[writer.processID]);if(r?.wait_event_type==='Lock'){blocked=true;break;}await delay(50)}
 assert.equal(blocked,true);
 while(Date.now()<Number(claim.lease_until)*1000+300) await delay(50);
 await locker.query('COMMIT');assert.equal(await pending,false);
 const {rows:[pre]}=await reader.query("SELECT outcome,(SELECT count(*)::int FROM mlflow_attempt_receipt r WHERE r.delivery_id=d.id) receipts FROM mlflow_delivery d WHERE id='lock-expiry'");
 assert.deepEqual(pre,{outcome:'pending',receipts:0});
 const actual=now();assert.equal(await store.claim('scope','lock-expiry',actual,actual+30),null);
 assert.equal((await store.get('scope','lock-expiry')).outcome,'uncertain');
 assert.equal(await store.settle('scope','lock-expiry',claim.epoch,now(),'success',null,'success'),false);
 await add('race-claim');t=now();const race=await store.claim('scope','race-claim',t,t+7);
 const raceStart=await store.start('scope','race-claim',race.epoch,t);assert.ok(await store.authorizeSend('scope',raceStart,t));
 await locker.query('BEGIN');await locker.query("SELECT id FROM mlflow_delivery WHERE id='race-claim' FOR UPDATE");
 const delayed=store.settle('scope','race-claim',race.epoch,t,'success',null,'success');
 let raceBlocked=false;for(let i=0;i<30;i++){const {rows:[r]}=await reader.query("SELECT wait_event_type FROM pg_stat_activity WHERE pid=$1",[writer.processID]);if(r?.wait_event_type==='Lock'){raceBlocked=true;break;}await delay(50)}
 assert.equal(raceBlocked,true);
 while(Date.now()<Number(race.lease_until)*1000+250)await delay(50);
 const racingClaim=mlflowStore(racer).claim('scope','race-claim',now(),now()+30);
 let claimBlocked=false;for(let i=0;i<30;i++){const {rows:[r]}=await reader.query("SELECT wait_event_type FROM pg_stat_activity WHERE pid=$1",[racer.processID]);if(r?.wait_event_type==='Lock'){claimBlocked=true;break;}await delay(50)}
 assert.equal(claimBlocked,true);await locker.query('COMMIT');
 assert.equal(await delayed,false);assert.equal(await racingClaim,null);
 assert.equal((await store.get('scope','race-claim')).outcome,'uncertain');
 // Hold COMMIT after a guarded write passed before expiry. A competing
 // claimant must wait for the transaction and observe the committed outcome.
 await add('late-commit');t=now();const late=await store.claim('scope','late-commit',t,t+7);
 const lateStart=await store.start('scope','late-commit',late.epoch,t);assert.ok(await store.authorizeSend('scope',lateStart,t));
 while(now()<Number(late.lease_until)-2)await delay(40);
 let releaseCommit, reachedCommit;
 const hold=new Promise(resolve=>{releaseCommit=resolve});
 const reached=new Promise(resolve=>{reachedCommit=resolve});
 const holdStore=mlflowStore({async query(sql,args){if(sql==='COMMIT'){reachedCommit();await hold;}return writer.query(sql,args);}});
 const settling=holdStore.settle('scope','late-commit',late.epoch,now(),'success',null,'success');
 await reached;
 while(now()<=Number(late.lease_until))await delay(40);
 const claimant=mlflowStore(racer).claim('scope','late-commit',now(),now()+30);
 let claimantBlocked=false;
 for(let i=0;i<30;i++){const {rows:[r]}=await reader.query('SELECT wait_event_type FROM pg_stat_activity WHERE pid=$1',[racer.processID]);if(r?.wait_event_type==='Lock'){claimantBlocked=true;break;}await delay(50)}
 assert.equal(claimantBlocked,true);releaseCommit();assert.equal(await settling,true);assert.equal(await claimant,null);
 assert.equal((await store.get('scope','late-commit')).outcome,'success');
 assert.equal((await reader.query("SELECT count(*)::int n FROM mlflow_attempt_receipt WHERE delivery_id='late-commit'")).rows[0].n,1);
 assert.equal(await store.settle('scope','late-commit',late.epoch,now(),'success',null,'success'),false);
 // When replacement commits first, the old epoch can never settle.
 await add('replacement-first');t=now();const first=await store.claim('scope','replacement-first',t,t+30);
 await writer.query("UPDATE mlflow_delivery SET lease_until=$1 WHERE id='replacement-first'",[t-1]);
 const replaced=await mlflowStore(racer).claim('scope','replacement-first',t,t+30);
 assert.equal(Number(replaced.epoch),Number(first.epoch)+1);
 assert.equal(await store.settle('scope','replacement-first',first.epoch,t,'success',null,'success'),false);
 assert.equal((await store.get('scope','replacement-first')).outcome,'pending');
 // A stale client clock cannot authorize an expired send.
 await add('expired-send');t=now();const expired=await store.claim('scope','expired-send',t,t+30);
 const expiredStart=await store.start('scope','expired-send',expired.epoch,t);
 await writer.query("UPDATE mlflow_delivery SET lease_until=$1 WHERE id='expired-send'",[t-1]);
 assert.equal(await store.currentStart('scope','expired-send',expired.epoch,t-100),false);
 assert.equal(await store.authorizeSend('scope',expiredStart,t-100),false);
 // Contention on the attempt-start row must fail before authorization; it
 // must not wait through expiry and reserve a send on a stale clock.
 await add('attempt-contention');t=now();const ac=await store.claim('scope','attempt-contention',t,t+30);
 const acStart=await store.start('scope','attempt-contention',ac.epoch,t);
 await locker.query('BEGIN');
 await locker.query("SELECT * FROM mlflow_attempt_start WHERE delivery_id='attempt-contention' AND epoch=$1 FOR UPDATE",[ac.epoch]);
 await assert.rejects(store.authorizeSend('scope',acStart,t),e=>e.code==='55P03');
 const beforeRelease=await reader.query("SELECT send_authorized_at FROM mlflow_attempt_start WHERE delivery_id='attempt-contention' AND epoch=$1",[ac.epoch]);
 assert.equal(beforeRelease.rows[0].send_authorized_at,null);await locker.query('COMMIT');
 assert.equal(await store.authorizeSend('scope',acStart,now()),true);
 assert.equal((await reader.query("SELECT count(*)::int n FROM mlflow_attempt_start WHERE delivery_id='attempt-contention' AND send_authorized_at IS NOT NULL")).rows[0].n,1);
 // A caller far in the future cannot force a still-live claim to expire.
 await add('future-clock');t=now();const current=await store.claim('scope','future-clock',t,t+30);
 assert.ok(current);assert.equal(await mlflowStore(racer).claim('scope','future-clock',t+3600,t+3630),null);
 assert.throws(()=>mlflowStore({totalCount:0,query(){}}),/dedicated client/);
 // Failure before COMMIT rolls back. The authorized attempt remains uncertain.
 await add('unsent-commit');t=now();const noCommit=await store.claim('scope','unsent-commit',t,t+30);
 const noCommitStart=await store.start('scope','unsent-commit',noCommit.epoch,t);assert.ok(await store.authorizeSend('scope',noCommitStart,t));
 const beforeCommit=mlflowStore({async query(sql,args){if(sql==='COMMIT')throw Error('synthetic commit not sent');return writer.query(sql,args);}});
 await assert.rejects(beforeCommit.settle('scope','unsent-commit',noCommit.epoch,t,'success',null,'success'),/synthetic commit not sent/);
 assert.equal((await store.get('scope','unsent-commit')).outcome,'pending');
 assert.equal((await reader.query("SELECT count(*)::int n FROM mlflow_attempt_receipt WHERE delivery_id='unsent-commit'")).rows[0].n,0);
 // A real backend termination must not escape as an unhandled client event.
 // These cuts are before and after an observed authorization reply; they do
 // not simulate loss of the reply itself.
 for(const cut of ['before','after']) {
   const id='terminated-'+cut;await add(id);t=now();const current=await store.claim('scope',id,t,t+30);
   const started=await store.start('scope',id,current.epoch,t);
   const clientUrl=new URL(url);clientUrl.searchParams.set('application_name','aet-fence-'+cut);
   await assert.rejects(withMlflow({connectionString:clientUrl.href},async owned=>{
     if(cut==='after')assert.equal(await owned.authorizeSend('scope',started,t),true);
     const {rows:[target]}=await reader.query('SELECT pid FROM pg_stat_activity WHERE application_name=$1',['aet-fence-'+cut]);
     assert.ok(target?.pid);assert.equal((await writer.query('SELECT pg_terminate_backend($1) AS killed',[target.pid])).rows[0].killed,true);
     await delay(100);
     await owned.get('scope',id);
   }),error=>error.code==='DB_CONNECTION_UNKNOWN');
   const authCount=(await reader.query('SELECT count(*)::int n FROM mlflow_attempt_start WHERE delivery_id=$1 AND send_authorized_at IS NOT NULL',[id])).rows[0].n;
   assert.equal(authCount,cut==='after'?1:0);
 }
 await add('neighbor');t=now();const neighbor=await store.claim('scope','neighbor',t,t+30);const n=await store.start('scope','neighbor',neighbor.epoch,t);assert.ok(await store.authorizeSend('scope',n,t));
 assert.equal(await store.settle('scope','neighbor',neighbor.epoch,t,'success',null,'success'),true);
 assert.equal((await store.get('scope','neighbor')).outcome,'success');
 await add('lost-commit');t=now();const lost=await store.claim('scope','lost-commit',t,t+30);
 const lostStart=await store.start('scope','lost-commit',lost.epoch,t);assert.ok(await store.authorizeSend('scope',lostStart,t));
 const replyLost=mlflowStore({async query(sql,args){const result=await writer.query(sql,args);if(sql==='COMMIT')throw Error('synthetic commit reply loss');return result;}});
 await assert.rejects(replyLost.settle('scope','lost-commit',lost.epoch,t,'success',null,'success'),/synthetic commit reply loss/);
 assert.equal((await store.get('scope','lost-commit')).outcome,'success');
 assert.equal(await store.claim('scope','lost-commit',now()+60,now()+90),null);
 assert.equal((await reader.query("SELECT count(*)::int n FROM mlflow_attempt_receipt WHERE delivery_id='lost-commit'")).rows[0].n,1);
 await add('rollback');t=now();const conflict=await store.claim('scope','rollback',t,t+30);
 const conflictStart=await store.start('scope','rollback',conflict.epoch,t);assert.ok(await store.authorizeSend('scope',conflictStart,t));
 await writer.query("INSERT INTO mlflow_attempt_receipt(delivery_id,epoch,outcome,result_class,recorded_at) VALUES ('rollback',$1,'pending','ambiguous',$2)",[conflict.epoch,t]);
 await assert.rejects(store.settle('scope','rollback',conflict.epoch,t,'success',null,'success'));
 assert.equal((await store.get('scope','rollback')).outcome,'pending');
 assert.equal((await reader.query("SELECT count(*)::int n FROM mlflow_attempt_receipt WHERE delivery_id='rollback'")).rows[0].n,1);
 console.log('PASS stale and delayed-commit fences, future-clock clamp, neighbor, rollback and commit acknowledgment controls');
} finally {await Promise.allSettled([writer.end(),locker.end(),racer.end(),reader.end()]);}
