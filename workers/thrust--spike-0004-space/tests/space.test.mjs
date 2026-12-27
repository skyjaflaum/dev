import assert from 'node:assert/strict';
import { after, test } from 'node:test';
import space from '../src/index.js';

for (const permission of ['net', 'fs.write', 'child']) {
  assert.equal(process.permission.has(permission), false);
}

let fetchAttempts = 0;
globalThis.fetch = async () => {
  fetchAttempts += 1;
  throw new Error('Unexpected network request in Space fixture');
};

const origin = 'https://space.example.invalid';

test('public path returns the Space JSON shape without caching', async () => {
  const response = await space.fetch(new Request(origin + '/public'));
  assert.equal(response.status, 200);
  assert.equal(response.headers.get('cache-control'), 'no-store');
  assert.deepEqual(await response.json(), {
    worker: 'spike-0004-space',
    surface: 'space',
    pathname: '/public',
    host: 'space.example.invalid',
    access: { jwt_present: false, cf_authorization_cookie_present: false },
  });
});

test('the fixture does not serve internal or gated paths', async () => {
  for (const path of ['/internal/example', '/gated/example']) {
    const response = await space.fetch(new Request(origin + path));
    assert.equal(response.status, 404);
    assert.equal(response.headers.get('cache-control'), 'no-store');
  }
});

test('response exposes only presence of synthetic Access indicators', async () => {
  const response = await space.fetch(new Request(origin + '/public?query=sample-query', {
    headers: {
      'cf-access-jwt-assertion': 'sample-header',
      cookie: 'CF_Authorization=sample-cookie',
    },
  }));
  const raw = await response.text();
  assert.doesNotMatch(raw, /sample-(query|header|cookie)/);
  assert.deepEqual(JSON.parse(raw).access, {
    jwt_present: true,
    cf_authorization_cookie_present: true,
  });
});

after(() => {
  assert.equal(fetchAttempts, 0);
  console.log('Completed the Space fixture with zero fetch attempts');
});
