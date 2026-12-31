import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';

assert.equal(process.env.TENJIN_T04_LOCAL, '1', 'Run this fixture only in its offline loopback profile');
const { Miniflare } = await import(pathToFileURL(process.env.MINIFLARE_MODULE).href);
const root = new URL('../../../../', import.meta.url);
const file = (path) => readFileSync(new URL(path, root));
const fixture = readFileSync(new URL('./tracking-list.mjs.fixture', import.meta.url));
assert.equal(createHash('sha256').update(fixture).digest('hex'),
  '6bd28abaaf099e93ee00dd5437ae1228909dd945be107a46c622d88ef521b78d');
const { checkTrackingLists } = await import(`data:text/javascript;base64,${fixture.toString('base64')}`);

const gateway = 'workers/tenjin--gateway/';
const core = 'workers/tenjin--core/';
const observer = 'workers/observability.mjs';
const gatewayEntry = 'workers/gateway/index.mjs';
const coreEntry = 'workers/core/index.mjs';
const modules = (prefix, paths) => Object.fromEntries(paths.map((path) => [
  path, { type: 'esm', contents: file(prefix + path).toString('utf8') },
]));
const date = '2026-12-06';
const runtime = new Miniflare({
  host: '127.0.0.1', port: 0, cf: false, telemetry: { enabled: false },
  workers: [
    { config: {
      name: 'gateway', compatibilityDate: date,
      manifest: { mainModule: gatewayEntry, modules: modules(gateway, [observer, gatewayEntry]) },
      env: { CORE: { type: 'worker', worker: 'core' } },
    } },
    { config: {
      name: 'core', compatibilityDate: date,
      manifest: { mainModule: coreEntry, modules: modules(core, [
        observer, coreEntry, 'workers/core/artifacts.mjs', 'workers/core/tracking.mjs',
        'workers/core/registry.mjs', 'workers/artifacts/grant.mjs',
      ]) },
      env: {
        DB: { type: 'd1', id: 't04-catalog-fixture' },
        SEARCH_CURSOR_KEY: { type: 'text', value: 'b1'.repeat(32) },
      },
    } },
  ],
});
try {
  const db = await runtime.getD1Database('DB', 'core');
  for (const path of [
    'schema.sql', 'tracking.sql', 'artifacts.sql', 'registry.sql',
    'migrations/0004_local_transactions.sql', 'migrations/0005_lineage.sql',
  ]) {
    const sql = file(core + 'workers/core/' + path).toString('utf8').replace(/^--.*$/gm, '');
    const statements = sql.match(/\s*CREATE TRIGGER[\s\S]*?\nEND;|[^;]+;/g) ?? [];
    assert.ok(statements.length);
    for (const statement of statements) await db.prepare(statement).run();
  }
  const token = crypto.randomUUID();
  const digest = createHash('sha256').update(token).digest('hex');
  await db.prepare("INSERT INTO credentials VALUES ('test', ?, 0, unixepoch()+300)").bind(digest).run();
  await db.prepare("INSERT INTO experiments VALUES ('alpha','visible'),('other','neighbor')").run();
  await db.prepare("INSERT INTO runs VALUES ('run1','alpha','user',1,'report run'),('run2','other','user',1,'hidden')").run();
  await db.prepare("INSERT INTO logged_models VALUES ('m','alpha','run1','weights','model',1)").run();
  const setRead = async (enabled) => {
    const statement = enabled ? "INSERT INTO permissions VALUES ('test','alpha','read')"
      : "DELETE FROM permissions WHERE credential_id='test' AND experiment_id='alpha' AND action='read'";
    const result = await db.prepare(statement).run();
    assert.equal(result.meta.changes, 1);
  };
  await setRead(true);
  const size = 123;
  for (const item of ['model/report.html', 'ordinary/report.html']) {
    await db.prepare(`INSERT INTO artifact_uploads
      (upload_id,experiment_id,run_id,path,object_key,num_parts,state,size)
      VALUES (?,'alpha','run1',?,?,1,'available',?)`).bind(item, item, item, size).run();
  }
  const address = await runtime.ready;
  assert.equal(address.hostname, '127.0.0.1');
  await checkTrackingLists({ db, base: address.origin, token, setRead, size });
  assert.equal(await db.prepare('SELECT count(*) FROM artifact_uploads').first('count(*)'), 107);
  assert.equal(await db.prepare(
    "SELECT count(*) FROM permissions WHERE credential_id='test' AND experiment_id='alpha' AND action='read'",
  ).first('count(*)'), 1);
  console.log('TENJIN_T04 durable catalog rows=107 restored read grant=1');
} finally {
  await runtime.dispose();
}
