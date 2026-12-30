const routes = new Set([
  'POST experiments/create',
  'GET experiments/get',
  'GET experiments/get-by-name',
  'POST runs/create',
  'GET runs/get',
  'POST runs/log-parameter',
  'POST runs/log-metric',
  'POST runs/set-tag',
]);

export function trackingRoute(request) {
  const prefix = '/api/2.0/mlflow/';
  const path = new URL(request.url).pathname;
  const key = `${request.method} ${path.slice(prefix.length)}`;
  return path.startsWith(prefix) && routes.has(key) ? key.split(' ')[1] : null;
}

export const validBearer = authorization => /^Bearer [A-Za-z0-9._~-]{16,256}$/.test(authorization ?? '');

export function trackingError(status, errorCode, message) {
  return Response.json({ error_code: errorCode, message }, { status });
}
