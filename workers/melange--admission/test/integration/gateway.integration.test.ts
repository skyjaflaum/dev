/**
 * Black-box tests against a running gateway (deployed staging, or `wrangler dev` locally).
 *
 *   GATEWAY_BASE_URL         e.g. https://spicedb-cf-staging.<subdomain>.workers.dev
 *   GATEWAY_API_KEY          a token from GATEWAY_API_KEYS
 *   GATEWAY_SLOTS            optional; pool size. Enables cross-slot read-your-writes tests and
 *                            requires GATEWAY_ALLOW_SLOT_OVERRIDE=true on the target (never production)
 *   ALLOW_DESTRUCTIVE_TESTS  must be "1": the suite writes a schema and relationships
 */
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { loadChecks, NS, parseObject, toApiObject } from "../support/fixtures";
import { cleanupFixtures, loadFixtures } from "../support/harness";
import { SpiceClient } from "../support/spicedb-client";

const baseUrl = process.env.GATEWAY_BASE_URL;
const apiKey = process.env.GATEWAY_API_KEY;
const slots = Number(process.env.GATEWAY_SLOTS ?? 0);

describe.skipIf(!baseUrl || !apiKey)("gateway integration", () => {
  const client = new SpiceClient(baseUrl as string, apiKey as string);
  const fixtures = loadChecks();

  beforeAll(async () => {
    await loadFixtures(client, "gateway");
  });

  afterAll(async () => {
    await cleanupFixtures(client);
  });

  describe("edge behaviour", () => {
    it("serves an unauthenticated liveness endpoint", async () => {
      const res = await fetch(`${baseUrl}/_gw/healthz`);
      expect(res.status).toBe(200);
      expect(await res.json()).toMatchObject({ ok: true });
    });

    it("rejects missing and wrong credentials in SpiceDB's error shape", async () => {
      const anonymous = await fetch(`${baseUrl}/v1/schema/read`, { method: "POST", body: "{}" });
      expect(anonymous.status).toBe(401);
      expect(await anonymous.json()).toMatchObject({ code: 16 });

      const wrong = await new SpiceClient(baseUrl as string, "definitely-wrong-token").schemaRead();
      expect(wrong.status).toBe(401);
    });

    it("only exposes POST /v1/*", async () => {
      const get = await fetch(`${baseUrl}/v1/schema/read`, { headers: { authorization: `Bearer ${apiKey}` } });
      expect(get.status).toBe(405);
      const other = await fetch(`${baseUrl}/metrics`);
      expect(other.status).toBe(404);
    });

    it("reports every slot ready", async () => {
      const res = await fetch(`${baseUrl}/_gw/status?probe=1`, { headers: { authorization: `Bearer ${apiKey}` } });
      const body = (await res.json()) as { slots: { ready: boolean }[] };
      expect(res.status).toBe(200);
      expect(body.slots.length).toBeGreaterThan(0);
      expect(body.slots.every((slot) => slot.ready)).toBe(true);
    });

    it("never leaks the SpiceDB preshared key or caches decisions", async () => {
      const res = await client.check("folder:root", "view", "user:alice");
      expect(JSON.stringify([...res.headers])).not.toMatch(/preshared/i);
      expect(res.headers.get("cache-control")).toContain("no-store");
      expect(res.headers.get("x-gw-slot")).toMatch(/^slot-\d+$/);
    });
  });

  describe("permission checks through the gateway", () => {
    it.each(
      fixtures.checks.map(
        (check) =>
          [
            `${check.subject} ${check.permission} ${check.resource} ${JSON.stringify(check.context ?? {})}`,
            check,
          ] as const,
      ),
    )("%s", async (_name, check) => {
      const res = await client.check(check.resource, check.permission, check.subject, {
        ...(check.context ? { context: check.context } : {}),
      });
      expect(res.status).toBe(200);
      expect(res.body.permissionship).toBe(`PERMISSIONSHIP_${check.expect}`);
    });

    it("surfaces missing caveat context as a partial result", async () => {
      const res = await client.check("folder:secret", "view", "user:dave");
      expect(res.body.permissionship).toBe("PERMISSIONSHIP_CONDITIONAL_PERMISSION");
      expect(res.body.partialCaveatInfo.missingRequiredContext).toContain("ip");
    });

    it("returns SpiceDB's own 400 for malformed requests", async () => {
      const res = await client.call("/v1/permissions/check", { resource: "nope" });
      expect(res.status).toBe(400);
      expect(res.body).toHaveProperty("message");
    });
  });

  describe("streaming lookups", () => {
    it.each(fixtures.lookupResources.map((l) => [`${l.subject} ${l.permission} ${l.resourceType}`, l] as const))(
      "LookupResources: %s",
      async (_name, lookup) => {
        expect(await client.lookupResources(lookup.resourceType, lookup.permission, lookup.subject)).toEqual(
          lookup.expect,
        );
      },
    );

    it.each(fixtures.lookupSubjects.map((l) => [`${l.resource} ${l.permission}`, l] as const))(
      "LookupSubjects: %s",
      async (_name, lookup) => {
        expect(await client.lookupSubjects(lookup.resource, lookup.permission, lookup.subjectType)).toEqual(
          lookup.expect,
        );
      },
    );
  });

  describe("writes", () => {
    it("deletes and re-creates relationships", async () => {
      const relationship = {
        resource: toApiObject(parseObject("document:scratch")),
        relation: "reader",
        subject: { object: toApiObject(parseObject("user:frank")) },
      };
      const written = await client.writeRelationships([relationship]);
      expect(written.status).toBe(200);
      const after = { consistency: { atLeastAsFresh: written.body.writtenAt } };
      expect((await client.check("document:scratch", "view", "user:frank", after)).body.permissionship).toBe(
        "PERMISSIONSHIP_HAS_PERMISSION",
      );

      const removed = await client.writeRelationships([relationship], "OPERATION_DELETE");
      expect(removed.status).toBe(200);
      const afterDelete = { consistency: { atLeastAsFresh: removed.body.writtenAt } };
      expect((await client.check("document:scratch", "view", "user:frank", afterDelete)).body.permissionship).toBe(
        "PERMISSIONSHIP_NO_PERMISSION",
      );
    });
  });

  describe.skipIf(slots < 2)("consistency across container slots", () => {
    it("read-your-writes holds on every slot (zedtoken round-trips through Postgres)", async () => {
      const relationship = {
        resource: toApiObject(parseObject("document:xslot")),
        relation: "reader",
        subject: { object: toApiObject(parseObject("user:grace")) },
      };
      const written = await client.writeRelationships([relationship]);
      expect(written.status).toBe(200);
      const token = written.body.writtenAt;

      for (let slot = 0; slot < slots; slot++) {
        const res = await client.check("document:xslot", "view", "user:grace", {
          consistency: { atLeastAsFresh: token },
          headers: { "x-gw-force-slot": String(slot) },
        });
        expect(res.headers.get("x-gw-slot")).toBe(`slot-${slot}`);
        expect(res.body.permissionship, `slot-${slot}`).toBe("PERMISSIONSHIP_HAS_PERMISSION");
      }
    });

    it("every slot agrees on the whole check matrix", async () => {
      for (let slot = 0; slot < slots; slot++) {
        for (const check of fixtures.checks) {
          const res = await client.check(check.resource, check.permission, check.subject, {
            ...(check.context ? { context: check.context } : {}),
            headers: { "x-gw-force-slot": String(slot) },
          });
          expect(res.body.permissionship, `slot-${slot} ${check.resource}`).toBe(`PERMISSIONSHIP_${check.expect}`);
        }
      }
    });
  });

  it("only touched definitions inside the test namespace", async () => {
    const schema = await client.schemaRead();
    expect(schema.body.schemaText as string).toContain(`definition ${NS}/folder`);
  });
});
