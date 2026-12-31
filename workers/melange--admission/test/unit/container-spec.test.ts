import { describe, expect, it } from "vitest";
import { buildContainerSpec, CONFIG_LABEL, ContainerSpecError, SPICEDB_BINARY } from "../../src/container-spec";
import type { Env } from "../../src/env";

const IMAGE = "registry.cloudflare.com/acct/spicedb@sha256:abc";
const env = (over: Env = {}): Env => ({
  SPICEDB_GRPC_PRESHARED_KEY: "preshared",
  SPICEDB_DATASTORE_CONN_URI: "postgres://u:p@ep-cool-123.us-east-2.aws.neon.tech/spicedb?sslmode=require",
  ...over,
});

describe("buildContainerSpec", () => {
  it("forwards only SPICEDB_* string vars and applies defaults", async () => {
    const spec = await buildContainerSpec(
      env({ GATEWAY_ENV: "staging", GATEWAY_API_KEYS: "secret", SPICEDB_LOG_FORMAT: "json" }),
      IMAGE,
    );
    expect(Object.keys(spec.env).sort()).toEqual([
      "SPICEDB_DATASTORE_CONN_URI",
      "SPICEDB_DATASTORE_ENGINE",
      "SPICEDB_GRPC_PRESHARED_KEY",
      "SPICEDB_HTTP_ENABLED",
      "SPICEDB_LOG_FORMAT",
    ]);
    expect(spec.env.SPICEDB_DATASTORE_ENGINE).toBe("postgres");
    expect(spec.env.SPICEDB_HTTP_ENABLED).toBe("true");
    expect(spec.presharedKey).toBe("preshared");
    expect(spec.image).toBe(IMAGE);
  });

  it("disables telemetry and appends extra args to the serve command", async () => {
    const spec = await buildContainerSpec(
      env({ GATEWAY_SPICEDB_EXTRA_ARGS: " --log-level=debug  --metrics-enabled=false " }),
      IMAGE,
    );
    expect(spec.entrypoint).toEqual([
      SPICEDB_BINARY,
      "serve",
      "--telemetry-endpoint=",
      "--log-level=debug",
      "--metrics-enabled=false",
    ]);
  });

  it("refuses unsafe or incomplete configuration", async () => {
    await expect(buildContainerSpec({}, IMAGE)).rejects.toThrow(ContainerSpecError);
    await expect(buildContainerSpec(env({ SPICEDB_GRPC_PRESHARED_KEY: undefined }), IMAGE)).rejects.toThrow(
      /PRESHARED/,
    );
    await expect(buildContainerSpec(env({ SPICEDB_DATASTORE_CONN_URI: undefined }), IMAGE)).rejects.toThrow(/CONN_URI/);
    await expect(buildContainerSpec(env({ SPICEDB_DATASTORE_ENGINE: "memory" }), IMAGE)).rejects.toThrow(/memory/);
    await expect(buildContainerSpec(env({ SPICEDB_DATASTORE_CONN_URI: "mysql://x" }), IMAGE)).rejects.toThrow(
      /postgres/,
    );
    await expect(buildContainerSpec(env({ GATEWAY_INSTANCE: "huge" }), IMAGE)).rejects.toThrow(/GATEWAY_INSTANCE/);
    await expect(buildContainerSpec(env({ GATEWAY_INACTIVITY_TIMEOUT_MS: "10" }), IMAGE)).rejects.toThrow(/INACTIVITY/);
    await expect(buildContainerSpec(env({ GATEWAY_INACTIVITY_TIMEOUT_MS: "90000abc" }), IMAGE)).rejects.toThrow(
      /INACTIVITY/,
    );
  });

  it("rejects the Neon pooler endpoint unless explicitly allowed", async () => {
    const pooled = env({
      SPICEDB_DATASTORE_CONN_URI: "postgres://u:p@ep-cool-123-pooler.us-east-2.aws.neon.tech/spicedb",
    });
    await expect(buildContainerSpec(pooled, IMAGE)).rejects.toThrow(/pooler/);
    await expect(
      buildContainerSpec({ ...pooled, GATEWAY_ALLOW_POOLED_DATASTORE: "true" }, IMAGE),
    ).resolves.toBeDefined();
  });

  it("derives a restart hash from image, instance, args and env but not from the inactivity timeout", async () => {
    const a = await buildContainerSpec(env(), IMAGE);
    expect((await buildContainerSpec(env(), IMAGE)).hash).toBe(a.hash);
    expect(a.hash).toMatch(/^[0-9a-f]{32}$/);
    expect((await buildContainerSpec(env(), `${IMAGE}2`)).hash).not.toBe(a.hash);
    expect((await buildContainerSpec(env({ SPICEDB_GRPC_PRESHARED_KEY: "rotated" }), IMAGE)).hash).not.toBe(a.hash);
    expect((await buildContainerSpec(env({ GATEWAY_INSTANCE: "standard-2" }), IMAGE)).hash).not.toBe(a.hash);
    expect((await buildContainerSpec(env({ GATEWAY_SPICEDB_EXTRA_ARGS: "--log-level=debug" }), IMAGE)).hash).not.toBe(
      a.hash,
    );
    expect((await buildContainerSpec(env({ GATEWAY_INACTIVITY_TIMEOUT_MS: "120000" }), IMAGE)).hash).toBe(a.hash);
  });

  it("exposes the label name used for rolling restarts", () => {
    expect(CONFIG_LABEL).toBe("gw.cfg");
  });
});
