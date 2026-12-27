import assert from 'node:assert/strict';
import { test } from 'node:test';

const origin = new URL(process.env.THRUST_SPACE_ORIGIN);
assert.equal(origin.protocol, 'http:');
assert.equal(origin.hostname, '127.0.0.1');

function request(path, headers) {
  return fetch(new URL(path, origin), {
    headers,
    redirect: 'error',
    signal: AbortSignal.timeout(5_000),
  });
}

test('the built Space Worker serves the public path from local workerd', async () => {
  const response = await request('/public');
  assert.equal(response.status, 200);
  assert.equal(response.headers.get('cache-control'), 'no-store');
  assert.deepEqual(await response.json(), {
    worker: 'spike-0004-space',
    surface: 'space',
    pathname: '/public',
    host: origin.host,
    access: { jwt_present: false, cf_authorization_cookie_present: false },
  });
});

test('the gated path remains unavailable with synthetic Access indicators', async () => {
  const response = await request('/gated/private?probe=fixture-query', {
    'cf-access-jwt-assertion': 'fixture-header',
    cookie: 'CF_Authorization=fixture-cookie',
  });
  assert.equal(response.status, 404);
  assert.equal(response.headers.get('cache-control'), 'no-store');
  const body = await response.text();
  assert.doesNotMatch(body, /fixture-(query|header|cookie)/);
  assert.deepEqual(JSON.parse(body).access, {
    jwt_present: true,
    cf_authorization_cookie_present: true,
  });
});
