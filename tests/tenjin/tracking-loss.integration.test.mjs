import assert from 'node:assert/strict';
import { test } from 'node:test';
import { attemptCanary, bodyCanary, queryCanary } from './p02/canaries.mjs';

const endpoint = new URL(process.env.TENJIN_P02_URL);
assert.equal(endpoint.protocol, 'http:');
assert.equal(endpoint.hostname, '127.0.0.1');

function post(path, body, token = process.env.TENJIN_P02_TOKEN) {
  const url = new URL('/api/2.0/mlflow/' + path, endpoint);
  url.searchParams.set('probe', queryCanary);
  return fetch(url, {
    method: 'POST',
    headers: {
      authorization: 'Bearer ' + token,
      'content-type': 'application/json',
      'x-tenjin-tracking-attempt': attemptCanary,
    },
    body: JSON.stringify({ ...body, redaction_probe: bodyCanary }),
    redirect: 'error',
    signal: AbortSignal.timeout(5_000),
  });
}

function checkCounts(response, before, after) {
  assert.equal(response.headers.get('x-tenjin-fixture-forwarded'), '1');
  assert.equal(response.headers.get('x-tenjin-fixture-before'), String(before));
  assert.equal(response.headers.get('x-tenjin-fixture-after'), String(after));
}

test('a lost metric acknowledgement, identical replay, and denials preserve exactly one sample', async () => {
  const experiment = await post('experiments/create', { name: 'tenjin-loss-local' });
  assert.equal(experiment.status, 200);
  const { experiment_id } = await experiment.json();
  const created = await post('runs/create', { experiment_id, start_time: 1000 });
  assert.equal(created.status, 200);
  const { run } = await created.json();
  const sample = { run_id: run.info.run_id, key: 'tenjin-local-loss-probe', value: 17, timestamp: 1000, step: 1 };

  const lost = await post('runs/log-metric', sample);
  assert.equal(lost.status, 503);
  assert.equal(lost.headers.get('x-tenjin-fixture-suppressed'), '1');
  checkCounts(lost, 0, 1);

  const retry = await post('runs/log-metric', sample);
  assert.equal(retry.status, 200);
  assert.equal(retry.headers.get('x-tenjin-fixture-suppressed'), null);
  checkCounts(retry, 1, 1);

  for (const [token, value] of [
    [process.env.TENJIN_P02_EXPIRED_TOKEN, 18],
    [process.env.TENJIN_P02_UNSCOPED_TOKEN, 19],
  ]) {
    assert.ok(token);
    const denied = await post('runs/log-metric', { ...sample, value }, token);
    assert.equal(denied.status, 403);
    checkCounts(denied, 0, 0);
  }

  const denied = await post('registered-models/create', { name: 'tenjin-denied-local' });
  assert.equal(denied.status, 404);
  assert.equal(denied.headers.get('x-tenjin-fixture-forwarded'), null);
});
