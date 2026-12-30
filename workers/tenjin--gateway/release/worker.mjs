import { trackingRoute, trackingError, validBearer } from '../../tenjin--core/release/routes.mjs';
import { trackingObservation } from '../../tenjin--core/release/telemetry.mjs';

async function fetchTracking(request, core, route, observation) {
  if (!route) {
    return trackingError(404, 'ENDPOINT_NOT_FOUND', 'Unsupported endpoint');
  }
  const bearer = request.headers.get('authorization');
  if (!validBearer(bearer)) {
    return trackingError(401, 'UNAUTHENTICATED', 'Authentication required');
  }
  const headers = new Headers({ authorization: bearer });
  observation?.forward(headers);
  const contentType = request.headers.get('content-type');
  if (contentType !== null) headers.set('content-type', contentType);
  try {
    const run = () => core.fetch(new Request(request.url, {
      method: request.method,
      headers,
      body: request.body,
      ...(request.body ? { duplex: 'half' } : {}),
    }));
    return await (observation ? observation.response('core-rpc', run) : run());
  } catch {
    return trackingError(503, 'TEMPORARILY_UNAVAILABLE', 'Core unavailable');
  }
}

export default {
  fetch(request, env) {
    const route = trackingRoute(request);
    const observation = trackingObservation('gateway', route, request, env);
    const run = () => fetchTracking(request, env.CORE, route, observation);
    return observation ? observation.response('invocation', run) : run();
  },
};
