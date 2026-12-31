import type { Env } from "./env";

export type Routing = "hash" | "random";

export interface GatewayConfig {
  environment: string;
  apiKeys: readonly string[];
  poolSize: number;
  routing: Routing;
  keepWarm: boolean;
  allowSlotOverride: boolean;
  /** Durable Object location hint applied when a slot is first created. */
  locationHint: string | undefined;
  /** Set only for local/test runs. Mutually exclusive with production. */
  upstreamUrl: string | undefined;
  /** Required in upstream mode (the gateway injects it); containers receive it via their own env. */
  presharedKey: string | undefined;
}

export class ConfigError extends Error {
  override name = "ConfigError";
}

const MIN_KEY_LENGTH = 16;
const MAX_POOL_SIZE = 16;
export const LOCATION_HINTS = [
  "wnam",
  "enam",
  "sam",
  "weur",
  "eeur",
  "apac",
  "apac-ne",
  "apac-se",
  "oc",
  "afr",
  "me",
] as const;
const TRUE_VALUES = new Set(["1", "true", "yes", "on"]);

export const parseBool = (value: string | undefined): boolean =>
  value !== undefined && TRUE_VALUES.has(value.trim().toLowerCase());

export function loadConfig(env: Env): GatewayConfig {
  // Unknown or missing environment names get production strictness.
  const environment = (env.GATEWAY_ENV ?? "production").trim().toLowerCase() || "production";
  const isLocal = environment === "local";
  const isProduction = environment === "production";

  const apiKeys = (env.GATEWAY_API_KEYS ?? "")
    .split(",")
    .map((key) => key.trim())
    .filter(Boolean);
  if (apiKeys.length === 0) {
    throw new ConfigError("GATEWAY_API_KEYS is not set");
  }
  if (!isLocal && apiKeys.some((key) => key.length < MIN_KEY_LENGTH)) {
    throw new ConfigError(`every GATEWAY_API_KEYS entry must be at least ${MIN_KEY_LENGTH} characters`);
  }

  // Number(), not parseInt(): "1.5" or "4abc" must be rejected, not silently truncated.
  const poolSize = Number(env.GATEWAY_POOL_SIZE ?? "2");
  if (!Number.isInteger(poolSize) || poolSize < 1 || poolSize > MAX_POOL_SIZE) {
    throw new ConfigError(`GATEWAY_POOL_SIZE must be an integer between 1 and ${MAX_POOL_SIZE}`);
  }

  const routing = (env.GATEWAY_ROUTING ?? "hash").trim().toLowerCase();
  if (routing !== "hash" && routing !== "random") {
    throw new ConfigError("GATEWAY_ROUTING must be 'hash' or 'random'");
  }

  const locationHint = env.GATEWAY_LOCATION_HINT?.trim().toLowerCase() || undefined;
  if (locationHint && !(LOCATION_HINTS as readonly string[]).includes(locationHint)) {
    throw new ConfigError(`GATEWAY_LOCATION_HINT must be one of ${LOCATION_HINTS.join(", ")}`);
  }

  const allowSlotOverride = parseBool(env.GATEWAY_ALLOW_SLOT_OVERRIDE);
  if (allowSlotOverride && isProduction) {
    throw new ConfigError("GATEWAY_ALLOW_SLOT_OVERRIDE must not be enabled in production");
  }

  let upstreamUrl: string | undefined;
  const rawUpstream = env.GATEWAY_UPSTREAM_URL?.trim();
  if (rawUpstream) {
    if (isProduction) {
      throw new ConfigError("GATEWAY_UPSTREAM_URL must not be set in production");
    }
    let parsed: URL;
    try {
      parsed = new URL(rawUpstream);
    } catch {
      throw new ConfigError("GATEWAY_UPSTREAM_URL is not a valid URL");
    }
    if (parsed.protocol !== "http:" && parsed.protocol !== "https:") {
      throw new ConfigError("GATEWAY_UPSTREAM_URL must be http(s)");
    }
    upstreamUrl = parsed.toString().replace(/\/+$/, "");
    if (!env.SPICEDB_GRPC_PRESHARED_KEY) {
      throw new ConfigError("SPICEDB_GRPC_PRESHARED_KEY is required with GATEWAY_UPSTREAM_URL");
    }
  }

  return {
    environment,
    apiKeys,
    poolSize,
    routing,
    keepWarm: parseBool(env.GATEWAY_KEEP_WARM),
    allowSlotOverride,
    locationHint,
    upstreamUrl,
    presharedKey: env.SPICEDB_GRPC_PRESHARED_KEY,
  };
}
