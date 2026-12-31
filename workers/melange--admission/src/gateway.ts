import { isAuthorized } from "./auth";
import type { Backend } from "./backend";
import type { GatewayConfig } from "./config";
import { errorResponse, GrpcCode } from "./errors";
import { pickSlot, RETRYABLE_READ_PATHS, routeKey, slotName } from "./routing";

export interface GatewayDeps {
  backend: Backend;
  random?: () => number;
}

/** Largest body we are willing to buffer for routing and replay. Reads are tiny; writes stream. */
const MAX_BUFFERED_BODY_BYTES = 256 * 1024;
const FORWARDED_REQUEST_HEADERS = ["content-type", "accept", "x-request-id", "traceparent", "tracestate"];
const RETRYABLE_STATUSES = new Set([502, 503, 504]);
const INTERNAL_ORIGIN = "http://gateway.internal";

const json = (value: unknown, status = 200): Response =>
  new Response(JSON.stringify(value), {
    status,
    headers: { "content-type": "application/json", "cache-control": "no-store" },
  });

export async function handleRequest(request: Request, config: GatewayConfig, deps: GatewayDeps): Promise<Response> {
  const url = new URL(request.url);

  if (url.pathname === "/_gw/healthz") {
    return json({ ok: true, environment: config.environment });
  }
  if (url.pathname === "/_gw/status") {
    return status(request, url, config, deps);
  }
  if (url.pathname.startsWith("/v1/")) {
    return proxy(request, url, config, deps);
  }
  return errorResponse(404, GrpcCode.NOT_FOUND, "not found");
}

async function status(request: Request, url: URL, config: GatewayConfig, deps: GatewayDeps): Promise<Response> {
  if (request.method !== "GET") {
    return errorResponse(405, GrpcCode.UNIMPLEMENTED, "method not allowed", { allow: "GET" });
  }
  if (!(await isAuthorized(request, config.apiKeys))) {
    return unauthenticated();
  }
  const summary = {
    environment: config.environment,
    backend: config.upstreamUrl ? "upstream" : "container",
    poolSize: config.poolSize,
    routing: config.routing,
    keepWarm: config.keepWarm,
  };
  if (url.searchParams.get("probe") !== "1") {
    return json(summary);
  }
  const slots = await Promise.all(
    Array.from({ length: config.poolSize }, async (_, index) => {
      const started = Date.now();
      try {
        await deps.backend.warm(index);
        return { slot: slotName(index), ready: true, ms: Date.now() - started };
      } catch (error) {
        return { slot: slotName(index), ready: false, ms: Date.now() - started, error: String(error) };
      }
    }),
  );
  return json({ ...summary, slots }, slots.every((slot) => slot.ready) ? 200 : 503);
}

async function proxy(request: Request, url: URL, config: GatewayConfig, deps: GatewayDeps): Promise<Response> {
  // Every SpiceDB HTTP endpoint is POST. Rejecting everything else shrinks the exposed surface.
  if (request.method !== "POST") {
    return errorResponse(405, GrpcCode.UNIMPLEMENTED, "method not allowed", { allow: "POST" });
  }
  if (!(await isAuthorized(request, config.apiKeys))) {
    return unauthenticated();
  }

  const replayable = RETRYABLE_READ_PATHS.has(url.pathname);
  let bufferedBody: string | undefined;
  let key: string | undefined;

  if (replayable) {
    const declared = Number(request.headers.get("content-length") ?? 0);
    if (declared > MAX_BUFFERED_BODY_BYTES) return tooLarge();
    bufferedBody = await request.text();
    if (bufferedBody.length > MAX_BUFFERED_BODY_BYTES) return tooLarge();
    if (config.routing === "hash") {
      try {
        key = routeKey(url.pathname, JSON.parse(bufferedBody));
      } catch {
        // Not JSON: let SpiceDB produce the proper 400. Route randomly meanwhile.
      }
    }
  }

  let slot = pickSlot({
    key,
    poolSize: config.poolSize,
    mode: config.routing,
    ...(deps.random ? { random: deps.random } : {}),
  });

  const forced = config.allowSlotOverride ? request.headers.get("x-gw-force-slot") : null;
  if (forced !== null) {
    const index = Number(forced);
    if (!Number.isInteger(index) || index < 0 || index >= config.poolSize) {
      return errorResponse(400, GrpcCode.INVALID_ARGUMENT, `x-gw-force-slot must be 0..${config.poolSize - 1}`);
    }
    slot = index;
  }

  const buildRequest = (): Request => {
    const headers = new Headers();
    for (const name of FORWARDED_REQUEST_HEADERS) {
      const value = request.headers.get(name);
      if (value !== null) headers.set(name, value);
    }
    if (!headers.has("content-type")) headers.set("content-type", "application/json");
    const init: RequestInit & { duplex?: "half" } = {
      method: "POST",
      headers,
      body: bufferedBody ?? request.body,
      duplex: "half",
    };
    return new Request(`${INTERNAL_ORIGIN}${url.pathname}${url.search}`, init as RequestInit);
  };

  let used = slot;
  let retried = false;
  let outcome = await attempt(deps.backend, used, buildRequest);

  if (replayable && config.poolSize > 1 && isRetryable(outcome)) {
    await discard(outcome);
    used = (slot + 1) % config.poolSize;
    retried = true;
    outcome = await attempt(deps.backend, used, buildRequest);
  }

  if ("error" in outcome) {
    console.error(`backend ${slotName(used)} failed: ${String(outcome.error)}`);
    return errorResponse(503, GrpcCode.UNAVAILABLE, "SpiceDB backend unavailable", { "retry-after": "2" });
  }

  const response = new Response(outcome.response.body, outcome.response);
  response.headers.set("x-gw-slot", slotName(used));
  if (retried) response.headers.set("x-gw-retried", "1");
  if (!response.headers.has("cache-control")) response.headers.set("cache-control", "no-store");
  return response;
}

type Outcome = { response: Response } | { error: unknown };

async function attempt(backend: Backend, slot: number, build: () => Request): Promise<Outcome> {
  try {
    return { response: await backend.send(slot, build()) };
  } catch (error) {
    return { error };
  }
}

const isRetryable = (outcome: Outcome): boolean =>
  "error" in outcome || RETRYABLE_STATUSES.has(outcome.response.status);

async function discard(outcome: Outcome): Promise<void> {
  if ("response" in outcome) await outcome.response.body?.cancel();
}

const unauthenticated = (): Response =>
  errorResponse(401, GrpcCode.UNAUTHENTICATED, "missing or invalid bearer token", {
    "www-authenticate": "Bearer",
  });

const tooLarge = (): Response => errorResponse(413, GrpcCode.INVALID_ARGUMENT, "request body too large");

/** Wakes every slot. Used by the cron trigger when GATEWAY_KEEP_WARM is enabled. */
export async function warmAll(config: GatewayConfig, backend: Backend): Promise<void> {
  const results = await Promise.allSettled(Array.from({ length: config.poolSize }, (_, index) => backend.warm(index)));
  for (const [index, result] of results.entries()) {
    if (result.status === "rejected") {
      console.warn(`keep-warm: ${slotName(index)} failed: ${String(result.reason)}`);
    }
  }
}
