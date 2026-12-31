import { randomUUID } from 'node:crypto';

// Console implementations may return a rejected promise in local runtimes.
export function safeInfo(...args) {
  try { void Promise.resolve(console.info(...args)).catch(() => {}); } catch { /* optional telemetry */ }
}
export function safeWarn(...args) {
  try { void Promise.resolve(console.warn(...args)).catch(() => {}); } catch { /* optional telemetry */ }
}

// Bounded local invocation telemetry; never capture request data or exceptions.
export function observed(role, operation, handler) {
  return async (...args) => {
    const start = Date.now();
    let outcome = 'error';
    try {
      const result = await handler(...args);
      outcome = result instanceof Response ? (result.status < 400 ? 'success' : [401, 403].includes(result.status) ? 'denied' : result.status < 500 ? 'client_error' : 'error') : 'completed';
      return result;
    } finally {
      try { safeInfo(JSON.stringify({event:'worker_invocation', role, operation, outcome, duration_ms:Math.max(0, Date.now()-start)})); } catch { /* telemetry must not affect service behavior */ }
    }
  };
}

// The ordinary transport has its own bounded outcome vocabulary.
export function dispatchOutcome(value) {
  return ['succeeded', 'retry', 'held', 'stale', 'ambiguous', 'failed'].includes(value) ? value : 'other';
}

// This is an invocation-local correlation reference. It is not an event ID
// and cannot join retries or substitute for a durable admission receipt.
export function admissionObservation() {
  let operationRef;
  try { operationRef = randomUUID(); } catch { return () => {}; }
  const started = Date.now();
  const outcomes = new Set(['started', 'authorized', 'denied', 'invalid', 'committed',
    'duplicate', 'conflict', 'unavailable']);
  const observe = (outcome) => {
    if (!outcomes.has(outcome)) return;
    try {
      safeInfo(JSON.stringify({
        schema: 'aet.obs.v1', event: 'admission', role: 'producer', operation: 'admit',
        operation_ref: operationRef, outcome, duration_ms: Math.max(0, Date.now() - started),
      }));
    } catch { /* Observation cannot affect admission or settlement. */ }
  };
  observe.link = (durableRef) => {
    if (typeof durableRef !== 'string' || !/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(durableRef)) return;
    try { safeInfo(JSON.stringify({schema:'aet.obs.v1', event:'admission_link', role:'producer',
      invocation_ref:operationRef, operation_ref:durableRef})); } catch { /* observation is optional */ }
  };
  return observe;
}

export function admissionOutcome(status, result) {
  if (status === 201) return 'committed';
  if (status === 409 && result?.id === 'EventAlreadyIngested') return 'duplicate';
  if (status === 409 && result?.id === 'EventBodyConflict') return 'conflict';
  if (status === 401 || status === 403 || status === 409) return 'denied';
  if (status >= 400 && status < 500) return 'invalid';
  return 'unavailable';
}

// Only a database-generated opaque reference is accepted. No caller IDs or
// arbitrary values may be used as correlation or metric labels.
export function durableObservation(role, operation, outcome, operationRef) {
  if (typeof operationRef !== 'string' || !/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(operationRef)) return;
  const allowed = role === 'producer' && operation === 'admit' && ['committed', 'duplicate'].includes(outcome) ||
    role === 'dispatch' && operation === 'claim' && outcome === 'claimed' ||
    role === 'dispatch' && operation === 'dispatch_result' && ['succeeded', 'retry', 'held', 'stale', 'ambiguous', 'failed'].includes(outcome) ||
    role === 'dispatch' && operation === 'settlement' && ['committed', 'stale'].includes(outcome);
  if (!allowed) return;
  try { safeInfo(JSON.stringify({schema:'aet.obs.v1', event:'durable_operation', role,
    operation, outcome, operation_ref:operationRef})); } catch { /* evidence cannot affect effects */ }
}

// Diagnostic classification does not change the durable retry policy.
export function permitObservation(outcome, startedAt) {
  if (!['allowed', 'denied', 'unavailable', 'transport_error', 'unexpected'].includes(outcome)) return;
  try {
    safeInfo(JSON.stringify({
      schema: 'aet.obs.v1', event: 'permit_decision', role: 'dispatch',
      operation: 'verify_permit', outcome, duration_ms: Math.max(0, Date.now() - startedAt),
    }));
  } catch { /* A missing telemetry sink must not change the delivery result. */ }
}

export function repairScanObservation(profile, count, startedAt) {
  if (!['ordinary', 'mlflow'].includes(profile) || !Number.isSafeInteger(count) || count < 0 || count > 4) return;
  try {
    safeInfo(JSON.stringify({
      schema: 'aet.obs.v1', event: 'repair_scan', role: 'repair', operation: 'scan',
      profile, outcome: 'scanned', selected: count, duration_ms: Math.max(0, Date.now() - startedAt),
    }));
  } catch { /* A missing telemetry sink must not change repair. */ }
}
