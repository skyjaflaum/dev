import { describe, expect, it } from "vitest";
import { isPlaceholder, readRef, validateRef, withRef } from "../../scripts/lib/image-ref.mjs";

const ACCT = "a".repeat(32);
const DIGEST = "b".repeat(64);
const REF = `registry.cloudflare.com/${ACCT}/spicedb@sha256:${DIGEST}`;
const ZERO = `registry.cloudflare.com/${"0".repeat(32)}/spicedb@sha256:${"0".repeat(64)}`;

const config = (stagingRef: string, productionRef: string) => `{
  // top comment survives
  "name": "x",
  "env": {
    "staging": {
      "containers": [{ "class_name": "C", "images": { "spicedb": {
        // managed by tooling
        "image": "${stagingRef}"
      } } }]
    },
    "production": {
      "containers": [{ "class_name": "C", "images": { "spicedb": { "image": "${productionRef}" } } }]
    }
  }
}
`;

describe("image reference helpers", () => {
  it("validates the Cloudflare registry digest form", () => {
    expect(validateRef(REF)).toBe(REF);
    for (const bad of [
      "authzed/spicedb:v1.57.1",
      `docker.io/authzed/spicedb@sha256:${DIGEST}`,
      `registry.cloudflare.com/${ACCT}/spicedb:v1.57.1`,
      `registry.cloudflare.com/${ACCT}/spicedb@sha256:${"b".repeat(63)}`,
      `registry.cloudflare.com/short/spicedb@sha256:${DIGEST}`,
      undefined,
    ]) {
      expect(() => validateRef(bad)).toThrow(/invalid image reference/);
    }
  });

  it("recognises placeholders", () => {
    expect(isPlaceholder(ZERO)).toBe(true);
    expect(isPlaceholder(`registry.cloudflare.com/${"0".repeat(32)}/spicedb@sha256:${DIGEST}`)).toBe(true);
    expect(isPlaceholder(`registry.cloudflare.com/${ACCT}/spicedb@sha256:${"0".repeat(64)}`)).toBe(true);
    expect(isPlaceholder("garbage")).toBe(true);
    expect(isPlaceholder(undefined)).toBe(true);
    expect(isPlaceholder(REF)).toBe(false);
  });

  it("reads the reference of each environment", () => {
    const text = config(REF, ZERO);
    expect(readRef(text, "staging")).toBe(REF);
    expect(readRef(text, "production")).toBe(ZERO);
    expect(readRef(text, "nope")).toBeUndefined();
  });

  it("rewrites only the requested environment and preserves comments", () => {
    const text = config(ZERO, ZERO);
    const next = withRef(text, "staging", REF);
    expect(readRef(next, "staging")).toBe(REF);
    expect(readRef(next, "production")).toBe(ZERO);
    expect(next).toContain("// top comment survives");
    expect(next).toContain("// managed by tooling");
    expect(withRef(next, "staging", REF)).toBe(next); // idempotent
  });

  it("refuses invalid references and unknown environments", () => {
    expect(() => withRef(config(ZERO, ZERO), "staging", "nope")).toThrow(/invalid/);
    expect(() => withRef(config(ZERO, ZERO), "qa", REF)).toThrow(/no env\.qa/);
  });

  it("rewrites the synthetic JSONC container image shape", async () => {
    const { readFileSync } = await import("node:fs");
    const real = readFileSync(new URL("../fixtures/image-reference-shape.jsonc", import.meta.url), "utf8");
    const next = withRef(real, "production", REF);
    expect(readRef(next, "production")).toBe(REF);
    expect(isPlaceholder(readRef(next, "staging"))).toBe(true);
  });
});
