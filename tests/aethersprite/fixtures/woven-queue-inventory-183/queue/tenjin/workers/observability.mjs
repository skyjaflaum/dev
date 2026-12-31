// Do not await optional telemetry; a rejecting sink cannot escape the request.
export function safeInfo(...args) {
  try { void Promise.resolve(console.info(...args)).catch(() => {}); } catch { /* optional */ }
}

// Bounded local invocation telemetry; never capture request data or exceptions.
export function observed(role, operation, handler) {
  return async (...args) => {
    const start = Date.now();
    const [request, env] = args;
    let local;
    if (env?.TENJIN_OBSERVE_LOCAL === '1' && /^[a-z0-9_-]{1,64}$/.test(env.OBS_RELEASE ?? '') &&
        /^[a-z0-9_-]{1,64}$/.test(env.OBS_CONFIGURATION ?? '')) {
      const incoming = ['core','transfer'].includes(role) ? request?.headers?.get('x-tenjin-observation') : null;
      try {
        const operationRef = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(incoming ?? '')
          ? incoming : crypto.randomUUID();
        local = {operationRef};
      } catch { /* optional instrumentation cannot prevent admission */ }
    }
    let outcome = 'error';
    try {
      const result = await handler(args[0], args[1], args[2], local, ...args.slice(3));
      outcome = result instanceof Response ? (result.status < 400 ? 'success' : [401, 403].includes(result.status) ? 'denied' : result.status < 500 ? 'client_error' : 'error') : 'completed';
      return result;
    } finally {
      try { safeInfo(JSON.stringify({event:'worker_invocation', role, operation, outcome, duration_ms:Math.max(0, Date.now()-start)})); } catch { /* telemetry must not affect service behavior */ }
      if (local) {
        try { safeInfo(JSON.stringify({event:'local_observation',version:1,utc_ms:Date.now(),
          release:env.OBS_RELEASE,configuration:env.OBS_CONFIGURATION,role,operation,outcome,
          duration_ms:Math.max(0,Date.now()-start),operation_ref:local.operationRef,attempt:1})); } catch { /* optional sink */ }
      }
    }
  };
}
