import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { createHash, randomBytes } from 'node:crypto';
import { once } from 'node:events';
import { readFile } from 'node:fs/promises';
import { test } from 'node:test';
import { setTimeout as delay } from 'node:timers/promises';
import { fileURLToPath } from 'node:url';
import { convertV4MiniflareOptions, Miniflare } from 'miniflare';
import pg from 'pg';
import { compatibilityDate, compatibilityFlags } from './config.mjs';
import { receiverServer } from './receiver.mjs';
import { dispatch } from './dispatch.mjs';
import { origin as createOrigin } from '../outbound-local/origin.mjs';
import { verifyProtectedEqual } from './safe-fixture-check.mjs';

const scopeA = '01000000-0000-4000-8000-000000000001';
const scopeB = '01000000-0000-4000-8000-000000000002';
const eventId = (n) => '02000000-0000-4000-8000-' + String(n).padStart(12, '0');
const receiver = 'https://receiver.example.invalid/aethersprite';
const signer = 'https://signer.example.invalid/v1/secret/data/aethersprite/trial';
const route = new URL(receiver).pathname;
const leaf = new URL(signer).pathname;
const type = 'status.page.published';
const cron = '* * * * *';
const key = randomBytes(32).toString('base64');
const tokenA = randomBytes(32).toString('base64url');
const tokenB = randomBytes(32).toString('base64url');
const signerToken = randomBytes(32).toString('base64url');
const config = Object.fromEntries(['PORT', 'PASSWORD', 'KEY', 'CERT'].map((name) =>
  [name, process.env['AETHERSPRITE_FIXTURE_' + name]]));
const role = (name) => 'aethersprite_trial_' + name;
const sql = (path) => readFile(new URL(path, import.meta.url), 'utf8');
const url = (user, password, db) => `postgresql://${user}:${password}@127.0.0.1:${config.PORT}/${db}`;
const wire = (n, scope = scopeA, tier = 'alpha', bytes) => ({
  event_id: eventId(n), application_id: scope, event_type: type, occurred_at: '2026-01-01T00:00:00Z',
  payload: bytes ? bytes.toString('base64') : '{\n "glyph": "☃" }\n',
  payload_content_type: bytes ? 'application/octet-stream+base64' : 'application/json', labels: {tier},
});

async function waitFor(read) {
  for (let retry = 0; retry < 50; retry++) {
    const value = await read();
    if (value) return value;
    await delay(120);
  }
  assert.fail('timed out waiting for local committed evidence');
}

test('deployable Worker bundles against scoped PostgreSQL and a controlled HTTPS receiver', {timeout: 50_000}, async (t) => {
  assert(Object.values(config).every(Boolean), 'start the isolated fixture with bash run-smoke.sh');
  const db = (name, user = 'fixture', password = config.PASSWORD) =>
    new pg.Pool({connectionString: url(user, password, name), connectionTimeoutMillis: 2_000});
  const pools = [];
  const track = (pool) => { pools.push(pool); return pool; };
  const origin = track(db('origin'));
  const effects = track(db('receiver'));
  t.after(async () => { await Promise.all(pools.map((pool) => pool.end())); });
  const passwords = Object.fromEntries(['admit', 'dispatch', 'receiver', 'verify'].map((name) =>
    [name, randomBytes(18).toString('hex')]));
  for (const [name, password] of Object.entries(passwords)) {
    await origin.query(`CREATE ROLE ${role(name)} LOGIN PASSWORD '${password}'`);
  }
  await origin.query(await sql('../outbound-local/origin.sql'));
  await origin.query(await sql('./origin-grants.sql'));
  await effects.query(await sql('./receiver.sql'));
  await effects.query(await sql('./receiver-grants.sql'));
  for (const tier of ['alpha', 'beta']) {
    await origin.query(`INSERT INTO subscription(id,application_id,event_type,required_labels,receiver,key_ref,key_version)
      VALUES ($1,$2,$3,$4,$5,$6,1)`, [tier, scopeA, type, {tier}, receiver, leaf]);
  }
  // Installed only in the disposable origin by the fixture owner.
  await origin.query(`CREATE FUNCTION reject_fixture_attempt() RETURNS trigger LANGUAGE plpgsql AS
    $$ BEGIN IF NEW.event_id = '${eventId(9)}' THEN RAISE EXCEPTION 'fixture interruption'; END IF; RETURN NEW; END; $$;
    CREATE TRIGGER reject_fixture_attempt AFTER INSERT ON attempt FOR EACH ROW EXECUTE FUNCTION reject_fixture_attempt();`);
  const verifiedOrigin = track(db('origin', role('verify'), passwords.verify));
  const verifiedEffects = track(db('receiver', role('verify'), passwords.verify));
  const apiRole = track(db('origin', role('admit'), passwords.admit));
  const dispatchRole = track(db('origin', role('dispatch'), passwords.dispatch));
  const receiverRole = track(db('receiver', role('receiver'), passwords.receiver));
  const [cert, tlsKey] = await Promise.all([readFile(config.CERT), readFile(config.KEY)]);
  const dropped = new Set([eventId(4)]);
  const received = new Map();
  const server = receiverServer({cert, key: tlsKey, pool: receiverRole, route, keys: [{version: 1, secret: key}],
    async afterEffect(request, response) {
      const id = request.headers.get('x-event-id');
      const {receipt} = await response.json();
      received.set(id, [...(received.get(id) ?? []), receipt]);
      return dropped.delete(id);
    },
  });
  server.listen(0, '127.0.0.1');
  await once(server, 'listening');
  t.after(() => new Promise((resolve) => server.close(resolve)));

  const signerDeny = {value: false};
  const worker = (name, accessRole) => ({
    name, modules: true, scriptPath: fileURLToPath(new URL('dist/' + name + '.js', import.meta.url)),
    compatibilityDate, compatibilityFlags,
    hyperdrives: {ORIGIN: url(role(accessRole), passwords[accessRole], 'origin')},
  });
  const local = new Miniflare(convertV4MiniflareOptions({workers: [
    {...worker('producer', 'admit'), bindings: {SCOPE_A: scopeA, SCOPE_B: scopeB,
      PRODUCER_TOKEN_A: tokenA, PRODUCER_TOKEN_B: tokenB}},
    {...worker('background', 'dispatch'), bindings: {SIGNING_SCOPE: scopeA, SIGNER_URL: signer,
      SIGNER_TOKEN: signerToken, RECEIVER_URL: receiver},
    queueProducers: {HINTS: 'trial-hints'},
    queueConsumers: {'trial-hints': {maxBatchSize: 1, maxBatchTimeout: 1, maxRetries: 1}},
    serviceBindings: {
      SIGNER(request) {
        assert.equal(request.url, signer + '?version=1');
        assert.equal(request.headers.get('x-vault-token'), signerToken);
        return signerDeny.value ? new Response(null, {status: 404}) :
          Response.json({data: {metadata: {version: 1}, data: {key}}}, {headers: {'cache-control': 'no-store'}});
      },
      RECEIVER: {external: {address: '127.0.0.1:' + server.address().port, https: {
        certificateHost: new URL(receiver).hostname,
        tlsOptions: {trustBrowserCas: false, trustedCertificates: [cert.toString()]},
      }}},
    }},
  ]}));
  t.after(() => local.dispose());
  const producer = await local.getWorker('producer');
  const background = await local.getWorker('background');
  const hints = await local.getQueueProducer('HINTS', 'background');
  const schedule = async () => {
    const result = await background.scheduled({cron});
    assert.equal(result.outcome, 'ok');
  };
  const post = (event, token = tokenA, slash = false) => producer.fetch('https://trial.example.invalid/api/v1/event' + (slash ? '/' : ''),
    {method: 'POST', body: JSON.stringify(event), headers: {authorization: 'Bearer ' + token, 'content-type': 'application/json'}});
  const attempts = (n) => verifiedOrigin.query(`SELECT attempt.*, outbox.published_at FROM attempt JOIN outbox ON outbox.attempt_id = attempt.id
    WHERE event_id = $1 ORDER BY id`, [eventId(n)]).then(({rows}) => rows);
  const effect = (n) => verifiedEffects.query('SELECT * FROM effect WHERE event_id = $1', [eventId(n)]).then(({rows}) => rows);

  await t.test('populated legacy event table gains opaque references without changing existing values', async () => {
    const client = await origin.connect();
    try {
      await client.query('BEGIN');
      await client.query('CREATE TEMP TABLE event (id integer PRIMARY KEY, value text NOT NULL) ON COMMIT DROP');
      await client.query("INSERT INTO event VALUES (1, 'one'), (2, 'two')");
      await client.query(await sql('./ordinary-observation-upgrade.sql'));
      await client.query(await sql('./ordinary-observation-upgrade.sql'));
      const {rows} = await client.query('SELECT id,value,observation_ref FROM event ORDER BY id');
      assert.deepEqual(rows.map(({id,value}) => ({id,value})), [{id:1,value:'one'}, {id:2,value:'two'}]);
      assert.ok(rows.every(row => /^[0-9a-f-]{36}$/.test(row.observation_ref)));
      assert.notEqual(rows[0].observation_ref, rows[1].observation_ref);
      await client.query('ALTER TABLE event ALTER COLUMN observation_ref DROP DEFAULT, ALTER COLUMN observation_ref DROP NOT NULL');
      await client.query('SAVEPOINT drift_test');
      await assert.rejects(client.query(await sql('./ordinary-observation-upgrade.sql')), {code:'P0001'});
      await client.query('ROLLBACK TO SAVEPOINT drift_test');
    } finally {
      await client.query('ROLLBACK');
      client.release();
    }
  });

  await t.test('retention stays disabled and serving roles cannot delete owed bytes', async () => {
    const producerArtifact = await import('./dist/producer.js');
    const backgroundArtifact = await import('./dist/background.js');
    assert.deepEqual(Object.keys(producerArtifact.default).sort(), ['fetch']);
    assert.deepEqual(Object.keys(backgroundArtifact.default).sort(), ['queue', 'scheduled']);
    const submitted = {...wire(8), payload: '{"probe":"synthetic-retention-canary"}'};
    assert.equal((await post(submitted)).status, 201);
    const snapshot = async () => (await origin.query(
      `SELECT e.payload AS event_payload, a.id AS attempt_id, a.state AS attempt_state,
              a.epoch AS attempt_epoch, o.attempt_id AS outbox_attempt_id, o.published_at AS outbox_published_at
         FROM event e JOIN attempt a USING(event_id) JOIN outbox o ON a.id=o.attempt_id WHERE e.event_id=$1`,
      [eventId(8)])).rows;
    const before = await snapshot();
    assert.equal(before.length, 1);
    assert.equal(before[0].attempt_state, 'pending');
    assert.equal(before[0].outbox_published_at, null);
    verifyProtectedEqual(before[0].event_payload, Buffer.from(submitted.payload));
    assert.equal((await effect(8)).length, 0);
    assert.deepEqual((await origin.query("SELECT tgname,tgenabled FROM pg_trigger WHERE NOT tgisinternal ORDER BY tgname")).rows,
      [{tgname:'reject_fixture_attempt',tgenabled:'O'}]);
    assert.equal((await effects.query("SELECT 1 FROM pg_trigger WHERE NOT tgisinternal")).rowCount, 0);
    for (const pool of [origin, effects]) {
      for (const query of [
        "SELECT 1 FROM pg_event_trigger WHERE evtenabled <> 'D'",
        "SELECT 1 FROM pg_extension WHERE extname <> 'plpgsql'",
        "SELECT 1 FROM pg_proc p JOIN pg_namespace n ON n.oid=p.pronamespace WHERE n.nspname NOT IN ('pg_catalog','information_schema') AND p.prosecdef",
        "SELECT 1 FROM pg_rules WHERE schemaname='public'",
      ]) assert.equal((await pool.query(query)).rowCount, 0);
    }
    assert.equal((await origin.query("SELECT has_database_privilege('aethersprite_trial_receiver','origin','CONNECT') AS allowed")).rows[0].allowed, false);
    for (const path of ['/internal/retention', '/internal/purge', '/api/v1/retention', '/internal/retention/']) {
      for (const method of ['POST', 'DELETE']) {
        const response = await producer.fetch('https://trial.example.invalid' + path + '?probe=synthetic-query-canary',
          {method, headers: {authorization: 'Bearer ' + tokenA, 'x-fixture-canary':'synthetic-header-canary'}});
        assert.equal(response.status, 404);
      }
    }
    for (const pool of [apiRole, dispatchRole, verifiedOrigin]) {
      const {rows:[roleGrants]} = await pool.query(
        "SELECT has_column_privilege(current_user,'event','payload','UPDATE') AS writable, has_schema_privilege(current_user,'public','CREATE') AS can_create, rolsuper OR rolcreaterole AS elevated FROM pg_roles WHERE rolname=current_user");
      assert.deepEqual(roleGrants, {writable:false, can_create:false, elevated:false});
      for (const table of ['event', 'attempt', 'outbox']) {
        const {rows: [grants]} = await pool.query(
          "SELECT has_table_privilege(current_user, $1, 'DELETE') AS can_delete, has_table_privilege(current_user, $1, 'TRUNCATE') AS can_truncate, has_table_privilege(current_user, $1, 'TRIGGER') AS can_trigger",
          [table]);
        assert.equal(grants.can_delete, false);
        assert.equal(grants.can_truncate, false);
        assert.equal(grants.can_trigger, false);
        const client = await pool.connect();
        try {
          for (const query of [`DELETE FROM ${table}`, `TRUNCATE TABLE ${table} CASCADE`, "UPDATE event SET payload='x'"]) {
            await client.query('BEGIN');
            try { await assert.rejects(client.query(query), {code: '42501'}); }
            finally { await client.query('ROLLBACK'); }
          }
        } finally { client.release(); }
      }
    }
    verifyProtectedEqual(await snapshot(), before);
    assert.equal((await effect(8)).length, 0);
    await schedule();
    await waitFor(async () => (await attempts(8))[0]?.state === 'succeeded');
    assert.equal((await attempts(8))[0].id, before[0].attempt_id);
    assert.equal((await attempts(8)).length, 1);
    verifyProtectedEqual((await snapshot())[0].event_payload, Buffer.from(submitted.payload));
    const done = await effect(8);
    assert.equal(done.length, 1);
    verifyProtectedEqual(done[0].sha, createHash('sha256').update(submitted.payload).digest('hex'));
    await schedule();
    // Observe beyond two configured local batch timeouts. This bounds the
    // observation; it is not a provider-level proof that the Queue is empty.
    await delay(2_500);
    verifyProtectedEqual(await effect(8), done);
    assert.equal(received.get(eventId(8)).length, 1);
  });

  await t.test('separate login grants and bounded scoped admission with atomic rollback', async () => {
    await assert.rejects(apiRole.query("UPDATE attempt SET state = 'failed'"), {code: '42501'});
    await assert.rejects(dispatchRole.query("DELETE FROM event"), {code: '42501'});
    await assert.rejects(verifiedOrigin.query('SELECT payload FROM event'), {code: '42501'});
    await assert.rejects(verifiedEffects.query('DELETE FROM effect'), {code: '42501'});
    assert.equal((await post(wire(1), tokenB)).status, 403);
    assert.equal((await post(wire(9))).status, 503);
    assert.equal((await verifiedOrigin.query('SELECT event_id FROM event WHERE event_id=$1', [eventId(9)])).rowCount, 0);
    assert.deepEqual(await attempts(9), []);
    const admitted = await Promise.all([post(wire(1)), post(wire(1, scopeB), tokenB, true)]);
    assert.deepEqual(admitted.map((entry) => entry.status).sort(), [201, 409]);
    const denied = admitted.find((entry) => entry.status === 409);
    assert.equal((await denied.json()).id, 'EventIdUnavailable');
    assert.equal((await post(wire(2), tokenA, true)).status, 201);
    const firstRef = (await origin.query('SELECT observation_ref FROM event WHERE event_id=$1', [eventId(2)])).rows[0].observation_ref;
    const change = await post({...wire(2), payload: '{"changed":true}'});
    assert.equal(change.status, 409);
    assert.equal((await change.json()).id, 'EventBodyConflict');
    assert.equal((await post(wire(2))).status, 409);
    const duplicateRef = (await origin.query('SELECT observation_ref FROM event WHERE event_id=$1', [eventId(2)])).rows[0].observation_ref;
    assert.equal(duplicateRef, firstRef);
    console.info(JSON.stringify({event:'fixture_origin_readback', operation_ref:firstRef, outcome:'one_committed_event'}));
    assert.equal((await post(wire(3, scopeB, 'none'), tokenB, true)).status, 201);
    assert.deepEqual(await attempts(3), []);
    // Simulate a caller losing the response after the real Worker returns.
    await post(wire(12, scopeB, 'none'), tokenB);
    const lostRetry = await post(wire(12, scopeB, 'none'), tokenB);
    assert.equal(lostRetry.status, 409);
    assert.equal((await lostRetry.json()).id, 'EventAlreadyIngested');
    assert.equal((await origin.query('SELECT 1 FROM event WHERE event_id=$1', [eventId(12)])).rowCount, 1);
    assert.deepEqual(await attempts(12), []);
    assert.equal((await attempts(2)).length, 1);
    // Never let the foreign scope in the concurrency race generate delivery work.
    if ((await attempts(1)).length) await origin.query("UPDATE attempt SET state='failed' WHERE event_id=$1", [eventId(1)]);
  });

  await t.test('retry settlement commits one successor and outbox before publication', async () => {
    for (const [number, responseStatus, expectedDelay] of [[6, 503, 3_000], [7, 429, 12_000]]) {
      assert.equal((await post(wire(number))).status, 201);
      const [initial] = await attempts(number);
      const now = Date.now();
      const store = createOrigin(dispatchRole, () => now, {leaseMilliseconds: 30_000});
      const claimed = await store.claim(initial.id);
      assert.ok(claimed);
      let sends = 0;
      const result = await dispatch({
        attempt: claimed, store, clock: () => now, receiverUrl: receiver, signerUrl: signer,
        signerToken, scope: scopeA,
        signerService: {async fetch() {
          return Response.json({data: {metadata: {version: 1}, data: {key}}}, {headers: {'cache-control': 'no-store'}});
        }},
        receiverService: {async fetch() { sends++; return new Response(null, {status: responseStatus, headers: {'retry-after':'12'}}); }},
      });
      assert.equal(result.outcome, 'retry');
      assert.equal(result.settled, true);
      assert.equal(sends, 1);
      const rows = await attempts(number);
      assert.equal(rows.length, 2);
      assert.equal(rows[0].state, 'retried');
      assert.equal(rows[1].state, 'pending');
      assert.equal(rows[1].previous, rows[0].id);
      assert.equal(Number(rows[1].due_at), now + expectedDelay);
      assert.equal(rows[1].published_at, null);
      const earlyStore = createOrigin(dispatchRole, () => now + expectedDelay - 1, {leaseMilliseconds: 30_000});
      assert.equal(await earlyStore.claim(rows[1].id), undefined);
      assert.equal(await store.settle(claimed, 'retry'), false);
      assert.equal((await attempts(number)).length, 2);
      // The fixture owner contains the intentionally unpublished obligation.
      await origin.query("UPDATE attempt SET state='failed' WHERE id=$1", [rows[1].id]);
    }
  });

  await t.test('a killed settlement process leaves a committed retry for independent repair', async () => {
    assert.equal((await post(wire(11))).status, 201);
    const [initial] = await attempts(11);
    const store = createOrigin(dispatchRole, Date.now, {leaseMilliseconds: 30_000});
    const claimed = await store.claim(initial.id);
    assert.ok(claimed);
    assert.equal(await store.start(claimed), true);
    const child = spawn(process.execPath, [fileURLToPath(new URL('./settlement-exit-fixture.mjs', import.meta.url))], {
      env: {PATH:process.env.PATH, FIXTURE_DB:url(role('dispatch'), passwords.dispatch, 'origin'),
        FIXTURE_ATTEMPT:claimed.id, FIXTURE_EPOCH:String(claimed.epoch)},
      stdio:['ignore','pipe','pipe'],
    });
    let stderr = '';
    child.stderr.on('data', data => { stderr += data.toString(); });
    const exit = once(child, 'exit');
    try {
      const [message] = await Promise.race([
        once(child.stdout, 'data'),
        delay(5_000).then(() => { throw new Error('settlement fixture timed out'); }),
      ]);
      assert.equal(message.toString(), 'committed\n');
      child.kill('SIGKILL');
      const [code, signal] = await exit;
      assert.equal(code, null);
      assert.equal(signal, 'SIGKILL');
      assert.equal(stderr, '');
    } finally { if (child.exitCode === null && child.signalCode === null) child.kill('SIGKILL'); }
    const rows = await attempts(11);
    assert.equal(rows.length, 2);
    assert.equal(rows[0].state, 'retried');
    assert.equal(rows[1].state, 'pending');
    assert.equal(rows[1].published_at, null);
    assert.equal((await effect(11)).length, 0);
    assert.equal(await store.claim(rows[1].id), undefined);
    await delay(Math.max(0, Number(rows[1].due_at) - Date.now()) + 50);
    await schedule();
    await waitFor(async () => (await attempts(11))[1]?.state === 'succeeded');
    assert.equal((await effect(11)).length, 1);
    assert.equal((await attempts(11)).length, 2);
  });

  await t.test('actual Queue handler delivers byte-exact signed JSON and ignores duplicate hints', async () => {
    await schedule();
    await waitFor(async () => (await attempts(2))[0].state === 'succeeded');
    assert.equal((await effect(2)).length, 1);
    assert.equal((await effect(2))[0].sha, createHash('sha256').update(wire(2).payload).digest('hex'));
    assert.equal((await effect(2))[0].key_version, 1);
    const row = (await attempts(2))[0];
    assert(row.published_at !== null);
    await hints.send({attemptId: row.id});
    await schedule();
    assert.equal((await attempts(2))[0].epoch, 1);
    assert.equal(received.get(eventId(2)).length, 1);
  });

  await t.test('independent Cron repairs a lost hint and a lost acknowledgment with one binary effect', async () => {
    const binary = Buffer.from([0, 10, 255, 46, 128, 13]);
    assert.equal((await post(wire(4, scopeA, 'beta', binary))).status, 201);
    const [{id}] = await attempts(4);
    await origin.query('UPDATE outbox SET published_at = $1 WHERE attempt_id = $2', [Date.now() - 60_000, id]);
    await schedule();
    const [first] = await attempts(4);
    assert.equal(first.state, 'leased');
    assert.equal(first.started_epoch, 1);
    const [committed] = await effect(4);
    assert.equal(committed.sha, createHash('sha256').update(binary).digest('hex'));
    await origin.query('UPDATE attempt SET lease_until = $1 WHERE id = $2', [Date.now() - 1, id]);
    await schedule();
    const [repaired] = await attempts(4);
    assert.equal(repaired.state, 'succeeded');
    assert.equal(repaired.epoch, 2);
    assert.equal((await effect(4)).length, 1);
    assert.deepEqual(received.get(eventId(4)), [committed.receipt, committed.receipt]);
  });

  await t.test('an unavailable pinned version leaves the original obligation pending recovery', async () => {
    signerDeny.value = true;
    assert.equal((await post(wire(5))).status, 201);
    const [{id}] = await attempts(5);
    await origin.query('UPDATE outbox SET published_at = $1 WHERE attempt_id = $2', [Date.now() - 60_000, id]);
    await schedule();
    const [held] = await attempts(5);
    assert.equal(held.state, 'leased');
    assert.equal(held.started_epoch, 0);
    assert.equal((await effect(5)).length, 0);
    signerDeny.value = false;
    await origin.query('UPDATE attempt SET lease_until = $1 WHERE id = $2', [Date.now() - 1, id]);
    await schedule();
    assert.equal((await attempts(5))[0].state, 'succeeded');
    assert.equal((await effect(5)).length, 1);
  });
});
