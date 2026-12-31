import type { GatewayConfig } from "./config";
import type { DurableObjectNamespaceLike, Env } from "./env";
import { slotName } from "./routing";

/** Where authenticated, sanitised requests are sent. Two implementations: containers and plain HTTP. */
export interface Backend {
  /** Sends a request to a slot. The request carries no client credentials. */
  send(slot: number, request: Request): Promise<Response>;
  /** Wakes a slot and resolves once its SpiceDB answers /healthz; rejects otherwise. */
  warm(slot: number): Promise<void>;
}

/** Production backend: one Durable Object per slot, each owning one SpiceDB container. */
export class ContainerBackend implements Backend {
  constructor(
    private readonly namespace: DurableObjectNamespaceLike,
    private readonly locationHint?: string,
  ) {}

  send(slot: number, request: Request): Promise<Response> {
    // Only the first get() for an object honours the hint, which is exactly when placement is decided.
    const stub = this.locationHint
      ? this.namespace.getByName(slotName(slot), { locationHint: this.locationHint })
      : this.namespace.getByName(slotName(slot));
    return stub.fetch(request);
  }

  async warm(slot: number): Promise<void> {
    const response = await this.send(slot, new Request("http://gateway.internal/healthz"));
    await response.body?.cancel();
    if (!response.ok) {
      throw new Error(`slot ${slot} is not ready (HTTP ${response.status})`);
    }
  }
}

/**
 * Dev/test backend: proxies to a SpiceDB HTTP endpoint (for example docker compose) and injects the
 * preshared key itself, mirroring what the container Durable Object does in production.
 */
export class UpstreamBackend implements Backend {
  constructor(
    private readonly baseUrl: string,
    private readonly presharedKey: string,
    // Not `= fetch`: a bare reference stored on `this` and invoked as `this.fetchImpl(...)` runs with
    // the wrong receiver and Workers throws "Illegal invocation". Resolve the global at call time.
    private readonly fetchImpl: typeof fetch = (input, init) => fetch(input, init),
  ) {}

  send(_slot: number, request: Request): Promise<Response> {
    const url = new URL(request.url);
    const headers = new Headers(request.headers);
    headers.set("authorization", `Bearer ${this.presharedKey}`);
    const init: RequestInit & { duplex?: "half" } = {
      method: request.method,
      headers,
      body: request.body,
      duplex: "half",
    };
    return this.fetchImpl(`${this.baseUrl}${url.pathname}${url.search}`, init as RequestInit);
  }

  async warm(): Promise<void> {
    const response = await this.fetchImpl(`${this.baseUrl}/healthz`);
    await response.body?.cancel();
    if (!response.ok) {
      throw new Error(`upstream is not ready (HTTP ${response.status})`);
    }
  }
}

export function createBackend(env: Env, config: GatewayConfig): Backend {
  if (config.upstreamUrl) {
    // loadConfig guarantees presharedKey is present whenever upstreamUrl is.
    return new UpstreamBackend(config.upstreamUrl, config.presharedKey ?? "");
  }
  if (!env.SPICEDB) {
    throw new Error("Durable Object binding SPICEDB is missing; deploy with a Wrangler env that defines it");
  }
  return new ContainerBackend(env.SPICEDB, config.locationHint);
}
