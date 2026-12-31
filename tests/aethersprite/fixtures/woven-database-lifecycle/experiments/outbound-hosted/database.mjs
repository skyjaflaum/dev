import pg from 'pg';
import { origin } from '../outbound-local/origin.mjs';
import { mlflowStore } from './mlflow-store.mjs';

// pg may emit a client-level error as well as rejecting a pending query. Own
// that event for the entire client lifetime and never interpret it as proof
// that an in-flight database transaction did or did not commit.
export async function withOwnedClient(client, createStore, run, {closeTimeoutMs = 3000} = {}) {
  if (!Number.isSafeInteger(closeTimeoutMs) || closeTimeoutMs < 1 || closeTimeoutMs > 30000) throw TypeError('invalid close timeout');
  let connectionFailure = false;
  client.on('error', () => { connectionFailure = true; });
  let result;
  let failure;
  let failed = false;
  try {
    await client.connect();
    result = await run(createStore(client));
  } catch (error) {
    failed = true;
    failure = error;
  }
  // Closing an owned socket is not evidence of a transaction outcome. Bound
  // the wait and classify timeout as unknown, including a late end rejection.
  let timer;
  const closeStarted = performance.now();
  const close = Promise.resolve().then(() => client.end()).then(
    () => ({closed:true}), error => ({closed:true, error, rejected:true}),
  );
  const deadline = new Promise(resolve => { timer = setTimeout(() => resolve({closed:false}), closeTimeoutMs); });
  const closure = await Promise.race([close, deadline]);
  clearTimeout(timer);
  if (!closure.closed || performance.now() - closeStarted >= closeTimeoutMs) {
    connectionFailure = true;
    if (!closure.closed) {
      try { client.connection?.stream?.destroy(); } catch { /* outcome remains unknown */ }
    }
  } else if (closure.rejected && !failed) { failed = true; failure = closure.error; }
  if (connectionFailure) {
    const error = new Error('database connection lost; outcome unknown');
    error.code = 'DB_CONNECTION_UNKNOWN';
    throw error;
  }
  if (failed) throw failure;
  return result;
}

export async function withMlflow(binding, run) {
  const client = new pg.Client({connectionString:binding.connectionString, connectionTimeoutMillis:3000, statement_timeout:3000});
  return withOwnedClient(client, mlflowStore, run);
}

export async function withOrigin(binding, run) {
  const client = new pg.Client({connectionString: binding.connectionString, connectionTimeoutMillis: 3_000,
    statement_timeout: 3_000});
  return withOwnedClient(client, client => {
    // The shared transaction helper acquires/releases an invocation-local
    // client. Its caller never runs two transactions on this client at once.
    return origin({
      query: client.query.bind(client),
      async connect() {
        return {query: client.query.bind(client), release() {}};
      },
    }, Date.now, {leaseMilliseconds: 30_000});
  }, run);
}
