import { createHash, randomBytes } from 'node:crypto';
import { readFile, writeFile } from 'node:fs/promises';
import { basename, dirname, isAbsolute, join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { attemptCanary, bodyCanary, queryCanary } from './p02/canaries.mjs';

const coreModules = [
  'worker.mjs',
  'release/worker.mjs',
  'release/routes.mjs',
  'workers/core/tracking.mjs',
  'release/telemetry.mjs',
];
const gatewayModules = [
  'worker.mjs',
  'tenjin--gateway/release/worker.mjs',
  'tenjin--core/release/routes.mjs',
  'tenjin--core/release/telemetry.mjs',
];
const compatibilityDate = '2026-12-06';

async function modulesAt(entrypoint, paths) {
  if (basename(entrypoint) !== 'worker.mjs') throw new Error('Unexpected Tenjin artifact entrypoint.');
  const directory = dirname(entrypoint);
  return Promise.all(paths.map(async path => ({
    type: 'ESModule', path, contents: await readFile(join(directory, path), 'utf8'),
  })));
}

async function statements(db, source) {
  for (const statement of source.split(';').filter(part => part.trim())) {
    await db.prepare(statement).run();
  }
}

async function seedP02(db, coreEntrypoint, credentials) {
  const sqlRoot = join(dirname(coreEntrypoint), 'workers', 'core');
  await statements(db, await readFile(join(sqlRoot, 'schema.sql'), 'utf8'));
  const schema = await readFile(join(sqlRoot, 'tracking.sql'), 'utf8');
  const trigger = 'CREATE TRIGGER experiment_creation_apply AFTER INSERT ON experiment_creation BEGIN';
  const [before, after] = schema.split(trigger);
  const [body, remaining] = after.split('\nEND;');
  await statements(db, before);
  await db.prepare(trigger + body + '\nEND').run();
  await statements(db, remaining);
  for (const { id, token, lifetime } of credentials) {
    const digest = createHash('sha256').update(token).digest('hex');
    await db.prepare('INSERT INTO credentials VALUES (?, ?, 0, ?)').bind(
      id, digest, Math.floor(Date.now() / 1000) + lifetime,
    ).run();
  }
  await db.prepare('INSERT INTO experiment_creators VALUES (?)').bind('fixture').run();
}

function credential(id, lifetime) {
  return { id, lifetime, token: 'p02-fixture-' + randomBytes(24).toString('hex') };
}

export async function start({ workers, scratch, exerciseResponseLoss = false }) {
  if (process.platform !== 'linux') throw new Error('Run the Tenjin fixture in its isolated Linux guest.');
  const interfaces = (await readFile('/proc/net/dev', 'utf8')).split('\n').slice(2)
    .filter(Boolean).map(line => line.split(':')[0].trim());
  if (interfaces.length !== 1 || interfaces[0] !== 'lo') {
    throw new Error('The Tenjin fixture requires a network namespace with only loopback.');
  }
  const gateway = workers['tenjin--gateway'];
  const core = workers['tenjin--core'];
  const metadata = JSON.parse(await readFile(join(dirname(core), '..', 'package.json'), 'utf8'));
  const workspace = JSON.parse(await readFile(new URL('../../workers/tenjin--core/package.json', import.meta.url), 'utf8'));
  if (metadata.name !== '@skyjaflaum/tenjin-core' || metadata.name !== workspace.skyjaflaum?.packForTests?.name
    || metadata.version !== workspace.version || metadata.version !== workspace.skyjaflaum?.packForTests?.version
    || metadata.main !== 'dist/worker.mjs') {
    throw new Error('Extract the verified Tenjin Core archive for this source revision before starting the fixture.');
  }
  const active = credential('fixture', 300);
  const inaccessible = exerciseResponseLoss ? [credential('expired', -1), credential('unscoped', 300)] : [];
  const controls = process.env.TENJIN_OBSERVATION_CONTROLS;
  if (!controls || !isAbsolute(controls)) throw new Error('Set an absolute path for private observation controls.');
  await writeFile(controls, JSON.stringify({
    compatibilityDate,
    sentinels: [active.token, ...inaccessible.map(item => item.token), attemptCanary, bodyCanary, queryCanary],
  }), { flag: 'wx', mode: 0o600 });
  const override = process.env.TENJIN_MINIFLARE_MODULE;
  if (override && !isAbsolute(override)) throw new Error('The pinned Miniflare path must be absolute.');
  const moduleName = override ? pathToFileURL(override).href : 'miniflare';
  const { convertV4MiniflareOptions, Miniflare } = await import(moduleName);
  const options = convertV4MiniflareOptions({
    host: '127.0.0.1',
    port: 0,
    cf: false,
    verbose: false,
    logRequests: false,
    unsafeLocalExplorer: false,
    unsafeObservability: false,
    unsafeRuntimeEnv: {},
    workers: [
      {
        name: 'gateway',
        compatibilityDate,
        unsafeRegisterWorker: false,
        modules: await modulesAt(gateway, gatewayModules),
        serviceBindings: { CORE: exerciseResponseLoss ? 'fault' : 'core' },
        bindings: { TENJIN_TRACKING_OBSERVE: 'fixture-v1' },
        outboundService: 'deny-egress',
      },
      {
        name: 'core',
        compatibilityDate,
        unsafeRegisterWorker: false,
        modules: await modulesAt(core, coreModules),
        bindings: { TENJIN_TRACKING_OBSERVE: 'fixture-v1' },
        d1Databases: { DB: 'p02-fixture' },
        outboundService: 'deny-egress',
      },
      ...(exerciseResponseLoss ? [{
        name: 'fault',
        compatibilityDate,
        unsafeRegisterWorker: false,
        modules: [{
          type: 'ESModule',
          path: 'metric-fault-worker.mjs',
          contents: await readFile(new URL('p02/metric-fault-worker.mjs', import.meta.url), 'utf8'),
        }],
        serviceBindings: { CORE: 'core' },
        d1Databases: { DB: 'p02-fixture' },
        outboundService: 'deny-egress',
      }] : []),
      {
        name: 'deny-egress',
        compatibilityDate,
        unsafeRegisterWorker: false,
        modules: true,
        script: 'export default { fetch() { return new Response(null, { status: 403 }); } };',
      },
    ],
  });
  const runtime = new Miniflare({ ...options, resourceTmpPath: scratch });
  try {
    const db = await runtime.getD1Database('DB', 'core');
    await seedP02(db, core, [active, ...inaccessible]);
    const endpoint = await runtime.ready;
    if (endpoint.protocol !== 'http:' || endpoint.hostname !== '127.0.0.1') {
      throw new Error('Expected an ephemeral loopback Tenjin fixture.');
    }
    return {
      env: {
        TENJIN_P02_SCRATCH: scratch,
        TENJIN_P02_TOKEN: active.token,
        ...(exerciseResponseLoss ? {
          TENJIN_P02_EXPIRED_TOKEN: inaccessible[0].token,
          TENJIN_P02_UNSCOPED_TOKEN: inaccessible[1].token,
        } : {}),
        TENJIN_P02_URL: endpoint.origin,
      },
      async readback() {
        const rows = [
          ['experiments', 'SELECT COUNT(*) AS count FROM experiments'],
          ['runs', 'SELECT COUNT(*) AS count FROM runs'],
          ['parameters', 'SELECT COUNT(*) AS count FROM run_params'],
          ['blueParameters', "SELECT COUNT(*) AS count FROM run_params WHERE key='color' AND value='blue'"],
          ['metrics', 'SELECT COUNT(*) AS count FROM run_metrics'],
        ];
        return Object.fromEntries(await Promise.all(rows.map(async ([name, sql]) =>
          [name, await db.prepare(sql).first('count')])));
      },
      close: () => runtime.dispose(),
    };
  } catch (error) {
    await runtime.dispose();
    throw error;
  }
}
