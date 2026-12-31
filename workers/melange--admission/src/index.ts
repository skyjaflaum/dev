import { createBackend } from "./backend";
import { ConfigError, type GatewayConfig, loadConfig } from "./config";
import type { Env } from "./env";
import { errorResponse, GrpcCode } from "./errors";
import { handleRequest, warmAll } from "./gateway";
import { SpiceDBContainer } from "./spicedb-container";

// Durable Object classes must be exported from the Worker's main module.
export { SpiceDBContainer };

const configs = new WeakMap<object, GatewayConfig>();

function configFor(env: Env): GatewayConfig {
  let config = configs.get(env);
  if (!config) {
    config = loadConfig(env);
    configs.set(env, config);
  }
  return config;
}

export default {
  async fetch(request, env): Promise<Response> {
    try {
      const config = configFor(env);
      return await handleRequest(request, config, { backend: createBackend(env, config) });
    } catch (error) {
      if (error instanceof ConfigError) {
        // Details stay in the logs; clients only learn that the gateway is misconfigured.
        console.error(`gateway misconfigured: ${error.message}`);
        return errorResponse(500, GrpcCode.INTERNAL, "gateway is misconfigured");
      }
      throw error;
    }
  },

  async scheduled(_controller, env, ctx): Promise<void> {
    const config = configFor(env);
    if (!config.keepWarm) return;
    ctx.waitUntil(warmAll(config, createBackend(env, config)));
  },
} satisfies ExportedHandler<Env>;
