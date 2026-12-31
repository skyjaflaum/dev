import { parseBool } from "./config";
import type { Env } from "./env";

/** Key of the image under `containers[].images` in wrangler.jsonc. */
export const IMAGE_KEY = "spicedb";
export const SPICEDB_HTTP_PORT = 8443;
/** Absolute path of the binary in the upstream image (Chainguard-based, no shell, no PATH tricks). */
export const SPICEDB_BINARY = "/usr/local/bin/spicedb";
/** Container label carrying a hash of the applied configuration; drives lazy rolling restarts. */
export const CONFIG_LABEL = "gw.cfg";

export const INSTANCE_TYPES = ["lite", "standard-1", "standard-2", "standard-3", "standard-4"] as const;
export type InstanceType = (typeof INSTANCE_TYPES)[number];

export interface ContainerSpec {
  image: string;
  instance: InstanceType;
  /** Environment passed to the SpiceDB process (everything in Env prefixed SPICEDB_). */
  env: Record<string, string>;
  entrypoint: string[];
  inactivityTimeoutMs: number;
  presharedKey: string;
  /** Hash of everything that requires a container restart when it changes. */
  hash: string;
}

export class ContainerSpecError extends Error {
  override name = "ContainerSpecError";
}

const DEFAULT_INACTIVITY_MS = 60 * 60 * 1000;
const MIN_INACTIVITY_MS = 60 * 1000;

async function sha256Hex(value: string): Promise<string> {
  const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(value));
  return [...new Uint8Array(digest)].map((byte) => byte.toString(16).padStart(2, "0")).join("");
}

function hostOf(uri: string): string {
  try {
    return new URL(uri).hostname;
  } catch {
    throw new ContainerSpecError("SPICEDB_DATASTORE_CONN_URI is not a valid URL");
  }
}

export async function buildContainerSpec(env: Env, image: string): Promise<ContainerSpec> {
  const containerEnv: Record<string, string> = {};
  for (const [key, value] of Object.entries(env)) {
    if (key.startsWith("SPICEDB_") && typeof value === "string") {
      containerEnv[key] = value;
    }
  }
  containerEnv.SPICEDB_DATASTORE_ENGINE ??= "postgres";
  containerEnv.SPICEDB_HTTP_ENABLED ??= "true";

  const presharedKey = containerEnv.SPICEDB_GRPC_PRESHARED_KEY;
  if (!presharedKey) {
    throw new ContainerSpecError("SPICEDB_GRPC_PRESHARED_KEY is not set");
  }

  const engine = containerEnv.SPICEDB_DATASTORE_ENGINE;
  if (engine === "memory") {
    throw new ContainerSpecError("the memory datastore would lose all data on every container restart");
  }
  const connUri = containerEnv.SPICEDB_DATASTORE_CONN_URI;
  if (!connUri) {
    throw new ContainerSpecError("SPICEDB_DATASTORE_CONN_URI is not set");
  }
  if (engine === "postgres" && !/^postgres(ql)?:\/\//.test(connUri)) {
    throw new ContainerSpecError("SPICEDB_DATASTORE_CONN_URI must be a postgres:// URI");
  }
  if (/-pooler\./.test(hostOf(connUri)) && !parseBool(env.GATEWAY_ALLOW_POOLED_DATASTORE)) {
    throw new ContainerSpecError(
      "SPICEDB_DATASTORE_CONN_URI points at a Neon -pooler host (PgBouncer, transaction mode). " +
        "Use the direct endpoint, or set GATEWAY_ALLOW_POOLED_DATASTORE=true to accept the risk.",
    );
  }

  const instance = (env.GATEWAY_INSTANCE ?? "standard-1").trim() as InstanceType;
  if (!INSTANCE_TYPES.includes(instance)) {
    throw new ContainerSpecError(`GATEWAY_INSTANCE must be one of ${INSTANCE_TYPES.join(", ")}`);
  }

  const inactivityTimeoutMs = Number(env.GATEWAY_INACTIVITY_TIMEOUT_MS ?? DEFAULT_INACTIVITY_MS);
  if (!Number.isInteger(inactivityTimeoutMs) || inactivityTimeoutMs < MIN_INACTIVITY_MS) {
    throw new ContainerSpecError(`GATEWAY_INACTIVITY_TIMEOUT_MS must be an integer >= ${MIN_INACTIVITY_MS}`);
  }

  const extraArgs = (env.GATEWAY_SPICEDB_EXTRA_ARGS ?? "").split(/\s+/).filter(Boolean);
  // `--telemetry-endpoint=` (empty) disables upstream telemetry. A flag is used rather than an empty
  // env var because empty environment values are ignored by SpiceDB's config loader.
  const entrypoint = [SPICEDB_BINARY, "serve", "--telemetry-endpoint=", ...extraArgs];

  const hash = (
    await sha256Hex(
      JSON.stringify({
        image,
        instance,
        entrypoint,
        env: Object.entries(containerEnv).sort(([a], [b]) => a.localeCompare(b)),
      }),
    )
  ).slice(0, 32);

  return { image, instance, env: containerEnv, entrypoint, inactivityTimeoutMs, presharedKey, hash };
}
