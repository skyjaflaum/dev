/**
 * Minimal structural view of a Durable Object namespace. Declaring it here (instead of using the
 * ambient workers-types `DurableObjectNamespace`) keeps every module except `index.ts` and
 * `spicedb-container.ts` free of Workers-only globals, so they type-check and unit-test under Node.
 */
export interface DurableObjectNamespaceLike {
  getByName(name: string, options?: { locationHint?: string }): { fetch(request: Request): Promise<Response> };
}

/**
 * Worker bindings and variables.
 *
 * Naming convention:
 *   GATEWAY_*   configure the Worker gateway itself.
 *   SPICEDB_*   are forwarded verbatim into the SpiceDB container's environment, so any SpiceDB
 *               flag can be tuned by adding `SPICEDB_<FLAG_NAME_UPPER_SNAKE>` as a var or secret.
 */
export interface Env {
  /** Durable Object namespace whose objects each own one SpiceDB container. Absent in local dev. */
  SPICEDB?: DurableObjectNamespaceLike;

  /** local | staging | production. Anything else is treated like production for safety. */
  GATEWAY_ENV?: string;
  /** Secret. Comma-separated bearer tokens accepted from clients (supports rotation). */
  GATEWAY_API_KEYS?: string;
  /** Number of container slots (Durable Objects) requests are spread across. Default 2. */
  GATEWAY_POOL_SIZE?: string;
  /** hash (route by resource/subject for cache locality) | random. Default hash. */
  GATEWAY_ROUTING?: string;
  /** "true" makes the cron trigger keep every slot warm. */
  GATEWAY_KEEP_WARM?: string;
  /** "true" honours the x-gw-force-slot header. Never allowed in production. */
  GATEWAY_ALLOW_SLOT_OVERRIDE?: string;
  /** Dev/test only: proxy to this SpiceDB HTTP base URL instead of a container. Never in production. */
  GATEWAY_UPSTREAM_URL?: string;
  /**
   * Best-effort Durable Object location hint (wnam, enam, sam, weur, eeur, apac, apac-ne, apac-se, oc,
   * afr, me). A slot's container is started near its Durable Object, so hint the region of your Neon
   * project: SpiceDB makes many sequential datastore reads per Check and database latency dominates.
   */
  GATEWAY_LOCATION_HINT?: string;
  /** Container instance type: lite | standard-1 | standard-2 | standard-3 | standard-4. */
  GATEWAY_INSTANCE?: string;
  /** Milliseconds of inactivity before a container is stopped. Default 3600000 (1h). */
  GATEWAY_INACTIVITY_TIMEOUT_MS?: string;
  /** Extra whitespace-separated CLI args appended to `spicedb serve`. */
  GATEWAY_SPICEDB_EXTRA_ARGS?: string;
  /** "true" allows a Neon `-pooler` (PgBouncer, transaction mode) host. Unverified with SpiceDB. */
  GATEWAY_ALLOW_POOLED_DATASTORE?: string;

  /** Secret. Preshared key the gateway uses to talk to SpiceDB. */
  SPICEDB_GRPC_PRESHARED_KEY?: string;
  /** Secret. Neon *direct* (non-pooled) Postgres connection URI. */
  SPICEDB_DATASTORE_CONN_URI?: string;

  [key: `SPICEDB_${string}`]: string | undefined;
}
