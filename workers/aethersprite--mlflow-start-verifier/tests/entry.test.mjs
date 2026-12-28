import assert from 'node:assert/strict';
import { test } from 'node:test';
import worker from '../upstream/experiments/outbound-hosted/mlflow-start-verifier.mjs';

const endpoint = 'https://mlflow-start.example.invalid/check';
const credential = 't'.repeat(43);
const fixture = {
  MLFLOW_LOCAL_FIXTURE: '1',
  MLFLOW_SCOPE: 'scope-a',
  TRANSPORT_START_TOKEN: credential,
};
function request(body, token = credential, url = endpoint) {
  return new Request(url, { method: 'POST', headers: { authorization: 'Bearer ' + token }, body });
}

test('the default and alternate paths leave the verifier unavailable', async () => {
  const disabled = await worker.fetch(request('{}'), {});
  assert.equal(disabled.status, 404);
  const other = await worker.fetch(request('{}', credential, 'https://other.example.invalid/check'), fixture);
  assert.equal(other.status, 404);
});

test('the private binding requires its fixture credential', async () => {
  const response = await worker.fetch(request('{}', 'x'.repeat(43)), fixture);
  assert.equal(response.status, 403);
  assert.equal(await response.text(), '');
});

test('oversized or invalid inputs end before the storage binding is used', async () => {
  assert.equal((await worker.fetch(request('x'.repeat(1025)), fixture)).status, 413);
  assert.equal((await worker.fetch(request('{}'), fixture)).status, 400);
});
