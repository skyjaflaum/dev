import assert from 'node:assert/strict';
import { createHash, randomBytes } from 'node:crypto';
import { readFile, readdir } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const root = path.dirname(fileURLToPath(import.meta.url));
const project = path.join(root, 'original', 'cloudflare-registry');
const noSecretsInOutput = value => JSON.stringify(value).replace(/Bearer [^" ]+/g, 'Bearer [redacted]');
const digest = bytes => createHash('sha256').update(bytes).digest('hex');
const fail = message => { throw new Error(message); };

function validateRuntimeManifest(manifest) {
  assert.equal(manifest.schema, 'civn-registry-runner-local-runtime-v1');
  assert.equal(manifest.scope, 'offline-local');
  assert.ok(['linux/amd64', 'linux/arm64'].includes(manifest.guest.platform));
  assert.equal(manifest.guest.workerd_platform, manifest.guest.platform, 'Workerd runs natively for the guest architecture');
  assert.equal(manifest.runner.platform, 'linux/amd64', 'the Python runner image is AMD64');
  assert.equal(manifest.sidecar.platform, manifest.guest.platform, 'the sidecar child must match the guest platform');
  assert.match(manifest.runner.image_id ?? '', /^sha256:[a-f0-9]{64}$/);
  assert.match(manifest.runner.manifest_digest ?? '', /^sha256:[a-f0-9]{64}$/);
  assert.match(manifest.sidecar.image_id ?? '', /^sha256:[a-f0-9]{64}$/);
  assert.match(manifest.sidecar.manifest_digest ?? '', /^sha256:[a-f0-9]{64}$/);
  assert.equal(manifest.sidecar.parent_index_digest, 'sha256:0ef6716c52430096900b150d84a3302057d6cd2319dae7987128c85d0733e3c8');
  assert.equal(manifest.network.public_route, false);
  assert.equal(manifest.network.public_dns, false);
  assert.equal(manifest.network.docker_pull_allowed, false);
  assert.equal(manifest.docker_socket_proxy.image_pull_routes_rejected, true);
  assert.equal(manifest.docker_socket_proxy.build_routes_rejected, true);
  assert.equal(manifest.docker_socket_proxy.allowed_local_images_verified, true);
  assert.match(manifest.docker_socket_proxy.readback_sha256 ?? '', /^[a-f0-9]{64}$/);
  assert.ok(manifest.vendor_media?.guest_path, 'verified vendor media must be supplied by the sealed guest custody manifest');
  assert.match(manifest.vendor_media.custody_manifest_sha256 ?? '', /^[a-f0-9]{64}$/);
  assert.ok(manifest.docker_socket_path);
}

async function main() {
  if (process.argv[2] !== '--run-exact-local') {
    fail('Inert by default. Execute only after the packet owner gates the exact runtime manifest, media and OBS roles.');
  }
  const manifestPath = process.env.CIVN_LOCAL_RUNTIME_MANIFEST;
  if (!manifestPath) fail('Missing the sealed local runtime manifest path.');
  const runtime = JSON.parse(await readFile(manifestPath, 'utf8'));
  validateRuntimeManifest(runtime);
  const vendorDir = runtime.vendor_media.guest_path;

  const { build } = await import(path.join(project, 'node_modules/esbuild/lib/main.js'));
  const { Miniflare, convertV4MiniflareOptions } = await import(path.join(project, 'node_modules/miniflare/dist/src/index.js'));
  const rootRegistry = path.join(project, 'src/index.ts');
  const rootRunner = path.join(project, 'runner-fixture/worker.ts');
  const banner = `import * as __crypto from 'node:crypto'; import * as __util from 'node:util'; const require = n => n === 'crypto' ? __crypto : n === 'util' ? __util : (() => { throw new Error('unsupported module ' + n) })();`;
  const bundle = async entry => (await build({
    entryPoints: [entry], bundle: true, format: 'esm', target: 'es2024', platform: 'node', write: false,
    external: ['cloudflare:workers'], banner: { js: banner },
  })).outputFiles[0].text;
  const registryScript = await bundle(rootRegistry);
  const runnerScript = await bundle(rootRunner);

  const synthetic = {
    registryReader: randomBytes(32).toString('hex'),
    runnerCheck: randomBytes(32).toString('hex'),
    grantKey: randomBytes(32).toString('hex'),
    publisher: randomBytes(32).toString('hex'),
  };
  const auth = Object.fromEntries(Object.entries(synthetic).map(([role, token]) => [
    createHash('sha256').update(token).digest('hex'),
    { id: `${role}@fixture.invalid`, role: role === 'registryReader' ? 'read' : 'write', labels: { scope: 'local-fixture' } },
  ]));
  const opts = {
    host: '127.0.0.1', telemetry: { enabled: false }, enableDevRegistry: false,
    containerEngine: { localDocker: {
      socketPath: runtime.docker_socket_path,
      containerEgressInterceptorImage: runtime.sidecar.local_image_name,
    } },
    workers: [
      {
        name: 'fixture-registry', modules: [{ type: 'ESModule', path: 'registry.mjs', contents: registryScript }],
        compatibilityDate: '2026-11-25', compatibilityFlags: ['nodejs_compat', 'enable_ctx_exports'],
        bindings: {
          AUTH_TOKENS: JSON.stringify(auth), GRANT_KEY: synthetic.grantKey,
          CACHE_ONLY: 'true', BLOCK_UPSTREAM: 'true', UPSTREAMS: 'https://registry-denied.invalid',
        },
        d1Databases: { DB: 'fixture-registry-db' },
        r2Buckets: { ARTIFACTS: 'fixture-registry-artifacts', STAGING: 'fixture-registry-staging' },
      },
      {
        name: 'fixture-runner', modules: [{ type: 'ESModule', path: 'runner.mjs', contents: runnerScript }],
        compatibilityDate: '2026-12-03', compatibilityFlags: ['nodejs_compat'],
        bindings: {
          REGISTRY_ORIGIN: 'https://registry.fixture.invalid',
          REGISTRY_READER: synthetic.registryReader, RUNNER_CHECK_KEY: synthetic.runnerCheck,
        },
        serviceBindings: { REGISTRY: 'fixture-registry' },
        durableObjects: { RUNNER: {
          className: 'RunnerContainer', useSQLite: true,
          container: { imageName: runtime.runner.local_image_name },
        } },
      },
    ],
  };
  const mf = new Miniflare(convertV4MiniflareOptions(opts));
  try {
    const db = await mf.getD1Database('DB', 'fixture-registry');
    const migrationsDir = path.join(project, 'migrations');
    for (const name of (await readdir(migrationsDir)).filter(x => x.endsWith('.sql')).sort()) {
      const sql = await readFile(path.join(migrationsDir, name), 'utf8');
      const statements = sql.split(';').map(x => x.trim()).filter(Boolean);
      if (statements.length) await db.batch(statements.map(s => db.prepare(s)));
    }

    // Seed only local D1 and R2 with the exact public, signature-verified
    // vendor media. The input descriptor is out of scope for this source patch.
    const seeded = await seedRegistryFixture({ db, bucket: await mf.getR2Bucket('ARTIFACTS', 'fixture-registry'), vendorDir, synthetic });
    const before = await db.prepare('SELECT count FROM registry_upstream_attempts WHERE id=1').first();
    assert.ok(before, 'Registry upstream counter row exists');

    const worker = await mf.getWorker('fixture-runner');
    const denied = await worker.fetch(new Request('https://runner.fixture.invalid/terraform', {
      method: 'POST', headers: { Authorization: 'Bearer invalid-synthetic-token' },
    }));
    assert.equal(denied.status, 401, 'unauthorized request is denied');
    await denied.body?.cancel();
    console.log(JSON.stringify({ status: 'local-runner-401-observed', observed_at_unix_ms: Date.now() }));

    const results = [];
    for (const [tool, version] of [['terraform', '1.14.9'], ['tofu', '1.12.4']]) {
      const response = await worker.fetch(new Request(`https://runner.fixture.invalid/${tool}`, {
        method: 'POST', headers: { Authorization: `Bearer ${synthetic.runnerCheck}` },
      }));
      assert.equal(response.status, 200, `stock ${tool} runner completed`);
      const receipt = await response.json();
      assert.equal(receipt.tool, tool);
      assert.equal(receipt.version, version);
      assert.equal(receipt.platform, 'linux_amd64');
      assert.equal(receipt.sha256, seeded[tool].archive_sha256);
      assert.equal(receipt.output, 'isolated-runner');
      results.push({ tool, version, platform: receipt.platform, sha256: receipt.sha256, bytes: receipt.bytes, output: receipt.output });
    }

    const after = await db.prepare('SELECT count FROM registry_upstream_attempts WHERE id=1').first();
    assert.equal(Number(after.count), Number(before.count), 'no RegistryUpstream call happened through the sealed cache fixture');
    console.log(noSecretsInOutput({ status: 'local-two-worker-container-passed', results, upstream_count_before: before.count, upstream_count_after: after.count }));
  } finally {
    await mf.dispose();
  }
}

async function seedRegistryFixture({ db, bucket, vendorDir, synthetic }) {
  // Intentionally unresolved until the build agent supplies the six verified
  // vendor files and a second reviewer checks the local D1/R2 fixture values.
  // The seeder must verify the supplied SHA-256 values against the preflight
  // receipt before it writes any bytes; no network acquisition is permitted.
  return await import('./seed-local-registry-fixture.mjs').then(m => m.seedRegistryFixture({ db, bucket, vendorDir, synthetic, digest }));
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  main().catch(() => { console.error('local configured Runner fixture failed; consult the owner-only bounded guest log'); process.exitCode = 1; });
}
