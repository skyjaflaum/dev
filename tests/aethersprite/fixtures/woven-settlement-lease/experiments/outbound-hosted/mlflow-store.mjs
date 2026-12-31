import {createHash} from 'node:crypto';
// Private fixture boundary. The caller authenticates scope before every call.
// No HTTP endpoint or destination is enabled by this module.
const identifier = /^[A-Za-z0-9_-]{1,128}$/;
function requireScope(scope) {
  if (typeof scope !== 'string' || !identifier.test(scope)) throw new TypeError('invalid scope');
}

export function mlflowStore(db) {
  // Transactions require one exclusively owned, connected client for this store.
  // A pool's query method may choose a different connection per statement.
  if (typeof db?.query !== 'function' || typeof db?.totalCount === 'number') throw TypeError('dedicated client required');
  return {
    async admit(scope, delivery) {
      requireScope(scope);
      const {id, subscriber, revision, body, timestamp, signingKeyRef = null, sendBudget = 24} = delivery;
      if (!identifier.test(id ?? '') || !identifier.test(subscriber ?? '') || !Number.isSafeInteger(revision) || revision < 1 ||
          !(body instanceof Uint8Array) || !Number.isSafeInteger(timestamp) || timestamp < 0 ||
          (signingKeyRef !== null && !identifier.test(signingKeyRef)) || !Number.isSafeInteger(sendBudget) || sendBudget < 1 || sendBudget > 1000) throw new TypeError('invalid admission');
      await db.query(`INSERT INTO mlflow_delivery(id,scope,subscriber,revision,body,timestamp,signing_key_ref,send_limit)
        SELECT $1,$2,$3,$4,$5,$6,$7,$8 FROM mlflow_policy
        WHERE scope=$2 AND subscriber=$3 AND revision=$4 AND enabled
        ON CONFLICT(id) DO NOTHING`, [id,scope,subscriber,revision,body,timestamp,signingKeyRef,sendBudget]);
      const {rows:[row]} = await db.query('SELECT * FROM mlflow_delivery WHERE id=$1 AND scope=$2',[id,scope]);
      if (!row) return null;
      if (row.subscriber !== subscriber || row.revision !== revision || !row.body.equals(Buffer.from(body)) ||
          Number(row.timestamp) !== timestamp || row.signing_key_ref !== signingKeyRef || row.send_limit !== sendBudget) throw Error('admission conflict');
      return row;
    },
    async claim(scope,id,now,until) {
      requireScope(scope);
      if (!identifier.test(id ?? '') || !Number.isSafeInteger(now) || !Number.isSafeInteger(until) || until <= now) throw TypeError('invalid claim');
      // PostgreSQL time, not the caller clock, determines expiry and due work.
      const {rows:[clock]} = await db.query('SELECT floor(extract(epoch FROM clock_timestamp()))::bigint AS now');
      const databaseNow = Number(clock.now);
      if (!Number.isSafeInteger(databaseNow) || databaseNow < 0) throw Error('invalid database time');
      const duration = until - now;
      now = databaseNow;
      until = now + duration;
      if (!Number.isSafeInteger(until)) throw TypeError('invalid claim');
      // A committed reservation with no receipt is not proof of no receiver effect.
      // Fence it on lease expiry; an operator must reconcile it before any resend.
      await db.query(`WITH expired AS (UPDATE mlflow_delivery d SET outcome='uncertain',lease_until=0,
        last_result='ambiguous'
        WHERE d.scope=$1 AND d.id=$2 AND d.outcome='pending' AND d.active AND d.lease_until<=$3
          AND d.started_epoch=d.epoch AND d.epoch>0
          AND NOT EXISTS (SELECT 1 FROM mlflow_replay r WHERE r.delivery_id=d.id)
          AND EXISTS (SELECT 1 FROM mlflow_attempt_start a WHERE a.delivery_id=d.id AND a.epoch=d.epoch AND a.send_authorized_at IS NOT NULL)
          AND (NOT EXISTS (SELECT 1 FROM mlflow_attempt_receipt r WHERE r.delivery_id=d.id AND r.epoch=d.epoch)
            OR EXISTS (SELECT 1 FROM mlflow_attempt_receipt r WHERE r.delivery_id=d.id AND r.epoch=d.epoch AND r.result_class IN ('ambiguous','retryable_http')))
        RETURNING d.id,d.epoch)
        INSERT INTO mlflow_attempt_receipt(delivery_id,epoch,outcome,result_class,recorded_at)
        SELECT id,epoch,'uncertain','ambiguous',$3 FROM expired
        ON CONFLICT (delivery_id,epoch) DO UPDATE SET outcome='uncertain',retry_delay=NULL
        WHERE mlflow_attempt_receipt.result_class IN ('ambiguous','retryable_http')`,[scope,id,now]);
      const {rows:[row]} = await db.query(`UPDATE mlflow_delivery d SET epoch=d.epoch+1,lease_until=$4
        WHERE d.scope=$1 AND d.id=$2 AND d.outcome='pending' AND d.active AND d.lease_until<=$3 AND d.due_at<=$3
        AND EXISTS (SELECT 1 FROM mlflow_policy p WHERE p.scope=d.scope AND p.subscriber=d.subscriber AND p.revision=d.revision AND p.enabled)
        AND NOT EXISTS (SELECT 1 FROM mlflow_replay r WHERE r.delivery_id=d.id)
        AND NOT EXISTS (SELECT 1 FROM mlflow_attempt_start a WHERE a.delivery_id=d.id AND a.epoch=d.epoch AND a.send_authorized_at IS NOT NULL AND (NOT EXISTS (SELECT 1 FROM mlflow_attempt_receipt r WHERE r.delivery_id=d.id AND r.epoch=a.epoch) OR EXISTS (SELECT 1 FROM mlflow_attempt_receipt r WHERE r.delivery_id=d.id AND r.epoch=a.epoch AND r.result_class IN ('ambiguous','retryable_http'))))
        AND (SELECT count(*) FROM mlflow_attempt_start a WHERE a.delivery_id=d.id AND a.send_authorized_at IS NOT NULL)<d.send_limit
        RETURNING d.*`,[scope,id,now,until]);
      return row ?? null;
    },
    async settle(scope,id,epoch,now,outcome,delay=null,resultClass=null) {
      requireScope(scope);
      if (!identifier.test(id ?? '') || !Number.isSafeInteger(epoch) || epoch < 1 || !Number.isSafeInteger(now) || !['success','failed','pending'].includes(outcome)) throw TypeError('invalid settlement');
      if (delay !== null && (!Number.isSafeInteger(delay) || delay < 0 || delay > 60 || outcome !== 'pending')) throw TypeError('invalid retry delay');
      if (resultClass !== null && !((outcome === 'pending' && ['ambiguous','retryable_http','permit_unavailable'].includes(resultClass)) || (outcome !== 'pending' && resultClass === outcome))) throw TypeError('invalid result class');
      // The caller's timestamp can become stale while PostgreSQL waits for a
      // row lock. Acquire that lock first, then read PostgreSQL's live clock.
      // Keep the lock through receipt insertion and transaction completion.
      await db.query('BEGIN');
      try {
        // The row lock remains held until commit or rollback. These bounds limit
        // abandoned transactions, not the instant PostgreSQL makes commit durable.
        await db.query("SET LOCAL lock_timeout = '10s'");
        await db.query("SET LOCAL statement_timeout = '12s'");
        await db.query("SET LOCAL idle_in_transaction_session_timeout = '15s'");
        const locked = await db.query('SELECT id FROM mlflow_delivery WHERE scope=$1 AND id=$2 FOR UPDATE',[scope,id]);
        if (locked.rowCount !== 1) { await db.query('ROLLBACK'); return false; }
        const {rows:[clock]} = await db.query('SELECT floor(extract(epoch FROM clock_timestamp()))::bigint AS now');
        const databaseNow = Number(clock.now);
        if (!Number.isSafeInteger(databaseNow) || databaseNow < 0) throw Error('invalid database time');
        const effectiveNow = Math.max(now,databaseNow);
        const {rowCount} = await db.query(`WITH updated AS (UPDATE mlflow_delivery SET outcome=CASE WHEN $5='pending' AND $7 IN ('ambiguous','retryable_http') THEN 'uncertain' WHEN $5='pending' AND
          EXISTS (SELECT 1 FROM mlflow_attempt_start a WHERE a.delivery_id=mlflow_delivery.id AND a.epoch=$3 AND a.send_authorized_at IS NOT NULL) AND
          (SELECT count(*) FROM mlflow_attempt_start a WHERE a.delivery_id=mlflow_delivery.id AND a.send_authorized_at IS NOT NULL)>=send_limit
          THEN 'exhausted' ELSE $5 END,lease_until=0,
          last_result=COALESCE($7,last_result),
          due_at=CASE WHEN $5='pending' THEN $4 + COALESCE($6::int, LEAST(60, 1 << LEAST(attempts,5))) ELSE due_at END
          WHERE scope=$1 AND id=$2 AND epoch=$3 AND started_epoch=epoch AND lease_until>$4
            AND lease_until>floor(extract(epoch FROM clock_timestamp())) AND outcome='pending'
          RETURNING id,epoch,due_at,outcome)
          INSERT INTO mlflow_attempt_receipt(delivery_id,epoch,outcome,result_class,recorded_at,retry_delay)
          SELECT id,epoch,outcome,CASE WHEN outcome='exhausted' THEN 'exhausted' ELSE COALESCE($7,'unclassified') END,$4,CASE WHEN outcome='pending' THEN due_at-$4 ELSE NULL END FROM updated`,[scope,id,epoch,effectiveNow,outcome,delay,resultClass]);
        await db.query('COMMIT');
        return rowCount === 1;
      } catch (error) {
        try { await db.query('ROLLBACK'); } catch { /* preserve original failure */ }
        throw error;
      }
    },
    async start(scope,id,epoch,now) {
      requireScope(scope);
      if (!identifier.test(id ?? '') || !Number.isSafeInteger(epoch) || epoch < 1 || !Number.isSafeInteger(now)) throw TypeError('invalid start');
      // Serialize start against policy updates. A disable committed first wins.
      await db.query('BEGIN');
      try {
        const {rows:[policy]} = await db.query(`SELECT p.enabled,p.revision,p.receiver,p.signing_key_ref AS policy_key_ref FROM mlflow_policy p
          JOIN mlflow_delivery d ON d.scope=p.scope AND d.subscriber=p.subscriber
          WHERE d.scope=$1 AND d.id=$2 FOR UPDATE OF p`,[scope,id]);
        let row;
        if (policy?.enabled) {
          ({rows:[row]} = await db.query(`UPDATE mlflow_delivery SET started_epoch=epoch, attempts=attempts+1
            WHERE scope=$1 AND id=$2 AND epoch=$3 AND lease_until>$4 AND lease_until>floor(extract(epoch FROM clock_timestamp())) AND outcome='pending'
              AND started_epoch<epoch AND revision=$5
              AND NOT EXISTS (SELECT 1 FROM mlflow_replay r WHERE r.delivery_id=mlflow_delivery.id) RETURNING *`,[scope,id,epoch,now,policy.revision]));
          if (row) await db.query('INSERT INTO mlflow_attempt_start(delivery_id,epoch,started_at) VALUES ($1,$2,$3)',[id,epoch,now]);
        }
        let count;
        if (row) ({rows:[count]}=await db.query('SELECT count(*)::int AS n FROM mlflow_attempt_start WHERE delivery_id=$1 AND send_authorized_at IS NOT NULL',[id]));
        await db.query('COMMIT');
        return row ? {...row,authorized_sends:count.n,policy_receiver:policy.receiver,policy_key_ref:policy.policy_key_ref} : null;
      } catch (error) {
        await db.query('ROLLBACK');
        throw error;
      }
    },
    async currentStart(scope,id,epoch,now,expected=null) {
      requireScope(scope);
      if (!identifier.test(id ?? '') || !Number.isSafeInteger(epoch) || epoch < 1 || !Number.isSafeInteger(now)) throw TypeError('invalid start');
      const {rows:[row]} = await db.query(`SELECT d.id,d.subscriber,d.revision,d.timestamp,d.body FROM mlflow_delivery d JOIN mlflow_policy p
        ON p.scope=d.scope AND p.subscriber=d.subscriber
        JOIN mlflow_attempt_start a ON a.delivery_id=d.id AND a.epoch=d.epoch
        WHERE d.scope=$1 AND d.id=$2 AND d.epoch=$3 AND d.started_epoch=$3 AND d.lease_until>$4 AND d.lease_until>floor(extract(epoch FROM clock_timestamp()))
          AND d.active AND d.outcome='pending' AND p.enabled AND p.revision=d.revision
          AND a.started_at IS NOT NULL AND a.send_authorized_at IS NULL
          AND NOT EXISTS (SELECT 1 FROM mlflow_replay r WHERE r.delivery_id=d.id)`,[scope,id,epoch,now]);
      return !!row && (!expected || (row.subscriber===expected.subscriber && row.revision===expected.revision &&
        Number(row.timestamp)===expected.timestamp && createHash('sha256').update(row.body).digest('hex')===expected.bodySha256));
    },
    async authorizeSend(scope,started,now) {
      requireScope(scope);
      // A single use per epoch. Lock both rows against policy edits and lease
      // replacement, reject contention on the attempt row, and recheck headroom
      // after locking it. Once this
      // statement commits, the attempt is in flight even if its reply is lost.
      const {rowCount}=await db.query(`WITH live AS (
        SELECT d.id,d.epoch,d.lease_until FROM mlflow_delivery d JOIN mlflow_policy p
          ON p.scope=d.scope AND p.subscriber=d.subscriber
        JOIN mlflow_attempt_start held ON held.delivery_id=d.id AND held.epoch=d.epoch
        WHERE held.started_at IS NOT NULL AND held.send_authorized_at IS NULL AND d.scope=$1 AND d.id=$2 AND d.epoch=$3 AND d.started_epoch=d.epoch
          AND d.active AND d.outcome='pending' AND d.lease_until>$4::bigint+4
          AND d.lease_until>floor(extract(epoch FROM clock_timestamp()))+4
          AND p.enabled AND p.revision=d.revision AND d.revision=$5 AND d.subscriber=$6
          AND p.receiver=$7 AND p.signing_key_ref IS NOT DISTINCT FROM d.signing_key_ref
          AND d.signing_key_ref IS NOT DISTINCT FROM $8 AND d.body=$9 AND d.timestamp=$10
          AND (SELECT count(*) FROM mlflow_attempt_start prior WHERE prior.delivery_id=d.id AND prior.send_authorized_at IS NOT NULL)<d.send_limit
          AND NOT EXISTS (SELECT 1 FROM mlflow_replay r WHERE r.delivery_id=d.id)
        FOR UPDATE OF p,d,held NOWAIT
      ) UPDATE mlflow_attempt_start a SET send_authorized_at=$4
        FROM live WHERE a.delivery_id=live.id AND a.epoch=live.epoch
          AND live.lease_until>floor(extract(epoch FROM clock_timestamp()))+4
          AND a.started_at IS NOT NULL AND a.send_authorized_at IS NULL`,
        [scope,started.id,started.epoch,now,started.revision,started.subscriber,started.policy_receiver,
          started.signing_key_ref,started.body,started.timestamp]);
      return rowCount===1;
    },
    async markDispatched(scope,id) {
      requireScope(scope);
      const {rowCount} = await db.query('UPDATE mlflow_delivery SET dispatch=true WHERE scope=$1 AND id=$2',[scope,id]);
      return rowCount === 1;
    },
    async get(scope,id) {
      requireScope(scope);
      if (!identifier.test(id ?? '')) throw TypeError('invalid identifier');
      const {rows:[row]} = await db.query('SELECT id,outcome FROM mlflow_delivery WHERE scope=$1 AND id=$2',[scope,id]);
      return row ?? null;
    },
    async receipt(scope,id) {
      requireScope(scope);
      if (!identifier.test(id ?? '')) throw TypeError('invalid identifier');
      const {rows:[row]}=await db.query(`SELECT d.id,d.scope,d.subscriber,d.revision,r.epoch,r.outcome
        FROM mlflow_delivery d JOIN mlflow_attempt_receipt r ON r.delivery_id=d.id AND r.epoch=d.epoch
        WHERE d.scope=$1 AND d.id=$2 AND r.outcome=d.outcome`,[scope,id]);
      return row ?? null;
    },
    async due(scope,now,limit=4) {
      requireScope(scope);
      if (!Number.isSafeInteger(now) || !Number.isSafeInteger(limit) || limit<1 || limit>100) throw TypeError('invalid scan');
      // Move each selected row behind all rows not yet selected, independently
      // of the reservation time and consumer lease expiry.
      const {rows}=await db.query(`WITH picked AS (
        SELECT d.id FROM mlflow_delivery d JOIN mlflow_policy p ON p.scope=d.scope AND p.subscriber=d.subscriber
        WHERE d.scope=$1 AND d.outcome='pending' AND d.active
        AND NOT EXISTS (SELECT 1 FROM mlflow_replay r WHERE r.delivery_id=d.id) AND d.lease_until<=$2 AND d.due_at<=$2 AND d.hint_after<=$2 AND p.enabled AND p.revision=d.revision
        ORDER BY d.hint_order,d.due_at,d.id LIMIT $3 FOR UPDATE OF d SKIP LOCKED)
        UPDATE mlflow_delivery d SET hint_after=$2+30, hint_order=nextval('mlflow_hint_order')
        FROM picked WHERE d.id=picked.id RETURNING d.id`,[scope,now,limit]);
      return rows;
    },
    async releaseHint(scope,id,now) {
      requireScope(scope);
      if (!identifier.test(id ?? '') || !Number.isSafeInteger(now)) throw TypeError('invalid hint');
      await db.query('UPDATE mlflow_delivery SET hint_after=0 WHERE scope=$1 AND id=$2 AND hint_after=$3+30',[scope,id,now]);
    },
    async deadLetter(scope,id,epoch,now) {
      requireScope(scope);
      if (!identifier.test(id ?? '') || !Number.isSafeInteger(epoch) || epoch<1 || !Number.isSafeInteger(now)) throw TypeError('invalid dead-letter claim');
      // Broker dead-lettering is not evidence of a receiver outcome. In
      // particular, it must never turn an unreceipted send into exhaustion.
      // The ordinary claim/repair path converts expired sends to uncertain.
      return false;
    },
    async activateReplay(scope,originalId,command) {
      requireScope(scope);
      if (!identifier.test(originalId ?? '') || !identifier.test(command ?? '')) throw TypeError('invalid replay');
      // Fail closed: a Tenjin authorization read cannot serialize with a later
      // policy change in its separate database. Guarded replay is unqualified.
      return null;
    },
    async replayDetails(scope,id) {
      requireScope(scope);
      const {rows:[row]}=await db.query('SELECT id,scope,subscriber,revision FROM mlflow_delivery WHERE scope=$1 AND id=$2',[scope,id]);
      return row ?? null;
    },
    async replay(scope,originalId,command,prepared=false) {
      requireScope(scope);
      if (!identifier.test(originalId ?? '') || !identifier.test(command ?? '')) throw TypeError('invalid replay');
      // Direct replay cannot establish Tenjin's current subscription policy.
      if (!prepared) return null;
      const id=createHash('sha256').update(JSON.stringify([scope,originalId,command])).digest('hex');
      await db.query('BEGIN');
      try {
        const {rows:[reference]}=await db.query('SELECT subscriber FROM mlflow_delivery WHERE scope=$1 AND id=$2',[scope,originalId]);
        if (!reference) { await db.query('ROLLBACK'); return null; }
        // Match start(): policy is always locked before the delivery row.
        const {rows:[policy]}=await db.query('SELECT * FROM mlflow_policy WHERE scope=$1 AND subscriber=$2 FOR UPDATE',[scope,reference.subscriber]);
        const {rows:[original]}=await db.query('SELECT * FROM mlflow_delivery WHERE scope=$1 AND id=$2 FOR UPDATE',[scope,originalId]);
        if (!original || original.subscriber!==reference.subscriber) { await db.query('ROLLBACK'); return null; }
        const {rows:[existing]}=await db.query('SELECT delivery_id,guarded FROM mlflow_replay WHERE scope=$1 AND original_id=$2 AND command=$3',[scope,originalId,command]);
        if (existing) { await db.query('COMMIT'); return existing.guarded===prepared ? existing.delivery_id : null; }
        if (!policy?.enabled) { await db.query('ROLLBACK'); return null; }
        await db.query(`INSERT INTO mlflow_delivery(id,scope,subscriber,revision,body,timestamp,signing_key_ref,active)
          VALUES($1,$2,$3,$4,$5,$6,$7,$8)`,[id,scope,original.subscriber,policy.revision,original.body,original.timestamp,policy.signing_key_ref,!prepared]);
        await db.query("INSERT INTO mlflow_replay VALUES($1,$2,$3,$4,'fixture-replay-admin',$5)",[scope,originalId,command,id,prepared]);
        await db.query('COMMIT');
        return id;
      } catch(error) { await db.query('ROLLBACK'); throw error; }
    },
  };
}
