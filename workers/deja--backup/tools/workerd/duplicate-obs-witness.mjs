import { setTimeout as wait } from 'node:timers/promises';
import { performance } from 'node:perf_hooks';

const ACCEPTANCE_MS = 5_000;
const COMPLETION_MS = 30_000;
const FIRST_SQL = 'CREATE TABLE fixture (id INTEGER); INSERT INTO fixture VALUES (42);\n';
const FIXTURE = 'https://backup.internal';
const STUB = 'https://backup-stub.invalid';
const ALLOWED_FAULT = /^[a-z][a-z0-9-]{0,60}$/;

class FixtureFailure extends Error {}

function requireFixture(condition, code) {
  if (!condition) throw new FixtureFailure(code);
}

async function bounded(operation, milliseconds, code) {
  const abort = new AbortController();
  let timer;
  try {
    return await Promise.race([
      operation(abort.signal),
      new Promise((_, reject) => {
        timer = setTimeout(() => {
          reject(new FixtureFailure(code));
          abort.abort();
        }, milliseconds);
      }),
    ]);
  } finally {
    clearTimeout(timer);
  }
}

async function accept(post, expected, deadline = ACCEPTANCE_MS) {
  const started = performance.now();
  await bounded(async signal => {
    const response = await post(signal);
    requireFixture(response.status === 202, 'admission-status');
    requireFixture(response.headers.get('cache-control') === 'no-store', 'admission-cache');
    const body = await response.json();
    requireFixture(body !== null && Object.keys(body).length === 1 && body.id === expected,
      'admission-redaction-or-correlation');
  }, deadline, 'admission-timeout');
  requireFixture(performance.now() - started <= deadline, 'admission-timeout');
}

function checkCounts(counts, expected) {
  requireFixture(counts.start === expected && counts.finish === expected && counts.download === expected
    && counts.rejected === 0, 'export-effect-count');
}

async function until(read, condition, milliseconds, code) {
  await bounded(async signal => {
    while (!signal.aborted) {
      if (condition(await read(signal))) return;
      await wait(40, undefined, { signal });
    }
  }, milliseconds, code);
}

// This wrapper exists only in the fixture's in-memory ESM bundle.
// An idempotent step marks a physical Workflow execution; engine replays of this step are not new executions.
const instrumentedEntry = `
  import original, { D1BackupWorkflow } from '../../upstream/apps/backup/src/index.ts';
  export class FixtureObservedBackupWorkflow extends D1BackupWorkflow {
    async run(event, step) {
      await step.do('Record fixture Workflow execution', () =>
        this.env.BACKUP_EFFECTS.put('run/' + event.payload.id + '/' + crypto.randomUUID(), 'observed').then(() => null));
      return super.run(event, step);
    }
  }
  export default { async fetch(request, env) {
    const url = new URL(request.url);
    if (request.method === 'GET' && url.hostname === 'backup.internal' && url.pathname === '/fixture/workflow') {
      const id = url.searchParams.get('id') ?? '';
      if (!/^[a-f0-9]{64}$/.test(id)) return new Response(null, { status: 400 });
      try {
        const instance = await env.BACKUP_WORKFLOW.get(id);
        return Response.json({ status: (await instance.status()).status });
      } catch { return new Response(null, { status: 404 }); }
    }
    return original.fetch(request, env);
  }};
`;

const isolatedStub = `
  let start = 0, finish = 0, download = 0, rejected = 0;
  let released = false;
  export default { async fetch(request) {
    const url = new URL(request.url);
    if (url.href === '${STUB}/counts' && request.method === 'GET') return Response.json({start, finish, download, rejected});
    if (url.href === '${STUB}/release' && request.method === 'POST') {
      if (start !== 1 || released) return new Response(null, {status: 409});
      released = true;
      return new Response(null, {status: 204});
    }
    if (url.href === 'https://api.cloudflare.com/client/v4/accounts/synthetic-account/d1/database/synthetic-db/export'
        && request.method === 'POST' && request.headers.get('authorization') === 'Bearer synthetic-token') {
      const input = await request.json();
      if (input.output_format === 'polling' && !Object.hasOwn(input, 'current_bookmark')) {
        const ticket = ++start;
        const deadline = Date.now() + 15_000;
        while (!released && Date.now() < deadline) await new Promise(resolve => setTimeout(resolve, 20));
        if (!released) { rejected++; return new Response(null, {status: 408}); }
        return Response.json({success:true, result:{at_bookmark: 'fixture-bookmark-' + ticket}});
      }
      if (input.output_format === 'polling' && /^fixture-bookmark-[12]$/.test(input.current_bookmark)) {
        finish++;
        return Response.json({success:true, result:{result:{signed_url:'${STUB}/export.sql'}}});
      }
    }
    if (url.href === '${STUB}/export.sql' && request.method === 'GET' && !request.headers.has('authorization')) {
      download++;
      return new Response(${JSON.stringify(FIRST_SQL)});
    }
    rejected++;
    return new Response(null, {status:403});
  }};
`;

async function runFixture() {
  const { build } = await import('esbuild');
  const { Miniflare, convertV4MiniflareOptions } = await import('miniflare');
  const bundle = await build({
    stdin: { contents: instrumentedEntry, resolveDir: process.cwd(), sourcefile: 'duplicate-fixture.ts', loader: 'ts' },
    bundle: true, format: 'esm', platform: 'browser', external: ['cloudflare:workers'], write: false,
    metafile: true, logLevel: 'silent',
  });
  const inputs = Object.keys(bundle.metafile.inputs).sort();
  requireFixture(JSON.stringify(inputs) === JSON.stringify([
    '../../upstream/apps/backup/src/core.ts', '../../upstream/apps/backup/src/index.ts', 'duplicate-fixture.ts',
  ]) && bundle.outputFiles.length === 1, 'bundle-inputs');
  const options = convertV4MiniflareOptions({
    workers: [
      {
        name: 'backup-fixture', modules: true, script: bundle.outputFiles[0].text,
        compatibilityDate: '2026-11-24',
        bindings: { ACCOUNT_ID: 'synthetic-account', DATABASE_ID: 'synthetic-db', D1_EXPORT_TOKEN: 'synthetic-token' },
        r2Buckets: ['BACKUP_BUCKET', 'BACKUP_EFFECTS'],
        workflows: { BACKUP_WORKFLOW: { name: 'backup-fixture-workflow', className: 'FixtureObservedBackupWorkflow' } },
        outboundService: 'export-stub',
      },
      { name: 'export-stub', modules: true, script: isolatedStub, compatibilityDate: '2026-11-24' },
    ],
  });
  const mf = new Miniflare({ ...options, host: '127.0.0.1', port: 0, cf: false, telemetry: { enabled: false } });
  try {
    const stub = await mf.getWorker('export-stub');
    const artifacts = await mf.getR2Bucket('BACKUP_BUCKET', 'backup-fixture');
    const effects = await mf.getR2Bucket('BACKUP_EFFECTS', 'backup-fixture');
    const stats = async signal => {
      const response = await stub.fetch(STUB + '/counts', { signal });
      requireFixture(response.ok, 'export-count-read');
      return response.json();
    };
    const post = (id, headers) => accept(signal => mf.dispatchFetch(FIXTURE + '/backups',
      { method: 'POST', headers, signal }), id);
    const headersFor = id => ({ 'x-backup-id': id, 'x-backup-created-at': String(Date.now()) });
    const objectPair = async id => {
      const sql = await artifacts.get('exports/' + id + '.sql');
      const manifest = await artifacts.get('exports/' + id + '.json');
      requireFixture(sql && manifest && await sql.text() === FIRST_SQL, 'r2-original-artifact');
      await manifest.body.cancel();
      requireFixture(sql.version && manifest.version, 'r2-durable-version');
      return [sql.version, manifest.version];
    };
    const runCount = async id => {
      const result = await effects.list({ prefix: 'run/' + id + '/' });
      requireFixture(!result.truncated, 'workflow-effect-read');
      return result.objects.length;
    };
    const verify = async id => {
      await until(async signal => {
        const response = await mf.dispatchFetch(FIXTURE + '/fixture/workflow?id=' + id, { signal });
        if (response.ok) return (await response.json()).status;
        await response.body?.cancel();
        return 'missing';
      }, status => status === 'complete', COMPLETION_MS, 'workflow-completion-timeout');
      await bounded(async signal => {
        const result = await mf.dispatchFetch(FIXTURE + '/backups/' + id + '/verify', { signal });
        requireFixture(result.ok && (await result.json()).valid === true, 'r2-integrity-readback');
      }, ACCEPTANCE_MS, 'r2-integrity-timeout');
    };

    checkCounts(await stats(), 0);
    const primary = 'e'.repeat(64);
    const headers = headersFor(primary);
    await post(primary, headers);
    await until(stats, counts => counts.start === 1, ACCEPTANCE_MS, 'first-export-barrier');
    await post(primary, headers);
    const during = await stats();
    requireFixture(during.start === 1 && during.finish === 0 && during.download === 0
      && during.rejected === 0 && await runCount(primary) === 1, 'duplicate-in-flight-effect');
    const released = await stub.fetch(STUB + '/release', { method: 'POST' });
    requireFixture(released.status === 204, 'export-release');
    await verify(primary);
    checkCounts(await stats(), 1);
    const versions = await objectPair(primary);
    await post(primary, headers);
    await wait(250);
    checkCounts(await stats(), 1);
    requireFixture(await runCount(primary) === 1
      && JSON.stringify(await objectPair(primary)) === JSON.stringify(versions), 'duplicate-durable-effect');
    const entries = await artifacts.list({ prefix: 'exports/' });
    requireFixture(!entries.truncated && entries.objects.length === 2, 'duplicate-r2-inventory');

    const control = 'f'.repeat(64);
    await post(control, headersFor(control));
    await verify(control);
    checkCounts(await stats(), 2);
    await objectPair(control);
    requireFixture(await runCount(primary) === 1 && await runCount(control) === 1, 'negative-control-correlation');
    const controls = await artifacts.list({ prefix: 'exports/' });
    requireFixture(!controls.truncated && controls.objects.length === 4, 'negative-control-artifacts');
  } finally {
    await mf.dispose();
  }
  console.log('BACKUP_DUPLICATE_OBS_PASS bounded_202=2 workflow_effects=1 extra_export_requests=0 verified_r2_artifacts=1 negative_control=1');
}

async function selfTest() {
  const id = 'e'.repeat(64);
  const response = (data, status = 202, cache = 'no-store') =>
    Response.json(data, { status, headers: { 'cache-control': cache } });
  await accept(async () => response({ id }), id);
  let rejected = 0;
  for (const [post, code] of [
    [async () => response({ id }, 503), 'admission-status'],
    [async () => response({ id }, 202, 'public'), 'admission-cache'],
    [async () => response({ id: 'f'.repeat(64) }), 'admission-redaction-or-correlation'],
    [async () => response({ id, secret: 'synthetic' }), 'admission-redaction-or-correlation'],
    [async () => new Promise(() => {}), 'admission-timeout'],
  ]) {
    try { await accept(post, id, 50); }
    catch (error) {
      requireFixture(error instanceof FixtureFailure && error.message === code, 'self-test-wrong-rejection');
      rejected++;
    }
  }
  checkCounts({ start: 1, finish: 1, download: 1, rejected: 0 }, 1);
  try { checkCounts({ start: 2, finish: 1, download: 1, rejected: 0 }, 1); }
  catch (error) {
    requireFixture(error instanceof FixtureFailure && error.message === 'export-effect-count', 'self-test-wrong-count');
    rejected++;
  }
  requireFixture(rejected === 6, 'self-test-negative-count');
  console.log('BACKUP_DUPLICATE_OBS_SELF_TEST_PASS accepted=1 refused=6 native=0');
}

try {
  if (process.argv.length === 3 && process.argv[2] === '--self-test') await selfTest();
  else if (process.argv.length === 2) await runFixture();
  else throw new FixtureFailure('invalid-argument');
} catch (error) {
  const code = error instanceof FixtureFailure && ALLOWED_FAULT.test(error.message) ? error.message : 'fixture-runtime';
  console.error('BACKUP_DUPLICATE_OBS_FAIL ' + code);
  process.exitCode = 1;
}
