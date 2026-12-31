import { describe, expect, it } from "vitest";
import { ConfigError, loadConfig } from "../../src/config";
import type { Env } from "../../src/env";

const KEY = "0123456789abcdef-gateway-key";
const base = (over: Env = {}): Env => ({ GATEWAY_ENV: "staging", GATEWAY_API_KEYS: KEY, ...over });

describe("loadConfig", () => {
  it("applies defaults", () => {
    const config = loadConfig(base());
    expect(config).toMatchObject({
      environment: "staging",
      poolSize: 2,
      routing: "hash",
      keepWarm: false,
      allowSlotOverride: false,
      upstreamUrl: undefined,
    });
    expect(config.apiKeys).toEqual([KEY]);
  });

  it("parses multiple keys for rotation", () => {
    expect(loadConfig(base({ GATEWAY_API_KEYS: ` ${KEY} , ${KEY}2 ,,` })).apiKeys).toEqual([KEY, `${KEY}2`]);
  });

  it("requires keys, and long ones outside local", () => {
    expect(() => loadConfig({ GATEWAY_ENV: "staging" })).toThrow(ConfigError);
    expect(() => loadConfig(base({ GATEWAY_API_KEYS: "short" }))).toThrow(/at least 16/);
    expect(loadConfig({ GATEWAY_ENV: "local", GATEWAY_API_KEYS: "short" }).apiKeys).toEqual(["short"]);
  });

  it("treats a missing or unknown environment as production", () => {
    expect(loadConfig({ GATEWAY_API_KEYS: KEY }).environment).toBe("production");
    expect(() => loadConfig({ GATEWAY_API_KEYS: KEY, GATEWAY_ALLOW_SLOT_OVERRIDE: "true" })).toThrow(/production/);
  });

  it("validates pool size and routing", () => {
    for (const bad of ["0", "17", "x", "1.5", "4abc", ""]) {
      expect(() => loadConfig(base({ GATEWAY_POOL_SIZE: bad }))).toThrow(/POOL_SIZE/);
    }
    expect(loadConfig(base({ GATEWAY_POOL_SIZE: "4", GATEWAY_ROUTING: "RANDOM" }))).toMatchObject({
      poolSize: 4,
      routing: "random",
    });
    expect(() => loadConfig(base({ GATEWAY_ROUTING: "sticky" }))).toThrow(/ROUTING/);
  });

  it("allows an upstream only outside production and requires the preshared key", () => {
    const upstream = { GATEWAY_UPSTREAM_URL: "http://127.0.0.1:8443/" };
    expect(() => loadConfig(base({ ...upstream, GATEWAY_ENV: "production" }))).toThrow(/production/);
    expect(() => loadConfig(base(upstream))).toThrow(/PRESHARED_KEY/);
    expect(loadConfig(base({ ...upstream, SPICEDB_GRPC_PRESHARED_KEY: "k" })).upstreamUrl).toBe(
      "http://127.0.0.1:8443",
    );
    expect(() => loadConfig(base({ GATEWAY_UPSTREAM_URL: "not a url", SPICEDB_GRPC_PRESHARED_KEY: "k" }))).toThrow(
      /valid URL/,
    );
    expect(() => loadConfig(base({ GATEWAY_UPSTREAM_URL: "ftp://x", SPICEDB_GRPC_PRESHARED_KEY: "k" }))).toThrow(
      /http/,
    );
  });

  it("validates the location hint", () => {
    expect(loadConfig(base()).locationHint).toBeUndefined();
    expect(loadConfig(base({ GATEWAY_LOCATION_HINT: " ENAM " })).locationHint).toBe("enam");
    expect(loadConfig(base({ GATEWAY_LOCATION_HINT: "apac-se" })).locationHint).toBe("apac-se");
    expect(() => loadConfig(base({ GATEWAY_LOCATION_HINT: "mars" }))).toThrow(/LOCATION_HINT/);
  });

  it("parses boolean flags", () => {
    expect(loadConfig(base({ GATEWAY_KEEP_WARM: "TRUE", GATEWAY_ALLOW_SLOT_OVERRIDE: "1" }))).toMatchObject({
      keepWarm: true,
      allowSlotOverride: true,
    });
  });
});
