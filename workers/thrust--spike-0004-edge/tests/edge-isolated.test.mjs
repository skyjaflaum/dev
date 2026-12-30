import assert from 'node:assert/strict';
import { after, test } from 'node:test';
import edge from '../worker/edge/src/index.js';

for (const permission of ['net', 'fs.write', 'child']) {
  assert.equal(process.permission.has(permission), false);
}

const base = 'https://edge.example.invalid';
const originalFetch = globalThis.fetch;
let fetchAttempts = 0;
globalThis.fetch = async () => {
  fetchAttempts += 1;
  throw new Error('Unexpected network request in the Edge fixture');
};

after(() => {
  globalThis.fetch = originalFetch;
  assert.equal(fetchAttempts, 0);
});

test('API and auth echo public route shape and access presence', async () => {
  for (const surface of ['api', 'auth']) {
    const response = await edge.fetch(new Request(base + '/' + surface + '/example', {
      headers: {
        authorization: 'Bearer synthetic-header',
        cookie: 'CF_Authorization=synthetic-cookie',
        'cf-access-client-secret': 'synthetic-client-secret',
      },
    }), {});
    const raw = await response.text();
    const body = JSON.parse(raw);
    assert.equal(response.status, 200);
    assert.equal(response.headers.get('cache-control'), 'no-store');
    assert.equal(body.surface, surface);
    assert.equal(body.pathname, '/' + surface + '/example');
    assert.equal(body.access.cf_authorization_cookie_present, true);
    assert.equal(body.access.client_secret_header_present, true);
    assert.doesNotMatch(raw, /synthetic-(?:header|cookie|client-secret)/);
  }
});

test('compute routes reach the intended synthetic binding', async () => {
  const seen = [];
  const env = {
    B: {
      async fetch(request) {
        seen.push(['fetch', request.url]);
        return Response.json({ sentinel: 'fetch fixture' });
      },
      async compute(iterations) {
        seen.push(['rpc', iterations]);
        return { sentinel: 'rpc fixture' };
      },
    },
  };
  async function probe(path) {
    return (await edge.fetch(new Request(base + '/api/lat/' + path), env)).json();
  }
  assert.deepEqual(await probe('null'), { served_by: 'edge', via: 'null' });
  assert.deepEqual(await probe('inproc?n=1'), {
    served_by: 'edge', via: 'inproc', iterations: 1, hash: 0x050c5d1f,
  });
  assert.deepEqual(await probe('binding?n=5'), { served_by: 'edge+b', sentinel: 'fetch fixture' });
  assert.deepEqual(await probe('rpc?n=7'), { served_by: 'edge+b', sentinel: 'rpc fixture' });
  assert.deepEqual(seen, [['fetch', 'https://b.internal/compute?n=5'], ['rpc', '7']]);
});

test('space navigation maps to the space shell and files pass through', async () => {
  const seen = [];
  const env = {
    ASSETS: {
      async fetch(request) {
        const { pathname } = new URL(request.url);
        seen.push(pathname);
        return new Response(pathname === '/spaces/' ? 'synthetic shell' : 'synthetic file',
          { status: pathname === '/spaces/' ? 200 : 404 });
      },
    },
  };
  const navigation = await edge.fetch(new Request(base + '/spaces/board'), env);
  assert.equal(navigation.status, 200);
  assert.equal(await navigation.text(), 'synthetic shell');
  const file = await edge.fetch(new Request(base + '/spaces/assets/app.js'), env);
  assert.equal(file.status, 404);
  assert.equal(await file.text(), 'synthetic file');
  assert.deepEqual(seen, ['/spaces/', '/spaces/assets/app.js']);
});

test('live rejects a missing upgrade and delegates the via-B path', async () => {
  const absent = await edge.fetch(new Request(base + '/live'), {});
  assert.equal(absent.status, 426);
  assert.equal((await absent.json()).surface, 'live-no-upgrade');
  const request = new Request(base + '/live/via-b', { headers: { upgrade: 'websocket' } });
  const delegated = await edge.fetch(request, {
    B: { async fetch(received) {
      assert.equal(received, request);
      return new Response('synthetic binding', { status: 202 });
    } },
  });
  assert.equal(delegated.status, 202);
  assert.equal(await delegated.text(), 'synthetic binding');
});

test('the identity probe reports a missing assertion without fetching keys', async () => {
  const response = await edge.fetch(new Request(base + '/internal/whoami'), {});
  const { verdict, access } = await response.json();
  assert.equal(response.headers.get('cache-control'), 'no-store');
  assert.deepEqual(verdict, { valid: false, reason: 'no-jwt' });
  assert.equal(access.jwt_present, false);
});
