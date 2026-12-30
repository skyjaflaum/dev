import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';

// macOS may add this locale metadata even when the process starts via env -i.
delete process.env.__CF_USER_TEXT_ENCODING;
assert.deepEqual(Object.keys(process.env), [], 'fixture requires an empty environment');
for (const permission of ['net', 'fs.write', 'child', 'worker', 'addons', 'ffi']) {
  assert.equal(process.permission.has(permission), false, `fixture disallows ${permission}`);
}
let ambientFetchCalls = 0;
globalThis.fetch = () => {
  ambientFetchCalls += 1;
  throw new Error('The fixture cannot make outbound requests');
};

const proxyFile = new URL('./admin-proxy.mjs', import.meta.url);
const sourceSha256 = createHash('sha256').update(readFileSync(proxyFile)).digest('hex');
assert.equal(sourceSha256, '53a43bdbc7587dd75a1c254e612331c83bb14016eb339f652f934dfa0c9e5625');
const { default: proxy } = await import(proxyFile.href);
const fixtureOrigin = 'http://127.0.0.1:8789';
const selected = '00000000-0000-4000-8000-000000000001';
const neighbor = '00000000-0000-4000-8000-000000000002';
const fixtureHeader = 'x-local-fixture-assertion';
const fixtureMarker = 'synthetic-marker';
const sessionPath = `/sessions/${selected}`;
const startedAt = new Date().toISOString();
const cases = [];

function syntheticBinding(request) {
  const sessions = new Set([selected, neighbor]);
  let calls = 0;
  let mutations = 0;
  return {
    env: {
      KRATOS_ADMIN: {
        fetch(forwarded) {
          calls += 1;
          assert.equal(forwarded, request, 'proxy forwards the original Request');
          if (forwarded.headers.get(fixtureHeader) !== fixtureMarker) {
            return new Response(null, { status: 401 });
          }
          assert.equal(new URL(forwarded.url).pathname, sessionPath);
          assert.equal(sessions.delete(selected), true);
          mutations += 1;
          return new Response(null, { status: 204 });
        },
      },
    },
    effect() {
      return { calls, mutations, selectedPresent: sessions.has(selected), neighborPresent: sessions.has(neighbor) };
    },
  };
}

async function observe(id, request, expected) {
  const { env, effect } = syntheticBinding(request);
  const response = await proxy.fetch(request, env);
  const result = { id, status: response.status, ...effect() };
  assert.deepEqual(result, { id, ...expected });
  cases.push(result);
}

const positiveHeaders = { [fixtureHeader]: fixtureMarker };
await observe('forward-with-fixture-assertion', new Request(fixtureOrigin + sessionPath, {
  method: 'DELETE',
  headers: positiveHeaders,
}), { status: 204, calls: 1, mutations: 1, selectedPresent: false, neighborPresent: true });

await observe('binding-denies-missing-fixture-assertion', new Request(fixtureOrigin + sessionPath, {
  method: 'DELETE',
}), { status: 401, calls: 1, mutations: 0, selectedPresent: true, neighborPresent: true });

const rejected = [
  ['other-loopback-port', 'http://127.0.0.1:8790' + sessionPath, 'DELETE'],
  ['other-method', fixtureOrigin + sessionPath, 'GET'],
  ['other-path', fixtureOrigin + '/health', 'DELETE'],
  ['invalid-session-shape', fixtureOrigin + '/sessions/synthetic', 'DELETE'],
  ['nonempty-query', fixtureOrigin + sessionPath + '?fixture=yes', 'DELETE'],
];
for (const [id, url, method] of rejected) {
  await observe(id, new Request(url, { method, headers: positiveHeaders }), {
    status: 404, calls: 0, mutations: 0, selectedPresent: true, neighborPresent: true,
  });
}

const allowed = new Request(fixtureOrigin + sessionPath, { method: 'DELETE' });
assert.throws(() => proxy.fetch(allowed, {}), TypeError);
cases.push({ id: 'allowed-shape-without-binding', result: 'TypeError' });
const outsideScope = await proxy.fetch(new Request(fixtureOrigin + '/health'), {});
assert.equal(outsideScope.status, 404);
cases.push({ id: 'rejected-shape-without-binding', status: outsideScope.status });

assert.equal(ambientFetchCalls, 0);
process.stdout.write(JSON.stringify({
  sourceSha256,
  runtime: process.version,
  startedAt,
  endedAt: new Date().toISOString(),
  environmentVariables: 0,
  networkPermission: false,
  filesystemWritePermission: false,
  ambientFetchCalls,
  cases,
}, null, 2) + '\n');
