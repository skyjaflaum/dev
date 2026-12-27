const metricPath = '/api/2.0/mlflow/runs/log-metric';
const probeKey = 'tenjin-local-loss-probe';
let armed = true;

function countSample(db, sample) {
  return db.prepare(
    'SELECT COUNT(*) AS count FROM run_metrics WHERE run_id=? AND key=? AND value=? AND timestamp=? AND step=?',
  ).bind(sample.run_id, sample.key, sample.value, sample.timestamp, sample.step).first('count');
}

export default {
  async fetch(request, env) {
    const headers = new Headers({ 'x-tenjin-fixture-forwarded': '1' });
    if (request.method !== 'POST' || new URL(request.url).pathname !== metricPath) {
      const response = await env.CORE.fetch(request);
      for (const [name, value] of response.headers) headers.set(name, value);
      return new Response(response.body, { status: response.status, headers });
    }

    const sample = await request.clone().json();
    const loseResponse = armed && sample.key === probeKey && sample.value === 17;
    if (loseResponse) armed = false;
    const before = await countSample(env.DB, sample);
    const response = await env.CORE.fetch(request);
    const after = await countSample(env.DB, sample);

    headers.set('x-tenjin-fixture-before', String(before));
    headers.set('x-tenjin-fixture-after', String(after));

    if (loseResponse) {
      await response.body?.cancel();
      if (response.status !== 200 || before !== 0 || after !== 1) {
        return new Response('Expected committed first sample before response loss.', { status: 500, headers });
      }
      headers.set('x-tenjin-fixture-suppressed', '1');
      return new Response(null, { status: 503, headers });
    }
    for (const [name, value] of response.headers) headers.set(name, value);
    return new Response(response.body, { status: response.status, headers });
  },
};
