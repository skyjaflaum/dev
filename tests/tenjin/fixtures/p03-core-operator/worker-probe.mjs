import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { createInterface } from 'node:readline';
import { DatabaseSync } from 'node:sqlite';
import core from '../../../../workers/tenjin--core/workers/core/index.mjs';
import gateway from '../../../../workers/tenjin--gateway/workers/gateway/index.mjs';
import transfer from '../../../../workers/tenjin--transfer/workers/artifacts/transfer.mjs';

const origin = 'https://p03-operator.invalid';
const token = ['fixture', 'local', 'operator', '7'.repeat(16)].join('-');
const ids = {
  completed: '00000000-0000-4000-8000-000000000001',
  ambiguous: '00000000-0000-4000-8000-000000000002',
  expired: '00000000-0000-4000-8000-000000000003',
  absent: '00000000-0000-4000-8000-000000000004',
};
const paths = new Set([
  '/internal/artifacts/expire/alpha',
  '/internal/artifacts/expire/beta',
  ...Object.values(ids).map(id => '/internal/artifacts/reconcile/' + id),
]);
const schema = new URL('../../../../workers/tenjin--core/workers/core/', import.meta.url);
const generation = id => ({ uploadId: id, providerUploadId: 'provider-' + id, key: 'generations/' + id });

function initialize(db) {
  for (const name of ['schema.sql', 'artifacts.sql']) {
    db.exec(readFileSync(new URL(name, schema), 'utf8'));
  }
  db.exec(`CREATE TABLE runs (run_id TEXT PRIMARY KEY, experiment_id TEXT NOT NULL);
    INSERT INTO runs VALUES ('run', 'alpha'), ('other', 'beta');
    INSERT INTO permissions VALUES ('operator', 'alpha', 'upload');`);
  db.prepare("INSERT INTO credentials VALUES ('operator', ?, 0, unixepoch() + 3600)")
    .run(createHash('sha256').update(token).digest('hex'));
  const add = db.prepare(`INSERT INTO artifact_uploads
    (upload_id, experiment_id, run_id, path, object_key, num_parts, provider_upload_id,
      upload_expires_at, claim_expires_at, state)
    VALUES (?, 'alpha', 'run', 'artifact.bin', ?, 1, ?, 1, ?, ?)`);
  for (const [name, state, claimExpiry] of [
    ['completed', 'completing', 1],
    ['ambiguous', 'completing', 1],
    ['expired', 'uploading', null],
  ]) {
    const object = generation(ids[name]);
    add.run(object.uploadId, object.key, object.providerUploadId, claimExpiry, state);
  }
}

function databaseBinding(db) {
  return {
    prepare(query) {
      const statement = db.prepare(query);
      return {
        bind(...params) {
          return {
            first: () => statement.get(...params),
            run: () => ({ meta: statement.run(...params) }),
            all: () => ({ results: statement.all(...params) }),
          };
        },
      };
    },
  };
}

async function workerBindings(db, effects) {
  const keys = await crypto.subtle.generateKey('Ed25519', false, ['sign', 'verify']);
  const GRANT_KEY_ID = 'p03-fixture';
  const storage = {
    async fetch(request) {
      assert.equal(request.method, 'POST');
      const operation = await request.json();
      if (request.url === 'http://storage.internal/abort') {
        assert.deepEqual(operation, generation(ids.expired));
        effects.abort++;
        return Response.json({});
      }
      assert.equal(request.url, 'http://storage.internal/inspect');
      assert.ok([ids.completed, ids.ambiguous].includes(operation.uploadId));
      assert.deepEqual(operation, generation(operation.uploadId));
      effects.inspect++;
      const writeId = operation.uploadId === ids.ambiguous ? ids.absent : operation.uploadId;
      return Response.json({ state: 'complete', writeId, size: 17 });
    },
  };
  const coreEnv = {
    DB: databaseBinding(db),
    GRANT_KEY_ID,
    GRANT_SIGNING_KEY: keys.privateKey,
    TRANSFER: {
      fetch: request => transfer.fetch(request, { GRANT_KEY_ID, GRANT_VERIFY_KEY: keys.publicKey, STORAGE: storage }),
    },
  };
  const gatewayEnv = {
    CORE: {
      fetch(request) {
        effects.gatewayCore++;
        return core.fetch(request, coreEnv);
      },
    },
  };
  return { coreEnv, gatewayEnv };
}

async function receive(input, db, effects, bindings) {
  assert.ok(input && typeof input === 'object' && !Array.isArray(input));
  if (input.target === 'snapshot') {
    assert.deepEqual(Object.keys(input), ['target']);
    const select = db.prepare('SELECT state, size, claim_fence FROM artifact_uploads WHERE upload_id = ?');
    const rows = Object.fromEntries(['completed', 'ambiguous', 'expired'].map(name => [name, select.get(ids[name])]));
    return { rows, effects };
  }
  assert.deepEqual(Object.keys(input).sort(), ['authorization', 'method', 'target', 'url']);
  assert.ok(input.target === 'core' || input.target === 'gateway');
  assert.equal(input.method, 'POST');
  assert.equal(input.authorization, 'Bearer ' + token);
  assert.ok(typeof input.url === 'string' && input.url.length <= 256);
  const url = new URL(input.url);
  assert.ok(paths.has(url.pathname));
  assert.equal(input.url, origin + url.pathname);
  const request = new Request(input.url, {
    method: input.method,
    headers: { Authorization: input.authorization },
  });
  const response = input.target === 'core'
    ? await core.fetch(request, bindings.coreEnv)
    : await gateway.fetch(request, bindings.gatewayEnv);
  return { status: response.status, body: await response.json() };
}

async function main() {
  const db = new DatabaseSync(':memory:');
  const effects = { inspect: 0, abort: 0, gatewayCore: 0, ambientFetch: 0 };
  globalThis.fetch = async () => {
    effects.ambientFetch++;
    throw new Error('Ambient network access denied in P03 probe');
  };
  // Reserve stdout for the response protocol. The probe does not collect Worker telemetry.
  console.info = () => {};
  try {
    initialize(db);
    const bindings = await workerBindings(db, effects);
    const messages = createInterface({ input: process.stdin, terminal: false, crlfDelay: Infinity });
    let count = 0;
    for await (const line of messages) {
      assert.ok(++count <= 32 && line.length <= 2048);
      const result = JSON.stringify(await receive(JSON.parse(line), db, effects, bindings));
      assert.ok(result.length <= 4096);
      process.stdout.write(result + '\n');
    }
  } finally {
    db.close();
  }
}

try {
  await main();
} catch {
  console.error('P03 Worker probe rejected the fixture input or failed its local assertion');
  process.exitCode = 1;
}
