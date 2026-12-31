import assert from 'node:assert/strict';
import {spawnSync} from 'node:child_process';
import {mkdtemp,readFile,rm} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {pathToFileURL} from 'node:url';
import {createHash} from 'node:crypto';
import {installControls,claimScheduled} from './workflow-claims.mjs';
import {recoveryDiagnostics} from '../../workers/export/recovery-diagnostics.mjs';
import {exportState} from '../../workers/core/export-state.mjs';
import {runExport,streamExport} from '../../workers/export/local-workflow.mjs';
import {r2Objects} from '../../workers/export/r2-objects.mjs';
import {privateExportReader} from '../../workers/export/private-access.mjs';
if (!process.env.MINIFLARE_MODULE || process.env.TENJIN_R2_LIVE!=='0') throw Error('local Miniflare and TENJIN_R2_LIVE=0 required');
const {Miniflare}=await import(pathToFileURL(process.env.MINIFLARE_MODULE).href);
// This diagnostic only varies observation timing for the persisted retry.
const quietRestart=process.env.TENJIN_LOCAL_QUIET_RESTART==='1';
const wakeMode=['--event-wake','--event-wake-duplicate','--event-wake-withdraw'].includes(process.argv[2]) ? process.argv[2] : null;
const eventWake=!!wakeMode;
if (quietRestart) assert.ok(process.argv[2]==='--retry-boundary' || eventWake,'quiet restart requires a retry boundary');
const watch=['restart','retry','paused','revoked','repeat','resume','interrupt'].find(mode=>process.argv[2]==='--watchdog-'+mode);
const takeover=process.argv[2]==='--takeover';
const paused=process.argv[2]==='--scheduled-paused';
const failedRepairs=process.argv[2]==='--watchdog-interrupt' ? 1 : ['--scheduled-repeat','--watchdog-repeat'].includes(process.argv[2]) ? 3 : 0;
const pauseAt=['before-claim','after-claim','before-ready'].find(phase=>process.argv[2]==='--pause-'+phase);
const scheduled=!!pauseAt || (failedRepairs>0 && !watch) || paused || process.argv[2]==='--scheduled-recovery';
const uninterrupted=process.argv[2]==='--uninterrupted';
const retryBoundary=(!!watch && watch!=='restart') || scheduled || uninterrupted || eventWake || ['--retry-boundary','--resume-control','--overdue-restart'].includes(process.argv[2]);
const resumeControl=process.argv[2]==='--resume-control';
const overdueRestart=process.argv[2]==='--overdue-restart';
assert.equal(process.argv.length,(watch || takeover || retryBoundary) ? 3 : 2);
const files=['tests/t06/workflow-worker.mjs','tests/t06/workflow-claims.mjs','workers/core/export-claims.mjs','workers/core/export-authority.mjs','workers/export/recovery-orchestrator.mjs','workers/export/recovery-diagnostics.mjs','workers/core/export-state.mjs','workers/export/scheduled-recovery.mjs','workers/export/local-workflow.mjs','workers/export/r2-objects.mjs','workers/export/private-access.mjs','tests/t06/access-core-worker.mjs','workers/core/export-access.mjs'];
if (watch) files.push('tests/t06/watchdog-worker.mjs','workers/export/watchdog-schedule.mjs');
const modules=Object.fromEntries(await Promise.all(files.map(async file=>[file,{type:'esm',contents:await readFile(file,'utf8') }])));
const directory=await mkdtemp(join(tmpdir(),'tenjin-workflow-restart-'));
const token='fixture-workflow-owner-token-123456';
const config={host:'127.0.0.1',resourcePersistencePath:directory,workers:[
  {config:{name:'t06-workflow',compatibilityDate:'2026-12-06',manifest:{mainModule:'tests/t06/workflow-worker.mjs',modules},exports:{ExportFixture:{type:'workflow',name:'t06-export-workflow'}},env:{DB:{type:'d1',id:'t06-wf-db'},EXPORTS:{type:'r2',name:'t06-wf-r2'},CORE:{type:'worker',worker:'core'},FIXTURE_BEARER:{type:'text',value:`Bearer ${token}`},PAUSE_AT:{type:'text',value:pauseAt ?? 'off'},FAIL_REPLACEMENTS:{type:'text',value:String(failedRepairs)},RECOVER_EXPIRED:{type:'text',value:scheduled?'yes':'no'},RETRY_DELAY:{type:'text',value:retryBoundary?'10 seconds':'1 second'}}}},
  {config:{name:'core',compatibilityDate:'2026-12-06',manifest:{mainModule:'tests/t06/access-core-worker.mjs',modules},env:{DB:{type:'d1',id:'t06-wf-db'}}}},
]};
if (wakeMode==='--event-wake-withdraw') config.workers[0].config.env.WITHDRAW_AFTER_WAKE_AUTH={type:'text',value:'yes'};
let retryExpectedJob;
let retryIdentity, retryPrevious;
let retryObservedMs;
// Fail closed without echoing the probe output, including duplicate JSON keys.
function parseRetryResponse(line) {
  try {
    const objects=[];
    for (let i=0;i<line.length;i++) {
      if (line[i]==='"') {
        const start=i++;
        while (i<line.length && line[i]!=='"') { if (line[i]==='\\') i++; i++; }
        if (i>=line.length) throw Error();
        let j=i+1; while(j<line.length && /\s/.test(line[j])) j++;
        if (objects.length && line[j]===':') {
          const key=JSON.parse(line.slice(start,i+1));
          if (objects.at(-1).has(key)) throw Error();
          objects.at(-1).add(key);
        }
      } else if (line[i]==='{') objects.push(new Set());
      else if (line[i]==='}') objects.pop();
    }
    return JSON.parse(line);
  } catch { throw Error('invalid retry diagnostic JSON'); }
}
function retrySnapshot() {
  assert.ok(typeof retryExpectedJob==='string' && retryExpectedJob.length>0,'missing admitted job identity');
  const args=['tests/t06/workflow-retry-probe.py',directory,'--expected-job',retryExpectedJob,'--timing','--include-identity'];
  if (retryIdentity) args.push('--expect-identity',JSON.stringify(retryIdentity));
  else args.push('--discover');
  if (retryPrevious) args.push('--previous-state',JSON.stringify(retryPrevious));
  const probe=spawnSync('python3',args,{encoding:'utf8'});
  if (probe.status===1 && !retryIdentity) return null;
  assert.equal(probe.status,0,'bound retry metadata unavailable or contradictory');
  const result=parseRetryResponse(probe.stdout);
  assert.ok(result && typeof result==='object' && !Array.isArray(result) && JSON.stringify(Object.keys(result).sort())===JSON.stringify(['attempts','deadlineMs','due','history','identity','observedMs','overdueMs','pending','successes'].sort()),'unexpected retry diagnostic fields');
  assert.ok(result.identity && typeof result.identity==='object' && !Array.isArray(result.identity) && JSON.stringify(Object.keys(result.identity).sort())===JSON.stringify(['deadlineMs','device','enqueueId','failureId','group','inode','jobId','queuedDigest','queuedId','rosterDigest','store'].sort()),'retry identity missing or unexpected');
  assert.ok(result.identity.jobId===retryExpectedJob,'retry admitted job mismatch');
  assert.ok(typeof result.identity.queuedDigest==='string' && /^[0-9a-f]{64}$/.test(result.identity.queuedDigest));
  assert.ok(typeof result.identity.rosterDigest==='string' && /^[0-9a-f]{64}$/.test(result.identity.rosterDigest));
  assert.ok(typeof result.identity.store==='string' && result.identity.store.length>0 && typeof result.identity.group==='string' && result.identity.group.length>0);
  for (const key of ['deadlineMs','device','enqueueId','failureId','inode','queuedId']) assert.ok(Number.isSafeInteger(result.identity[key]) && result.identity[key]>0);
  for (const key of ['attempts','successes','deadlineMs','observedMs','overdueMs']) assert.ok(Number.isSafeInteger(result[key]) && result[key]>=0);
  assert.ok(typeof result.pending==='boolean' && typeof result.due==='boolean');
  assert.equal(result.deadlineMs,result.identity.deadlineMs);
  assert.equal(result.due,result.observedMs>=result.deadlineMs);
  assert.equal(result.overdueMs,Math.max(0,result.observedMs-result.deadlineMs));
  if (retryObservedMs!==undefined) assert.ok(result.observedMs>=retryObservedMs,'retry observation clock regressed');
  assert.ok(result.attempts===1 || result.attempts===2);
  if (!retryIdentity) assert.ok(result.attempts===1 && result.successes===0 && result.pending && !result.due,
    'initial retry observation must be pending before deadline');
  assert.ok(result.successes===0 || (result.successes===1 && result.attempts===2 && !result.pending && result.due));
  assert.ok(result.pending || result.due,'retry removal observed before deadline');
  if (result.attempts===2) assert.ok(!result.pending && result.due);
  assert.ok(result.history && typeof result.history==='object' && !Array.isArray(result.history) && JSON.stringify(Object.keys(result.history).sort())===JSON.stringify(['queue','states']),'retry history fields invalid');
  assert.ok(Array.isArray(result.history.states) && Array.isArray(result.history.queue));
  assert.equal(result.history.states.length,result.attempts===1 ? 2 : result.successes ? 4 : 3);
  assert.equal(result.history.queue.length,result.pending ? 1 : 2);
  for (const row of result.history.states) assert.ok(Array.isArray(row) && row.length===3 && Number.isSafeInteger(row[0]) && row[0]>0 && Number.isSafeInteger(row[1]) && typeof row[2]==='string' && /^[0-9a-f]{64}$/.test(row[2]));
  const expectedEvents=[10,12,...(result.attempts===2?[10]:[]),...(result.successes?[11]:[])];
  assert.deepEqual(result.history.states.map(row=>row[1]),expectedEvents);
  assert.equal(result.history.states[1][0],result.identity.failureId);
  assert.ok(result.identity.queuedId<result.history.states[0][0],'retry admission ordering invalid');
  assert.ok(result.history.states.every((row,i)=>i===0 || row[0]>result.history.states[i-1][0]));
  for (const row of result.history.queue) assert.ok(Array.isArray(row) && row.length===3 && row.every(Number.isSafeInteger));
  assert.deepEqual(result.history.queue[0],[result.identity.enqueueId,1,result.deadlineMs]);
  if (!result.pending) assert.ok(result.history.queue[1][0]>result.identity.enqueueId && result.history.queue[1][1]===0 && result.history.queue[1][2]===result.deadlineMs);
  if (retryIdentity) assert.ok(Object.keys(retryIdentity).every(key=>result.identity[key]===retryIdentity[key]),'bound retry identity changed');
  else retryIdentity=structuredClone(result.identity);
  if (retryPrevious) {
    assert.ok(result.attempts>=retryPrevious.attempts && result.successes>=retryPrevious.successes && (retryPrevious.pending || !result.pending), 'retry state regressed');
    for (const key of ['states','queue']) assert.ok(JSON.stringify(result.history[key].slice(0,retryPrevious.history[key].length))===JSON.stringify(retryPrevious.history[key]), 'retry history changed');
  }
  retryObservedMs=result.observedMs;
  retryPrevious={attempts:result.attempts,successes:result.successes,pending:result.pending,history:structuredClone(result.history)};
  delete result.identity;
  delete result.history;
  return result;
}
function alarmSnapshot(label) {
  const probe=spawnSync('python3',['tests/t06/workflow-alarm-probe.py',directory],{encoding:'utf8'});
  assert.equal(probe.status,0,'local alarm diagnostic unavailable');
  const value=parseRetryResponse(probe.stdout);
  assert.ok(value && typeof value==='object' && !Array.isArray(value) && JSON.stringify(Object.keys(value).sort())===JSON.stringify(['alarm_stores','rows','scheduled_ms','scheduled_rows'].sort()),'unexpected alarm diagnostic fields');
  for (const key of ['alarm_stores','rows','scheduled_rows']) assert.ok(Number.isSafeInteger(value[key]) && value[key]>=0);
  assert.ok(Array.isArray(value.scheduled_ms) && value.scheduled_ms.every(n=>Number.isSafeInteger(n) && n>0));
  assert.equal(value.scheduled_ms.length,value.scheduled_rows);
  assert.ok(value.scheduled_rows<=value.rows);
  assert.ok(value.rows===0 || value.alarm_stores>0,'alarm rows without a store');
  assert.ok(value.scheduled_ms.every((n,i,a)=>i===0 || a[i-1]<=n),'alarm times not ordered');
  console.log(JSON.stringify({event:'local-alarm-snapshot',label,alarm_stores:value.alarm_stores,rows:value.rows,scheduled_rows:value.scheduled_rows,scheduled_ms:value.scheduled_ms}));
}
if (watch) {
  const local=config.workers[0].config;
  local.manifest.mainModule='tests/t06/watchdog-worker.mjs';
  local.exports.ExportWatchdog={type:'durable-object',storage:'sqlite'};
  local.env.WATCH={type:'durable-object',worker:local.name,exportName:'ExportWatchdog'};
  local.env.RECOVER_EXPIRED.value='yes';
  local.env.INTERRUPT_REPLACEMENT={type:'text',value:watch==='interrupt'?'yes':'no'};
}
let mf, beforeRestart, intentBefore, readyAt, firstRead;
try {
  mf=new Miniflare(config);
  let db=await mf.getD1Database('DB','t06-workflow');
  await db.prepare('CREATE TABLE runs(run_id TEXT PRIMARY KEY,experiment_id TEXT NOT NULL,user_id TEXT NOT NULL,start_time INTEGER NOT NULL,run_name TEXT NOT NULL)').run();
  for (const file of ['workers/core/schema.sql','workers/core/migrations/0008_export_jobs.sql','workers/core/migrations/0009_export_page_intents.sql','workers/core/migrations/0012_export_retention.sql']) {
    const sql=(await readFile(file,'utf8')).replace(/^\s*--.*$/gm,'');
    await db.batch(sql.match(/\s*(?:CREATE TRIGGER\b[\s\S]*?\bEND|[^;]+);/g).map(s=>db.prepare(s)));
  }
  if (eventWake) await db.batch([
    db.prepare('CREATE TABLE fixture_event_ready(job_id TEXT PRIMARY KEY)'),
    db.prepare("CREATE TRIGGER fixture_event_ready_once AFTER UPDATE OF status ON export_jobs WHEN OLD.status<>'ready' AND NEW.status='ready' BEGIN INSERT INTO fixture_event_ready VALUES(NEW.id); END"),
  ]);
  if (scheduled || watch) await installControls(db);
  if (watch) await db.batch([
    db.prepare('CREATE TABLE fixture_alarm(job_id TEXT, due INTEGER, finished INTEGER, result TEXT)'),
    db.prepare('CREATE TABLE fixture_publication(job_id TEXT, at INTEGER)'),
    db.prepare(`CREATE TRIGGER fixture_published AFTER INSERT ON fixture_ready BEGIN
      INSERT INTO fixture_publication VALUES(NEW.job_id,CAST(unixepoch('subsec')*1000 AS INTEGER)); END`),
  ]);
  await db.prepare('CREATE TABLE fixture_faults(job_id TEXT PRIMARY KEY)').run();
  await db.prepare('CREATE TABLE fixture_revocations(job_id TEXT PRIMARY KEY)').run();
  await db.prepare('CREATE TABLE fixture_cas_revocations(job_id TEXT PRIMARY KEY)').run();
  await db.prepare('CREATE TABLE fixture_final_faults(job_id TEXT NOT NULL,phase TEXT NOT NULL,PRIMARY KEY(job_id,phase))').run();
  await db.prepare('INSERT INTO credentials VALUES (?,?,0,?)').bind('owner',createHash('sha256').update(token).digest('hex'),Math.floor(Date.now()/1000)+300).run();
  await db.prepare("INSERT INTO permissions VALUES ('owner','one','read'),('owner','one','export')").run();
  await db.prepare("WITH RECURSIVE ids(n) AS (VALUES(1) UNION ALL SELECT n+1 FROM ids WHERE n<101) INSERT INTO runs SELECT 'allowed-'||n,'one','private',n,'A' FROM ids").run();
  const core=await mf.getWorker('core');
  const admission=await core.fetch(new Request('https://core.internal/internal/export/admit',{method:'POST',headers:{authorization:`Bearer ${token}`,'content-type':'application/json'},body:JSON.stringify({requestId:'restart',bounds:{experimentIds:['one']},fields:['id'],maxPages:3})}));
  assert.equal(admission.status,200,'local Core admission failed');
  const job=await admission.json();
  retryExpectedJob=job.id;
  let worker=await mf.getWorker('t06-workflow');
  const url=`http://local.test/?id=${job.id}`;
  const start=authorization=>worker.fetch(new Request(url,{method:'POST',headers:{authorization}}));
  if (watch) assert.equal((await start('Bearer wrong')).status,404);
  if (watch) {
    for (let attempt=0;attempt<2;attempt++) assert.equal((await start('Bearer '+token)).status,200);
  } else assert.equal((await worker.fetch(new Request(url,{method:'POST'}))).status,200);
  let fault=false;
  for(let i=0;i<400;i++) {
    fault=!!await db.prepare('SELECT job_id FROM fixture_faults WHERE job_id=?').bind(job.id).first();
    if(fault) break;
    await new Promise(resolve=>setTimeout(resolve,10));
  }
  assert.equal(fault,true,'injection not reached');
  if (retryBoundary) {
    // A fault marker precedes the exception; require the persisted failure and retry.
    let observed=false;
    for (let i=0;i<100;i++) {
      const retry=retrySnapshot();
      if (retry?.pending && !retry.due && retry.attempts===1) { beforeRestart=retry; observed=true; break; }
      await new Promise(resolve=>setTimeout(resolve,25));
    }
    assert.equal(observed,true,'persisted retry boundary not observed');
    console.log('PASS persisted attempt failure and retry queue before interruption boundary');
    if (process.env.TENJIN_LOCAL_ALARM_PROBE==='1') alarmSnapshot('before-stop');
  }
  const first=await exportState(db).getChunk(job.id,0);
  assert.equal(first.count,100);
  const original=await exportState(db).get(job.id);
  assert.equal(original.status,'running');
  if (watch) {
    const state=exportState(db);
    intentBefore=await state.getIntent(job.id,1);
    assert.equal(typeof intentBefore,'string');
    assert.equal(await state.getChunk(job.id,1),null);
    assert.equal(original.fence,1);
    if (watch==='paused' || watch==='resume') assert.equal((await worker.fetch(new Request(url+'&desired=paused',
      {method:'PATCH',headers:{authorization:'Bearer '+token,'if-match':'"0"'}}))).status,200);
    if (watch==='revoked') await db.prepare("UPDATE credentials SET revoked=1 WHERE id='owner'").run();
  }
  if (!uninterrupted) {
    await mf.dispose(); mf=null;
    if (process.env.TENJIN_LOCAL_ALARM_PROBE==='1') alarmSnapshot('stopped');
    if (overdueRestart) {
      // Let the persisted retry become due while the runtime is stopped.
      // Do not invoke the Workflow, mutate its state or advance the clock.
      let due=false;
      for (let i=0;i<150;i++) {
        const retry=retrySnapshot();
        if (retry?.pending && retry.due) {due=true;break;}
        await new Promise(resolve=>setTimeout(resolve,100));
      }
      assert.equal(due,true,'persisted retry did not become due while stopped');
      console.log('PASS persisted retry became due while local runtime stopped');
    }
    mf=new Miniflare(config);
    if (watch) {
      await mf.ready;
      if (watch==='interrupt') {
        const intermediate=await mf.getD1Database('DB','t06-workflow');
        let held=false;
        for(let i=0;i<350;i++) {
          held=!!await intermediate.prepare("SELECT job_id FROM fixture_barrier WHERE job_id=? AND phase='replacement-held'").bind(job.id).first();
          if (held) break;
          await new Promise(resolve=>setTimeout(resolve,100));
        }
        assert.equal(held,true,'second replacement did not reach its claim barrier');
        assert.equal((await exportState(intermediate).get(job.id)).fence,3);
        await mf.dispose(); mf=null;
        mf=new Miniflare(config);
        await mf.ready;
      }
      readyAt=Date.now();
      // No operator tick, binding read, status poll or lease edit after restart.
      await new Promise(resolve=>setTimeout(resolve,watch==='repeat'?50000:19000));
      firstRead=Date.now();
    }
    if (quietRestart) {
      // Wait for runtime startup only. Leave the D1 binding, status endpoint
      // and Workflow untouched until the persisted due time has passed.
      await mf.ready;
      const wait=Math.max(0,beforeRestart.deadlineMs-Date.now()+2000);
      assert.ok(wait<=13000,'unexpected retry deadline');
      await new Promise(resolve=>setTimeout(resolve,wait));
      const quiet=retrySnapshot();
      assert.equal(quiet?.deadlineMs,beforeRestart.deadlineMs);
      assert.ok(quiet.due);
      console.log(JSON.stringify({event:'before-binding-read',quiet}));
      if (process.env.TENJIN_LOCAL_ALARM_PROBE==='1') alarmSnapshot('quiet-due');
    }
    db=await mf.getD1Database('DB','t06-workflow');
    worker=await mf.getWorker('t06-workflow');
  }
  let state=exportState(db);
  if (resumeControl) await worker.fetch(new Request(url,{method:'PATCH'}));
  assert.deepEqual(await state.getChunk(job.id,0),first);
  if (eventWake) {
    assert.ok(quietRestart,'event diagnostic requires quiet restart');
    const held=await state.get(job.id);
    assert.equal(held.status,'running');assert.equal(held.fence,original.fence);
    assert.equal(await state.getChunk(job.id,1),null);
    assert.equal(typeof await state.getIntent(job.id,1),'string');
    assert.equal((await worker.fetch(new Request(url,{method:'PUT',headers:{authorization:'Bearer invalid'}}))).status,404);
    await db.prepare("UPDATE credentials SET revoked=1 WHERE id='owner'").run();
    assert.equal((await worker.fetch(new Request(url,{method:'PUT',headers:{authorization:'Bearer '+token}}))).status,404);
    await db.prepare("UPDATE credentials SET revoked=0 WHERE id='owner'").run();
    await db.prepare("DELETE FROM permissions WHERE credential_id='owner' AND experiment_id='one' AND action='export'").run();
    assert.equal((await worker.fetch(new Request(url,{method:'PUT',headers:{authorization:'Bearer '+token}}))).status,404);
    await db.prepare("INSERT INTO permissions VALUES ('owner','one','export')").run();
    assert.deepEqual(await state.get(job.id),held);
    assert.equal(await state.getChunk(job.id,1),null);
    const wake=()=>worker.fetch(new Request(url,{method:'PUT',headers:{authorization:'Bearer '+token}}));
    const replies=await Promise.all(Array.from({length:wakeMode==='--event-wake-duplicate'?2:1},wake));
    assert.ok(replies.every(reply=>reply.status===202));
    console.log('PASS fixture event wake authorized after quiet original-fence stall; recovery is request-assisted');
  }
  if (wakeMode==='--event-wake-withdraw') {
    // The control revokes authority after the private check and before the
    // event. Recheck durable state without restoring the removed permission.
    await new Promise(resolve=>setTimeout(resolve,1500));
    const after=await state.get(job.id);
    assert.notEqual(after.status,'ready');assert.equal(after.fence,original.fence);
    assert.equal(await state.getChunk(job.id,1),null);
    assert.equal((await db.prepare('SELECT count(*) AS n FROM fixture_event_ready WHERE job_id=?').bind(job.id).first()).n,0);
    await assert.rejects(streamExport(job.id,'Bearer '+token,{state,
      reader:privateExportReader(await mf.getWorker('core'),'Bearer '+token),
      objects:r2Objects(await mf.getR2Bucket('EXPORTS','t06-workflow'))}));
    console.log('PASS withdrawn export grant after wake authorization prevented ready publication and download');
  } else if (watch) {
    if (watch==='interrupt') {
      const final=await state.get(job.id);
      const published=(await db.prepare('SELECT at FROM fixture_publication WHERE job_id=?').bind(job.id).all()).results;
      assert.equal(final.status,'ready');
      assert.equal(final.fence,4);
      assert.equal(published.length,1);
      assert.ok(published[0].at>=readyAt && published[0].at<firstRead);
      const second=await state.getChunk(job.id,1);
      assert.equal(second.count,1);
      assert.equal(second.digest,createHash('sha256').update(intentBefore).digest('hex'));
      assert.equal(await state.getIntent(job.id,1),null);
      const contents=await streamExport(job.id,'Bearer '+token,{state,
        reader:privateExportReader(await mf.getWorker('core'),'Bearer '+token),
        objects:r2Objects(await mf.getR2Bucket('EXPORTS','t06-workflow'))});
      assert.deepEqual(await new Response(contents).json(),Array.from({length:101},(_,i)=>({id:'allowed-'+(i+1)})));
      console.log('PASS second replacement interrupted and autonomous recovery verified 101 rows');
    } else await (await import('./watchdog-check.mjs')).checkWatchdog({mf,db,original,first,intent:intentBefore,
      mode:watch==='resume'?'paused':watch,bearer:'Bearer '+token,readyAt,firstRead});
    if (watch==='resume') {
      assert.equal((await worker.fetch(new Request(url+'&desired=running',
        {method:'PATCH',headers:{authorization:'Bearer '+token,'if-match':'"1"'}}))).status,200);
      const resumeAt=Date.now();
      // No explicit scheduler tick or status read after the successful CAS.
      await new Promise(resolve=>setTimeout(resolve,14000));
      const transitions=(await db.prepare('SELECT at FROM fixture_publication WHERE job_id=?').bind(job.id).all()).results;
      assert.equal(transitions.length,1);
      assert.ok(transitions[0].at>resumeAt && transitions[0].at<Date.now());
      const resumed=await state.get(job.id);
      assert.equal(resumed.status,'ready');
      assert.ok(resumed.fence>original.fence);
      const contents=await streamExport(job.id,'Bearer '+token,{state,
        reader:privateExportReader(await mf.getWorker('core'),'Bearer '+token),
        objects:r2Objects(await mf.getR2Bucket('EXPORTS','t06-workflow'))});
      assert.deepEqual(await new Response(contents).json(),Array.from({length:101},(_,i)=>({id:'allowed-'+(i+1)})));
      console.log('PASS authenticated resume re-arms autonomous recovery and verifies 101 rows');
    }
  } else if (scheduled) {
    // This is a scheduled repair, distinct from native automatic resume.
    // Wait for wall-clock expiry. Never edit the lease or resume the holder.
    const tick=async()=>assert.equal((await worker.scheduled({
      cron:'* * * * *',scheduledTime:Date.now(),
    })).outcome,'ok');
    const clock=()=>Math.floor(Date.now()/1000);
    assert.ok(original.claimExpires>clock());
    const intent=await state.getIntent(job.id,1);
    assert.equal(typeof intent,'string');
    assert.equal(await state.getChunk(job.id,1),null);
    await tick();
    assert.deepEqual(await state.get(job.id),original);
    let reader=privateExportReader(await mf.getWorker('core'),`Bearer ${token}`);
    let objects=r2Objects(await mf.getR2Bucket('EXPORTS','t06-workflow'));
    await assert.rejects(streamExport(job.id,`Bearer ${token}`,{state,reader,objects}),/export unavailable/);
    let previous=original;
    const superseded=[original];
    const change=(desired,version)=>worker.fetch(new Request(url+'&desired='+desired,{
      method:'PATCH',headers:{'if-match':'"'+version+'"',authorization:`Bearer ${token}`},
    }));
    if (paused || pauseAt) {
      const unauthorized=await worker.fetch(new Request(url+'&desired=paused',{method:'PATCH',headers:{'if-match':'"0"'}}));
      assert.equal(unauthorized.status,404);
      await db.prepare("DELETE FROM permissions WHERE credential_id='owner' AND experiment_id='one' AND action='export'").run();
      assert.equal((await change('paused',0)).status,409);
      assert.deepEqual(await recoveryDiagnostics(db).get(job.id),{desired:'running',version:0});
      await db.prepare("INSERT INTO permissions VALUES ('owner','one','export')").run();
    }
    if (paused) {
      const response=await change('paused',0);
      assert.equal((await response.json()).desired,'paused');
    }
    await new Promise(resolve=>setTimeout(resolve,original.claimExpires*1000-Date.now()+100));
    if (!paused) {
      // Stale snapshots cannot take ownership even when the lease has expired.
      for (const override of [{owner:'other'},{version:1},{fence:original.fence+1}]) {
        const expected={owner:original.claimOwner,fence:original.fence,version:0,...override};
        assert.equal(await claimScheduled(db,job.id,job.id+'-recovery-'+expected.fence,clock(),300,expected),null);
      }
      assert.deepEqual(await state.get(job.id),original);
    }
    await Promise.all([tick(),tick()]);
    if (paused || pauseAt) {
      const replacement=job.id+'-recovery-'+original.fence;
      const claimed=pauseAt==='after-claim' || pauseAt==='before-ready';
      if (pauseAt) {
        const barrier=()=>db.prepare('SELECT phase FROM fixture_barrier WHERE job_id=?').bind(job.id).first();
        for (let i=0;i<200 && !await barrier();i++) await new Promise(resolve=>setTimeout(resolve,25));
        assert.equal((await barrier())?.phase,pauseAt);
        const atPause=await state.get(job.id);
        assert.equal(atPause.fence,original.fence+Number(claimed));
        assert.equal(atPause.claimOwner,claimed ? replacement : original.claimOwner);
        if (claimed) superseded.push(atPause);
        assert.equal((await change('paused',0)).status,200);
        const status=async()=>(await (await worker.fetch(new Request('http://local.test/?id='+replacement))).json()).status;
        for (let i=0;i<150 && await status()!=='errored';i++) await new Promise(resolve=>setTimeout(resolve,50));
        assert.equal(await status(),'errored');
      }
      assert.notEqual((await (await worker.fetch(new Request(url))).json()).status,'complete');
      const controls=recoveryDiagnostics(db);
      assert.deepEqual(await controls.get(job.id),{desired:'paused',version:1});
      const held=await state.get(job.id);
      assert.equal(held.status,'running');
      assert.equal(held.fence,original.fence+Number(claimed)+1);
      assert.equal(held.claimExpires,0);
      assert.equal(held.manifest,null);
      assert.equal((await change('running',0)).status,409);
      assert.equal((await worker.fetch(new Request(url+'&desired=running',{method:'PATCH',headers:{authorization:`Bearer ${token}`}}))).status,400);
      const delayed={owner:held.claimOwner,fence:held.fence,version:1};
      assert.equal(await claimScheduled(db,job.id,job.id+'-recovery-'+held.fence,clock(),300,delayed),null);
      await Promise.all([tick(),tick()]);
      assert.deepEqual(await state.get(job.id),held);
      assert.deepEqual(await state.getChunk(job.id,0),first);
      if (pauseAt==='before-ready') {
        assert.equal((await state.getChunk(job.id,1)).count,1);
        assert.equal(await state.getIntent(job.id,1),null);
      } else {
        assert.equal(await state.getIntent(job.id,1),intent);
        assert.equal(await state.getChunk(job.id,1),null);
      }
      assert.equal(await db.prepare('SELECT count(*) AS n FROM fixture_ready').first('n'),0);
      await assert.rejects(streamExport(job.id,`Bearer ${token}`,{state,reader,objects}),/export unavailable/);
      console.log('PASS durable pause held through duplicate ticks and denied publication:',pauseAt ?? 'already-paused');
      if (pauseAt) {
        // A second pause invalidates an old resume command. Lose the next
        // successful resume response and restart before any recovery tick.
        assert.equal((await change('running',1)).status,200);
        assert.equal((await change('paused',2)).status,200);
        assert.equal((await change('running',1)).status,409);
        assert.deepEqual(await controls.get(job.id),{desired:'paused',version:3});
        await tick();
        previous=await state.get(job.id);
        assert.equal(previous.fence,held.fence+1);
        const lost=await change('running',3);
        await lost.body?.cancel();
        await mf.dispose(); mf=null;
        mf=new Miniflare(config);
        db=await mf.getD1Database('DB','t06-workflow');
        worker=await mf.getWorker('t06-workflow');
        state=exportState(db);
        reader=privateExportReader(await mf.getWorker('core'),`Bearer ${token}`);
        objects=r2Objects(await mf.getR2Bucket('EXPORTS','t06-workflow'));
        assert.deepEqual(await recoveryDiagnostics(db).get(job.id),{desired:'running',version:4});
        assert.notEqual((await (await worker.fetch(new Request(url))).json()).status,'complete');
        assert.equal((await change('running',3)).status,409);
        const stale={owner:previous.claimOwner,fence:previous.fence,version:3};
        assert.equal(await claimScheduled(db,job.id,job.id+'-recovery-'+previous.fence,clock(),300,stale),null);
        assert.equal(await claimScheduled(db,job.id,replacement,clock(),300,
          {owner:original.claimOwner,fence:original.fence,version:0}),null);
        assert.deepEqual(await state.get(job.id),previous);
        await assert.rejects(streamExport(job.id,`Bearer ${token}`,{state,reader,objects}),/export unavailable/);
        await Promise.all([tick(),tick()]);
      }
    }
    if (!paused) {
      for (let failure=1;failure<=failedRepairs;failure++) {
        // Every injected crash occurs after its claim and before intent use.
        const failedId=job.id+'-recovery-'+previous.fence;
        const failedStatus=async()=>(await (await worker.fetch(new Request('http://local.test/?id='+failedId))).json()).status;
        for(let i=0;i<50 && await failedStatus()!=='errored';i++) await new Promise(resolve=>setTimeout(resolve,50));
        assert.equal(await failedStatus(),'errored');
        previous=await state.get(job.id);
        assert.equal(previous.fence,original.fence+failure);
        assert.equal(previous.claimOwner,failedId);
        for (const prior of superseded) {
          await assert.rejects(state.assertClaim(job.id,prior.claimOwner,prior.fence,clock()),/claim lost/);
        }
        superseded.push(previous);
        assert.ok(previous.claimExpires>clock());
        await tick();
        assert.deepEqual(await state.get(job.id),previous);
        assert.deepEqual(await state.getChunk(job.id,0),first);
        assert.equal(await state.getIntent(job.id,1),intent);
        assert.equal(await state.getChunk(job.id,1),null);
        await assert.rejects(streamExport(job.id,`Bearer ${token}`,{state,reader,objects}),/export unavailable/);
        await new Promise(resolve=>setTimeout(resolve,previous.claimExpires*1000-Date.now()+100));
        await Promise.all([tick(),tick()]);
      }
      const replacement=job.id+'-recovery-'+previous.fence;
      const recoveryUrl='http://local.test/?id='+replacement;
      let status;
      for (let i=0;i<150;i++) {
        status=(await (await worker.fetch(new Request(recoveryUrl))).json()).status;
        if (status==='complete' || status==='errored') break;
        await new Promise(resolve=>setTimeout(resolve,100));
      }
      assert.equal(status,'complete');
      const ready=await state.get(job.id);
      assert.equal(ready.status,'ready');
      assert.equal(ready.fence,previous.fence+1);
      assert.equal(await db.prepare('SELECT count(*) AS n FROM fixture_ready').first('n'),1);
      for (const prior of superseded) {
        await assert.rejects(state.assertClaim(job.id,prior.claimOwner,prior.fence,clock()),/claim lost/);
      }
      assert.equal(ready.manifest.key,`${job.id}/attempts/${ready.fence}/manifest`);
      assert.deepEqual(await state.getChunk(job.id,0),first);
      const second=await state.getChunk(job.id,1);
      assert.equal(second.count,1);
      assert.equal(second.fence,original.fence);
      assert.equal(second.digest,createHash('sha256').update(intent).digest('hex'));
      assert.equal(await state.getIntent(job.id,1),null);
      await tick();
      assert.deepEqual(await state.get(job.id),ready);
      assert.deepEqual(await new Response(await streamExport(job.id,`Bearer ${token}`,{state,reader,objects})).json(),
        Array.from({length:101},(_,i)=>({id:`allowed-${i+1}`})));
      if (failedRepairs) console.log('PASS consecutive failed repairs fenced:',failedRepairs);
      if (pauseAt) console.log('PASS durable resume after lost response, stale controls and runtime restart');
      console.log('PASS local scheduled recovery after lease expiry, duplicate ticks, original intent and 101 rows');
    }
  } else if (takeover) {
    // A separate recovery control. Never substitute it for automatic resume.
    const objects=r2Objects(await mf.getR2Bucket('EXPORTS','t06-workflow'));
    const bearer=`Bearer ${token}`;
    const reader=privateExportReader(await mf.getWorker('core'),bearer);
    const clock=()=>Math.floor(Date.now()/1000);
    const stale={owner:original.claimOwner,fence:original.fence};
    // The lost acknowledgement leaves the second object without a receipt.
    // An intent-aware ledger must recover the original bytes across takeover.
    assert.equal(await state.getChunk(job.id,1),null);
    const hasIntents=typeof state.getIntent==='function';
    const intent=hasIntents ? await state.getIntent(job.id,1) : null;
    if (hasIntents) {
      assert.equal(typeof intent,'string');
      const page=JSON.parse(intent);
      assert.equal(page.jobId,job.id);
      assert.equal(page.ordinal,1);
      assert.equal(page.fence,stale.fence);
    }
    assert.equal(await state.claim(job.id,'replacement',clock(),300),null);
    await assert.rejects(streamExport(job.id,bearer,{state,reader,objects}),/export unavailable/);
    // Only the disposable ledger advances to lease expiry.
    const expiry=await db.prepare("UPDATE export_jobs SET claim_expires=? WHERE id=? AND status='running' AND fence=?")
      .bind(clock(),job.id,stale.fence).run();
    assert.equal(expiry.meta.changes,1);
    const next=await state.claim(job.id,'replacement',clock(),300);
    assert.equal(next.fence,stale.fence+1);
    const claim={owner:next.claimOwner,fence:next.fence};
    await assert.rejects(runExport(job.id,{state,reader,objects,claim:stale,clock}),/claim lost/);
    assert.equal((await runExport(job.id,{state,reader,objects,claim,clock})).status,'ready');
    assert.deepEqual(await state.getChunk(job.id,0),first);
    const second=await state.getChunk(job.id,1);
    // Page provenance and authority to publish the manifest are distinct.
    assert.equal(second.fence,hasIntents ? stale.fence : claim.fence);
    assert.equal(second.key,`${job.id}/attempts/${second.fence}/chunks/1`);
    if (hasIntents) {
      assert.equal(second.digest,createHash('sha256').update(intent).digest('hex'));
      assert.equal(await state.getIntent(job.id,1),null);
    }
    const ready=await state.get(job.id);
    assert.equal(ready.status,'ready');
    assert.equal(ready.fence,claim.fence);
    assert.equal(ready.manifest.key,`${job.id}/attempts/${claim.fence}/manifest`);
    assert.equal(second.count,1);
    assert.deepEqual(await new Response(await streamExport(job.id,bearer,{state,reader,objects})).json(),
      Array.from({length:101},(_,i)=>({id:`allowed-${i+1}`})));
    await db.prepare("DELETE FROM permissions WHERE credential_id='owner' AND action='export'").run();
    await assert.rejects(streamExport(job.id,bearer,{state,reader,objects}),/denied/);
    console.log('PASS explicit takeover after simulated lease expiry, stale owner fenced, 101 rows and revocation checked');
  } else {
    // Isolate status polling from runtime recovery. Leave the restarted
    // Workflow alone past the ten-second retry deadline. Inspect only its
    // read-only retry journal before the first status request.
    if (quietRestart) {
      // Report again after the binding read, before any Workflow request.
      const beforeStatus=retrySnapshot();
      assert.ok(beforeStatus?.due,'retry deadline not reached before first status request');
      console.log(JSON.stringify({beforeStatus}));
    }
    let status;
    for(let i=0;i<150;i++) {
      status=await (await worker.fetch(new Request(url))).json();
      if(status.status==='complete'||status.status==='errored') break;
      await new Promise(resolve=>setTimeout(resolve,100));
    }
    if (retryBoundary) {
      const retry=retrySnapshot();
      assert.ok(retry,'persisted page retry missing after observation');
      console.log(JSON.stringify({uninterrupted,resumeControl,overdueRestart,retry}));
      if (process.env.TENJIN_LOCAL_ALARM_PROBE==='1') alarmSnapshot('after-observation');
      if (status.status==='complete') {
        assert.equal(retry.successes,1);
        assert.equal(retry.pending,false);
      }
    }
    if (status.status!=='complete') {
      console.log(`BLOCKED local Workflow did not complete in observation window (status ${status.status})`);
      // Diagnose the persisted checkpoint without nudging the Workflow or
      // granting a replacement lease. Keep identifiers and page bodies private.
      const current=await state.get(job.id);
      if (current.status!=='ready') {
        await assert.rejects(streamExport(job.id,`Bearer ${token}`,{
          state,reader:privateExportReader(await mf.getWorker('core'),`Bearer ${token}`),
          objects:r2Objects(await mf.getR2Bucket('EXPORTS','t06-workflow')),
        }),/export unavailable/);
      }
      const second=await state.getChunk(job.id,1);
      console.log(JSON.stringify({ledgerStatus:current.status,
        leaseActive:current.claimExpires>Math.floor(Date.now()/1000),
        sameFence:current.fence===original.fence,
        firstCount:(await state.getChunk(job.id,0))?.count ?? 0,
        secondCommitted:second!==null,
        secondIntentPending:(await state.getIntent(job.id,1))!==null,
      }));
      process.exitCode=2;
    } else {
      assert.equal((await exportState(db).get(job.id)).status,'ready');
      const ready=await state.get(job.id);
      assert.equal(ready.fence,original.fence);
      if (eventWake) assert.equal((await db.prepare('SELECT count(*) AS n FROM fixture_event_ready WHERE job_id=?').bind(job.id).first()).n,1);
      assert.deepEqual(await new Response(await streamExport(job.id,`Bearer ${token}`,{
        state,reader:privateExportReader(await mf.getWorker('core'),`Bearer ${token}`),
        objects:r2Objects(await mf.getR2Bucket('EXPORTS','t06-workflow')),
      })).json(),Array.from({length:101},(_,i)=>({id:`allowed-${i+1}`})));
      console.log(eventWake ? 'PASS request-assisted event wake with original fence and 101 rows' : uninterrupted ? 'PASS uninterrupted retry with 101 rows' : resumeControl ? 'PASS explicit pause/resume control after persisted retry and restart' : 'PASS automatic local Workflow runtime restart after page checkpoint and lost acknowledgement');
    }
  }
} finally {await mf?.dispose();await rm(directory,{recursive:true,force:true});}
