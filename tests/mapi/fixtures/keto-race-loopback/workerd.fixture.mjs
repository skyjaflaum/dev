import assert from 'node:assert/strict';
import { test } from 'node:test';
import { setTimeout as delay } from 'node:timers/promises';
import { fileURLToPath } from 'node:url';
import { build } from 'esbuild';
import { convertV4MiniflareOptions, Miniflare } from 'miniflare';

const project = 'proj_fixture';
const principal = 'user_fixture';
const token = '1'.repeat(64);
const runId = '0123456789abcdef0123456789abcdef';
const receipt = { allowed: true, digest: '2'.repeat(64) };

async function worker(name, entry, extra) {
  const { outputFiles: [bundle] } = await build({
    entryPoints: [fileURLToPath(new URL(`./src/workers/keto-admin/${entry}`, import.meta.url))],
    bundle: true,
    write: false,
    format: 'esm',
    platform: 'browser',
    external: ['cloudflare:workers'],
  });
  return { name, modules: true, script: bundle.text, compatibilityDate: '2026-11-18', ...extra };
}

test('Keto loopback relay controls a scoped SQLite hold through Workerd bindings', { timeout: 20000 }, async () => {
  let evaluations = 0;
  let adminCalls = 0;
  const runtime = new Miniflare(convertV4MiniflareOptions({
    host: '127.0.0.1', port: 0, telemetry: { enabled: false },
    workers: await Promise.all([
      worker('race', 'race-evaluator.mjs', {
        bindings: { MAPI_ADMIN_RACE_PROJECT: project, MAPI_ADMIN_RACE_PRINCIPAL: principal },
        durableObjects: { HOLD: { className: 'AdminRaceHold', useSQLite: true } },
        serviceBindings: { EVALUATOR: async () => { evaluations++; return Response.json(receipt); } },
      }),
      worker('relay', 'race-proxy.mjs', {
        bindings: { MAPI_ADMIN_RACE_TOKEN: token },
        serviceBindings: {
          RACE: { name: 'race', entrypoint: 'AdminRaceControl' },
          ADMIN: async request => {
            assert.equal(request.url, `https://b-${runId}.keto-admin.invalid/status?fixture=on`);
            adminCalls++;
            return new Response(null, { status: 303, headers: { location: '/login' } });
          },
          CONTROL: async () => new Response(null, { status: 204 }),
        },
      }),
    ]),
  }));

  try {
    const relay = await runtime.getWorker('relay');
    const race = await runtime.getWorker('race');
    const action = (name, body = {}, bearer = token, host = '127.0.0.1') => relay.fetch(`http://${host}/race/${name}`, {
      method: 'POST', headers: { authorization: `Bearer ${bearer}` }, body: JSON.stringify(body),
    });
    const check = name => race.fetch('https://keto-evaluator.internal/check', {
      method: 'POST', body: JSON.stringify({ binding: { project, principal: name, action: 'create', principalType: 'user' } }),
    });
    assert.equal((await action('arm', {}, '3'.repeat(64))).status, 404);
    assert.equal((await action('arm', {}, token, 'localhost')).status, 404);
    assert.equal((await action('state', { ticket: 'bad' })).status, 400);
    assert.equal(evaluations, 0);

    const armed = await action('arm');
    assert.equal(armed.status, 200);
    assert.equal(armed.headers.get('cache-control'), 'no-store');
    const { ticket, phase } = await armed.json();
    assert.equal(phase, 'armed');
    assert.equal((await action('arm')).status, 503);
    assert.deepEqual(await (await check('user_other')).json(), receipt);
    assert.deepEqual(await (await action('state', { ticket })).json(), { phase: 'armed' });

    const pending = check(principal);
    pending.catch(() => {});
    let state;
    for (let index = 0; index < 80; index++) {
      state = await (await action('state', { ticket })).json();
      if (state.phase === 'held') break;
      await delay(25);
    }
    assert.deepEqual(state, { phase: 'held' });
    assert.deepEqual(await (await action('release', { ticket })).json(), { phase: 'released' });
    assert.deepEqual(await (await pending).json(), receipt);
    assert.deepEqual(await (await action('state', { ticket })).json(), { phase: 'done' });
    assert.equal((await action('release', { ticket })).status, 503);
    assert.equal(evaluations, 2);

    const redirected = await relay.fetch(`http://127.0.0.1/${runId}/b/status?fixture=on`, { redirect: 'manual' });
    assert.equal(redirected.status, 303);
    assert.equal(redirected.headers.get('location'), '/login');
    assert.equal(adminCalls, 1);
  } finally {
    await runtime.dispose();
  }
});
