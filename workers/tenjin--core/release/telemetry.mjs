const attemptHeader = 'x-tenjin-tracking-attempt';
const attemptPattern = /^[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}$/;

export function trackingObservation(role, route, request, env) {
  if (env.TENJIN_TRACKING_OBSERVE !== 'fixture-v1') return null;
  const inbound = request.headers.get(attemptHeader);
  const attempt = role === 'core' && attemptPattern.test(inbound ?? '') ? inbound : crypto.randomUUID();
  const operation = route ?? 'route-denied';
  let sequence = 0;
  const span = async (phase, work, classify) => {
    const index = ++sequence;
    const started = performance.now();
    let outcome = 'error';
    try {
      const result = await work();
      try { outcome = classify(result); } catch { /* Missing diagnostic data leaves the service result intact. */ }
      return result;
    } finally {
      try {
        console.info(JSON.stringify({
          event: 'tenjin_tracking_span', role, operation, attempt, index, phase, outcome,
          duration_ms: Math.max(0, performance.now() - started),
        }));
      } catch { /* An unavailable observer cannot change tracking behavior. */ }
    }
  };
  const response = (phase, work) => span(phase, work, result =>
    result.status < 400 ? 'success' : result.status < 500 ? 'denied' : 'error');
  return { response, span, forward: headers => headers.set(attemptHeader, attempt) };
}

export function observeDatabase(db, observation) {
  if (!observation) return db;
  const bindings = new WeakMap();
  function statement(bound) {
    const wrapped = {
      bind: (...values) => statement(bound.bind(...values)),
      first: (...args) => observation.span('d1.read', () => bound.first(...args), row => row ? 'found' : 'absent'),
      all: () => observation.span('d1.read', () => bound.all(), result => result.results.length ? 'found' : 'absent'),
      run: () => observation.span('d1.write', () => bound.run(), result => result.meta.changes ? 'changed' : 'unchanged'),
    };
    bindings.set(wrapped, bound);
    return wrapped;
  }
  return {
    prepare: sql => statement(db.prepare(sql)),
    batch: statements => observation.span('d1.batch', () => db.batch(statements.map(item => bindings.get(item))),
      results => results.some(item => item.meta.changes) ? 'changed' : 'unchanged'),
  };
}
