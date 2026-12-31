import assert from 'node:assert/strict';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';
import { build } from 'esbuild';
import { convertV4MiniflareOptions, Miniflare } from 'miniflare';

const origin = `https://a-${'7'.repeat(32)}.keto-admin.invalid`;
const project = 'proj_c3_native';
const user = 'user_c3_outage';
const controlToken = '1'.repeat(64);
const ownerToken = '2'.repeat(64);
const viewScope = { MAPI_C3_FIXTURE_ORIGIN: origin, MAPI_C3_FIXTURE_PROJECT: project };
const source = './src/workers/keto-admin';

async function worker(name, path, options = {}) {
  const { outputFiles: [bundle] } = await build({
    entryPoints: [fileURLToPath(new URL(path, import.meta.url))],
    bundle: true,
    write: false,
    format: 'esm',
    platform: 'browser',
    external: ['cloudflare:workers'],
  });
  return { name, modules: true, script: bundle.text, compatibilityDate: '2026-11-18', ...options };
}

test('C3 Workerd confirms disabled, scoped relay, and bounded evaluator outcomes', { timeout: 25000 }, async () => {
  const ownerConfig = {
    PROJECT_REGISTRY: { className: 'FixtureRegistry', scriptName: 'fixtures' },
    NEXTGEN_APPLICATION: { className: 'FixtureOwner', scriptName: 'fixtures' },
  };
  const bindingOptions = enabled => ({
    bindings: {
      ...viewScope, MAPI_C3_FIXTURE_ENABLED: enabled,
      MAPI_C3_CONTROL_TOKEN: controlToken, MAPI_C3_FIXTURE_TOKEN: ownerToken,
    },
    durableObjects: ownerConfig,
  });
  let evaluatorCalls = 0;
  const mf = new Miniflare(convertV4MiniflareOptions({
    host: '127.0.0.1', port: 0, telemetry: { enabled: false },
    workers: await Promise.all([
      worker('control', `${source}/c3-fixture-control.mjs`, bindingOptions('1')),
      worker('disabled-control', `${source}/c3-fixture-control.mjs`, bindingOptions('0')),
      worker('relay', `${source}/c3-smoke-proxy.mjs`, { serviceBindings: { C3_CONTROL: 'control' } }),
      worker('evaluator', `${source}/c3-evaluator.mjs`, {
        bindings: {
          ...viewScope, MAPI_C3_FIXTURE_ENABLED: '1', MAPI_C3_FAILURE_ENABLED: '1', MAPI_C3_OUTAGE_USER: user,
          CF_VERSION_METADATA: { id: 'synthetic-version' },
        },
        serviceBindings: { EVALUATOR: async () => {
          evaluatorCalls++;
          return new Response(null, { status: 204 });
        } },
      }),
      worker('fixtures', './c3-synthetic-bindings.mjs', {
        bindings: { FIXTURE_ORIGIN: origin, FIXTURE_OWNER_TOKEN: ownerToken },
        durableObjects: {
          PROJECT_REGISTRY: { className: 'FixtureRegistry', useSQLite: true },
          NEXTGEN_APPLICATION: { className: 'FixtureOwner', useSQLite: true },
        },
      }),
    ]),
  }));
  try {
    const disabled = await mf.getWorker('disabled-control');
    const relay = await mf.getWorker('relay');
    const evaluator = await mf.getWorker('evaluator');
    const registry = (await mf.getDurableObjectNamespace('PROJECT_REGISTRY', 'control')).getByName('projects');
    const owner = (await mf.getDurableObjectNamespace('NEXTGEN_APPLICATION', 'control')).getByName('c3-native');
    const request = (body, token = controlToken) => ({
      method: 'POST', headers: { authorization: `Bearer ${token}` }, body: JSON.stringify(body),
    });
    const seed = { action: 'seed-alpha' };

    assert.equal((await disabled.fetch('https://c3-control.invalid/fixture', request(seed))).status, 404);
    assert.equal((await relay.fetch('http://127.0.0.1/c3-fixture', request(seed, ownerToken))).status, 404);
    assert.equal((await relay.fetch('http://127.0.0.1/c3-fixture', request({ ...seed, scope: 'other' }))).status, 400);
    assert.equal(await registry.observations(), 0);
    assert.equal(await owner.observations(), 0);

    const accepted = await relay.fetch('http://127.0.0.1/c3-fixture', request(seed));
    assert.equal(accepted.status, 200);
    assert.equal(accepted.headers.get('cache-control'), 'no-store');
    assert.deepEqual(await accepted.json(), { members: ['user_c3_fixture'] });
    assert.equal(await registry.observations(), 1);
    assert.equal(await owner.observations(), 1);

    const selected = { project, route: { projectId: project, origin }, action: 'list', principalType: 'user', principal: user };
    const evaluate = binding => evaluator.fetch('https://keto-evaluator.internal/check', {
      method: 'POST', body: JSON.stringify({ binding }),
    });
    const outage = await evaluate(selected);
    assert.equal(outage.status, 503);
    assert.equal(await outage.text(), '');
    assert.equal(evaluatorCalls, 0);
    assert.equal((await evaluate({ ...selected, principal: 'user_other' })).status, 204);
    assert.equal(evaluatorCalls, 1);
  } finally {
    await mf.dispose();
  }
});
