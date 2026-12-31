import { afterEach, describe, expect, it, vi } from "vitest";
import { ContainerBackend, createBackend, UpstreamBackend } from "../../src/backend";
import type { GatewayConfig } from "../../src/config";
import type { DurableObjectNamespaceLike } from "../../src/env";

afterEach(() => vi.unstubAllGlobals());

const baseConfig: GatewayConfig = {
  environment: "local",
  apiKeys: ["k"],
  poolSize: 2,
  routing: "hash",
  keepWarm: false,
  allowSlotOverride: false,
  locationHint: undefined,
  upstreamUrl: undefined,
  presharedKey: undefined,
};

describe("UpstreamBackend", () => {
  it("rewrites the URL onto the upstream and replaces the credential", async () => {
    const seen: { url: string; auth: string | null; body: string }[] = [];
    const fetchImpl = (async (url: string, init: RequestInit) => {
      seen.push({
        url,
        auth: new Headers(init.headers).get("authorization"),
        body: await new Response(init.body as ConstructorParameters<typeof Response>[0]).text(),
      });
      return new Response("{}");
    }) as unknown as typeof fetch;
    const backend = new UpstreamBackend("http://spicedb:8443", "preshared", fetchImpl);

    await backend.send(
      0,
      new Request("http://gateway.internal/v1/permissions/check?x=1", {
        method: "POST",
        headers: { authorization: "Bearer client-token" },
        body: '{"a":1}',
      }),
    );
    expect(seen).toEqual([
      { url: "http://spicedb:8443/v1/permissions/check?x=1", auth: "Bearer preshared", body: '{"a":1}' },
    ]);
  });

  it("calls the global fetch without a bound receiver (Workers 'Illegal invocation' regression)", async () => {
    const globalFetch = vi.fn(function (this: unknown) {
      if (this !== undefined && this !== globalThis) throw new TypeError("Illegal invocation");
      return Promise.resolve(new Response("{}"));
    });
    vi.stubGlobal("fetch", globalFetch);
    const backend = new UpstreamBackend("http://spicedb:8443", "k");
    const response = await backend.send(
      1,
      new Request("http://gateway.internal/v1/schema/read", { method: "POST", body: "{}" }),
    );
    expect(response.status).toBe(200);
    expect(globalFetch).toHaveBeenCalledOnce();
  });

  it("warm() resolves when /healthz is OK and rejects otherwise", async () => {
    const up = new UpstreamBackend("http://s", "k", (async () => new Response("ok")) as unknown as typeof fetch);
    await expect(up.warm()).resolves.toBeUndefined();
    const down = new UpstreamBackend(
      "http://s",
      "k",
      (async () => new Response("no", { status: 503 })) as unknown as typeof fetch,
    );
    await expect(down.warm()).rejects.toThrow(/503/);
  });
});

describe("ContainerBackend", () => {
  it("routes to a Durable Object named after the slot", async () => {
    const names: string[] = [];
    const namespace: DurableObjectNamespaceLike = {
      getByName: (name) => {
        names.push(name);
        return { fetch: async () => new Response("{}") };
      },
    };
    const backend = new ContainerBackend(namespace);
    await backend.send(2, new Request("http://gateway.internal/v1/x"));
    await backend.warm(0);
    expect(names).toEqual(["slot-2", "slot-0"]);
  });

  it("passes the location hint through when configured and omits it otherwise", async () => {
    const calls: unknown[][] = [];
    const namespace: DurableObjectNamespaceLike = {
      getByName: (...args) => {
        calls.push(args);
        return { fetch: async () => new Response("{}") };
      },
    };
    await new ContainerBackend(namespace, "enam").send(1, new Request("http://gateway.internal/v1/x"));
    await new ContainerBackend(namespace).send(1, new Request("http://gateway.internal/v1/x"));
    expect(calls).toEqual([["slot-1", { locationHint: "enam" }], ["slot-1"]]);
  });

  it("warm() rejects when the slot's container is not ready", async () => {
    const namespace: DurableObjectNamespaceLike = {
      getByName: () => ({ fetch: async () => new Response("{}", { status: 503 }) }),
    };
    await expect(new ContainerBackend(namespace).warm(1)).rejects.toThrow(/slot 1.*503/);
  });
});

describe("createBackend", () => {
  it("prefers the upstream when configured, otherwise needs the Durable Object binding", () => {
    expect(createBackend({}, { ...baseConfig, upstreamUrl: "http://x", presharedKey: "k" })).toBeInstanceOf(
      UpstreamBackend,
    );
    expect(() => createBackend({}, baseConfig)).toThrow(/SPICEDB is missing/);
    const namespace: DurableObjectNamespaceLike = { getByName: () => ({ fetch: async () => new Response() }) };
    expect(createBackend({ SPICEDB: namespace }, baseConfig)).toBeInstanceOf(ContainerBackend);
  });
});
