import { handleTracking, readExperiment } from '../workers/core/tracking.mjs';
import { trackingRoute, trackingError, validBearer } from './routes.mjs';
import { observeDatabase, trackingObservation } from './telemetry.mjs';

const encoder = new TextEncoder();
const readableExperiment = `SELECT 1 AS allowed FROM credentials c JOIN permissions p ON p.credential_id = c.id
  WHERE c.digest = ? AND c.revoked = 0 AND c.expires_at > ? AND p.experiment_id = ? AND p.action = 'read'`;

async function fetchTracking(request, db, route) {
  if (!route) {
    return trackingError(404, 'ENDPOINT_NOT_FOUND', 'Unsupported endpoint');
  }
  const bearer = request.headers.get('authorization');
  if (!validBearer(bearer)) {
    return trackingError(401, 'UNAUTHENTICATED', 'Authentication required');
  }
  const bytes = await crypto.subtle.digest('SHA-256', encoder.encode(bearer.slice(7)));
  const digest = Array.from(new Uint8Array(bytes), byte => byte.toString(16).padStart(2, '0')).join('');
  const url = new URL(request.url);
  const now = Math.floor(Date.now() / 1000);
  try {
    if (url.pathname === '/api/2.0/mlflow/experiments/get') {
      const experiment = url.searchParams.get('experiment_id');
      if (!/^[A-Za-z0-9_-]{1,128}$/.test(experiment ?? '')) {
        return trackingError(400, 'INVALID_PARAMETER_VALUE', 'Invalid experiment ID');
      }
      const allowed = await db.prepare(readableExperiment).bind(digest, now, experiment).first();
      if (!allowed) return trackingError(403, 'PERMISSION_DENIED', 'Permission denied');
      return await readExperiment(db, digest, { id: experiment });
    }
    return await handleTracking(request, db, digest, now);
  } catch {
    return trackingError(503, 'TEMPORARILY_UNAVAILABLE', 'Core unavailable');
  }
}

export default {
  fetch(request, env) {
    const route = trackingRoute(request);
    const observation = trackingObservation('core', route, request, env);
    const run = () => fetchTracking(request, observeDatabase(env.DB, observation), route);
    return observation ? observation.response('invocation', run) : run();
  },
};
