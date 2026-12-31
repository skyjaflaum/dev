import { describe, expect, it, vi } from "vitest";
import type { Backend } from "../../src/backend";
import type { GatewayConfig } from "../../src/config";
import { handleRequest } from "../../src/gateway";
import { fnv1a32 } from "../../src/routing";

const KEY = "test-gateway-key-0123456789";

interface Call {
  slot: number;
  url: string;
  headers: Headers;
  body: string;
}

class FakeBackend implements Backend {
  calls: Call[] = [];
  warmed: number[] = [];
  constructor(
    private readonly handler: (slot: number, request: Request) => Response | Promise<Response> = () => ok(),
    private readonly warmHandler: (slot: number) => Promise<void> = async () => {},
  ) {}
  async send(slot: number, request: Request): Promise<Response> {
    this.calls.push({ slot, url: request.url, headers: request.headers, body: await request.clone().text() });
    return this.handler(slot, request);
  }
  async warm(slot: number): Promise<void> {
    this.warmed.push(slot);
    await this.warmHandler(slot);
  }
}

const ok = (body = "{}", status = 200) =>
  new Response(body, { status, headers: { "content-type": "application/json" } });
const config = (over: Partial<GatewayConfig> = {}): GatewayConfig => ({
  environment: "staging",
  apiKeys: [KEY],
  poolSize: 2,
  routing: "hash",
  keepWarm: false,
  allowSlotOverride: false,
  locationHint: undefined,
  upstreamUrl: undefined,
  presharedKey: undefined,
  ...over,
});
const post = (path: string, body: unknown, headers: Record<string, string> = {}) =>
  new Request(`https://gw.test${path}`, {
    method: "POST",
    headers: { authorization: `Bearer ${KEY}`, "content-type": "application/json", ...headers },
    body: typeof body === "string" ? body : JSON.stringify(body),
  });
const check = (id: string) => ({ resource: { objectType: "doc", objectId: id }, permission: "view", subject: {} });

describe("health and status", () => {
  it("serves /_gw/healthz without auth and without touching the backend", async () => {
    const backend = new FakeBackend();
    const res = await handleRequest(new Request("https://gw.test/_gw/healthz"), config(), { backend });
    expect(res.status).toBe(200);
    expect(await res.json()).toEqual({ ok: true, environment: "staging" });
    expect(backend.calls).toHaveLength(0);
    expect(backend.warmed).toHaveLength(0);
  });

  it("requires auth for /_gw/status and only allows GET", async () => {
    const backend = new FakeBackend();
    const anon = await handleRequest(new Request("https://gw.test/_gw/status"), config(), { backend });
    expect(anon.status).toBe(401);
    const post405 = await handleRequest(post("/_gw/status", {}), config(), { backend });
    expect(post405.status).toBe(405);
  });

  it("probes every slot and reports 503 when one is down", async () => {
    const withAuth = () =>
      new Request("https://gw.test/_gw/status?probe=1", { headers: { authorization: `Bearer ${KEY}` } });
    const healthy = new FakeBackend();
    const good = await handleRequest(withAuth(), config(), { backend: healthy });
    expect(good.status).toBe(200);
    expect(((await good.json()) as any).slots.map((s: any) => s.ready)).toEqual([true, true]);

    const degraded = new FakeBackend(undefined, async (slot) => {
      if (slot === 1) throw new Error("boom");
    });
    const bad = await handleRequest(withAuth(), config(), { backend: degraded });
    expect(bad.status).toBe(503);
    const body = (await bad.json()) as any;
    expect(body.slots[1]).toMatchObject({ slot: "slot-1", ready: false });
  });
});

describe("authentication and method handling", () => {
  it("rejects missing and wrong tokens with a SpiceDB-shaped error and never calls the backend", async () => {
    const backend = new FakeBackend();
    for (const authorization of [undefined, "Bearer wrong", "Basic abc"]) {
      const headers: Record<string, string> = authorization ? { authorization } : {};
      const req = new Request("https://gw.test/v1/permissions/check", { method: "POST", headers, body: "{}" });
      const res = await handleRequest(req, config(), { backend });
      expect(res.status).toBe(401);
      expect(res.headers.get("www-authenticate")).toBe("Bearer");
      expect(await res.json()).toMatchObject({ code: 16 });
    }
    expect(backend.calls).toHaveLength(0);
  });

  it("only allows POST on /v1 and 404s everything else", async () => {
    const backend = new FakeBackend();
    const get = await handleRequest(
      new Request("https://gw.test/v1/schema/read", { headers: { authorization: `Bearer ${KEY}` } }),
      config(),
      { backend },
    );
    expect(get.status).toBe(405);
    expect(get.headers.get("allow")).toBe("POST");
    for (const path of ["/", "/healthz", "/metrics", "/openapi.json", "/v2/x"]) {
      expect((await handleRequest(new Request(`https://gw.test${path}`), config(), { backend })).status).toBe(404);
    }
    expect(backend.calls).toHaveLength(0);
  });
});

describe("forwarding", () => {
  it("forwards path, query and body, strips the client credential and annotates the response", async () => {
    const backend = new FakeBackend((_slot, _req) => ok('{"ok":true}'));
    const body = JSON.stringify(check("d1"));
    const res = await handleRequest(
      post("/v1/permissions/check?x=1", body, {
        cookie: "session=1",
        "x-request-id": "rid-1",
        "cf-connecting-ip": "1.2.3.4",
      }),
      config(),
      { backend },
    );
    expect(await res.text()).toBe('{"ok":true}');
    expect(res.headers.get("x-gw-slot")).toMatch(/^slot-[01]$/);
    expect(res.headers.get("cache-control")).toBe("no-store");
    expect(backend.calls).toHaveLength(1);
    const [call] = backend.calls as [Call];
    expect(call.url).toBe("http://gateway.internal/v1/permissions/check?x=1");
    expect(call.body).toBe(body);
    expect(call.headers.get("authorization")).toBeNull();
    expect(call.headers.get("cookie")).toBeNull();
    expect(call.headers.get("cf-connecting-ip")).toBeNull();
    expect(call.headers.get("x-request-id")).toBe("rid-1");
    expect(call.headers.get("content-type")).toBe("application/json");
  });

  it("streams bodies for non-read endpoints without buffering or retrying", async () => {
    let first = true;
    const backend = new FakeBackend(() => {
      if (first) {
        first = false;
        return ok("{}", 503);
      }
      return ok();
    });
    const res = await handleRequest(post("/v1/relationships/write", { updates: [] }), config(), { backend });
    expect(res.status).toBe(503); // passed through, not retried
    expect(backend.calls).toHaveLength(1);
    expect(backend.calls[0]?.body).toBe('{"updates":[]}');
  });

  it("passes streaming (NDJSON) responses through intact", async () => {
    const lines = ['{"result":{"a":1}}', '{"result":{"a":2}}'].join("\n");
    const backend = new FakeBackend(() => new Response(lines, { headers: { "content-type": "application/json" } }));
    const res = await handleRequest(
      post("/v1/permissions/resources", { subject: { object: { objectType: "u", objectId: "1" } } }),
      config(),
      { backend },
    );
    expect(await res.text()).toBe(lines);
  });

  it("forwards non-JSON bodies on read paths so SpiceDB can return its own 400", async () => {
    const backend = new FakeBackend(() => ok('{"code":3}', 400));
    const res = await handleRequest(post("/v1/permissions/check", "not json"), config(), { backend });
    expect(res.status).toBe(400);
    expect(backend.calls[0]?.body).toBe("not json");
  });

  it("rejects oversized bodies on buffered paths", async () => {
    const backend = new FakeBackend();
    const huge = "x".repeat(256 * 1024 + 1);
    const res = await handleRequest(post("/v1/permissions/check", huge), config(), { backend });
    expect(res.status).toBe(413);
    expect(backend.calls).toHaveLength(0);
  });
});

describe("routing", () => {
  it("sends the same resource to the same slot every time and uses both slots overall", async () => {
    const backend = new FakeBackend();
    for (let round = 0; round < 3; round++) {
      for (let i = 0; i < 40; i++) {
        await handleRequest(post("/v1/permissions/check", check(`d${i}`)), config(), { backend });
      }
    }
    const slotsByResource = new Map<string, Set<number>>();
    for (const call of backend.calls) {
      const id = JSON.parse(call.body).resource.objectId as string;
      slotsByResource.set(id, (slotsByResource.get(id) ?? new Set()).add(call.slot));
    }
    expect([...slotsByResource.values()].every((slots) => slots.size === 1)).toBe(true);
    expect(new Set(backend.calls.map((c) => c.slot)).size).toBe(2);
    expect(backend.calls[0]?.slot).toBe(fnv1a32("r:doc:d0") % 2);
  });

  it("uses the random source in random mode", async () => {
    const backend = new FakeBackend();
    await handleRequest(post("/v1/permissions/check", check("d1")), config({ routing: "random", poolSize: 4 }), {
      backend,
      random: () => 0.8,
    });
    expect(backend.calls[0]?.slot).toBe(3);
  });

  it("honours x-gw-force-slot only when enabled and validates it", async () => {
    const forced = new FakeBackend();
    const on = config({ allowSlotOverride: true, poolSize: 3 });
    const res = await handleRequest(post("/v1/permissions/check", check("d1"), { "x-gw-force-slot": "2" }), on, {
      backend: forced,
    });
    expect(forced.calls[0]?.slot).toBe(2);
    expect(res.headers.get("x-gw-slot")).toBe("slot-2");
    for (const bad of ["3", "-1", "x"]) {
      const r = await handleRequest(post("/v1/permissions/check", check("d1"), { "x-gw-force-slot": bad }), on, {
        backend: forced,
      });
      expect(r.status).toBe(400);
    }

    const off = new FakeBackend();
    await handleRequest(post("/v1/permissions/check", check("d1"), { "x-gw-force-slot": "1" }), config(), {
      backend: off,
    });
    expect(off.calls[0]?.slot).toBe(fnv1a32("r:doc:d1") % 2); // header ignored
  });
});

describe("failover for idempotent reads", () => {
  it("retries once on the next slot after a 503 and marks the response", async () => {
    const backend = new FakeBackend((slot) => (slot === fnv1a32("r:doc:d1") % 2 ? ok("{}", 503) : ok('{"ok":1}')));
    const res = await handleRequest(post("/v1/permissions/check", check("d1")), config(), { backend });
    expect(res.status).toBe(200);
    expect(res.headers.get("x-gw-retried")).toBe("1");
    expect(backend.calls).toHaveLength(2);
    expect(backend.calls[0]?.slot).not.toBe(backend.calls[1]?.slot);
    expect(backend.calls[1]?.body).toBe(backend.calls[0]?.body); // body replayed intact
  });

  it("retries after a thrown error, then gives up with a 503 and retry-after", async () => {
    vi.spyOn(console, "error").mockImplementation(() => {});
    const backend = new FakeBackend(() => {
      throw new Error("network");
    });
    const res = await handleRequest(post("/v1/permissions/check", check("d1")), config(), { backend });
    expect(res.status).toBe(503);
    expect(res.headers.get("retry-after")).toBe("2");
    expect(await res.json()).toMatchObject({ code: 14 });
    expect(backend.calls).toHaveLength(2);
  });

  it("does not retry client errors or when the pool has a single slot", async () => {
    const four = new FakeBackend(() => ok("{}", 400));
    await handleRequest(post("/v1/permissions/check", check("d1")), config(), { backend: four });
    expect(four.calls).toHaveLength(1);

    const single = new FakeBackend(() => ok("{}", 503));
    await handleRequest(post("/v1/permissions/check", check("d1")), config({ poolSize: 1 }), { backend: single });
    expect(single.calls).toHaveLength(1);
  });
});
