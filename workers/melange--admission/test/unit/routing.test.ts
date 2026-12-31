import { describe, expect, it } from "vitest";
import { fnv1a32, pickSlot, routeKey, slotName } from "../../src/routing";

describe("fnv1a32", () => {
  it("matches published FNV-1a test vectors", () => {
    expect(fnv1a32("")).toBe(0x811c9dc5);
    expect(fnv1a32("a")).toBe(0xe40c292c);
    expect(fnv1a32("foobar")).toBe(0xbf9cf968);
  });
});

describe("routeKey", () => {
  const object = { objectType: "doc", objectId: "d1" };

  it("keys check, expand and lookup-subjects by resource", () => {
    for (const path of ["/v1/permissions/check", "/v1/permissions/expand", "/v1/permissions/subjects"]) {
      expect(routeKey(path, { resource: object })).toBe("r:doc:d1");
    }
  });

  it("keys lookup-resources by subject", () => {
    expect(routeKey("/v1/permissions/resources", { subject: { object: { objectType: "user", objectId: "u1" } } })).toBe(
      "s:user:u1",
    );
  });

  it("keys bulk checks by the first item's resource", () => {
    expect(
      routeKey("/v1/permissions/checkbulk", {
        items: [{ resource: object }, { resource: { objectType: "x", objectId: "y" } }],
      }),
    ).toBe("r:doc:d1");
  });

  it("returns undefined when there is nothing to hash", () => {
    expect(routeKey("/v1/permissions/check", {})).toBeUndefined();
    expect(routeKey("/v1/permissions/check", { resource: { objectType: 1 } })).toBeUndefined();
    expect(routeKey("/v1/permissions/checkbulk", { items: [] })).toBeUndefined();
    expect(routeKey("/v1/relationships/write", { updates: [] })).toBeUndefined();
    expect(routeKey("/v1/permissions/check", null)).toBeUndefined();
  });
});

describe("pickSlot", () => {
  it("is deterministic for a key in hash mode and always in range", () => {
    for (let poolSize = 1; poolSize <= 8; poolSize++) {
      for (let i = 0; i < 200; i++) {
        const key = `r:doc:${i}`;
        const slot = pickSlot({ key, poolSize, mode: "hash" });
        expect(slot).toBe(pickSlot({ key, poolSize, mode: "hash" }));
        expect(slot).toBeGreaterThanOrEqual(0);
        expect(slot).toBeLessThan(poolSize);
      }
    }
  });

  it("spreads keys across every slot", () => {
    const seen = new Set<number>();
    for (let i = 0; i < 500; i++) seen.add(pickSlot({ key: `r:doc:${i}`, poolSize: 4, mode: "hash" }));
    expect(seen.size).toBe(4);
  });

  it("uses the injected random source for random mode and for keyless requests", () => {
    expect(pickSlot({ key: "k", poolSize: 4, mode: "random", random: () => 0.74 })).toBe(2);
    expect(pickSlot({ key: undefined, poolSize: 4, mode: "hash", random: () => 0.99 })).toBe(3);
    expect(pickSlot({ key: undefined, poolSize: 4, mode: "hash", random: () => 1 })).toBe(0); // never out of range
  });

  it("names slots stably", () => {
    expect(slotName(3)).toBe("slot-3");
  });
});
