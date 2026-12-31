import { DurableObject } from "cloudflare:workers";
import { buildContainerSpec, CONFIG_LABEL, type ContainerSpec, IMAGE_KEY, SPICEDB_HTTP_PORT } from "./container-spec";
import type { Env } from "./env";
import { errorResponse, GrpcCode } from "./errors";

const STARTUP_DEADLINE_MS = 60_000;
const POLL_INTERVAL_MS = 250;
const FAILURE_BACKOFF_MS = 5_000;
const STOP_GRACE_MS = 20_000;
const SIGTERM = 15;

/**
 * One slot of the SpiceDB pool: a Durable Object that owns exactly one SpiceDB container.
 *
 * Responsibilities:
 *  - start the container on first use and wait until SpiceDB answers /healthz;
 *  - inject the preshared key (clients never see it);
 *  - roll the container when its image or configuration changes (detected through a label);
 *  - proxy requests to SpiceDB's HTTP gateway on port 8443.
 */
export class SpiceDBContainer extends DurableObject<Env> {
  #spec: ContainerSpec | undefined;
  #starting: Promise<void> | undefined;
  #healthy = false;
  #monitoring = false;
  #lastFailure = 0;

  override async fetch(request: Request): Promise<Response> {
    try {
      await this.#ensureRunning();
    } catch (error) {
      console.error(`container not ready: ${String(error)}`);
      return errorResponse(503, GrpcCode.UNAVAILABLE, "SpiceDB container is not ready", {
        "retry-after": "2",
        "x-gw-error": "container-not-ready",
      });
    }

    const url = new URL(request.url);
    const headers = new Headers(request.headers);
    headers.delete("host");
    headers.set("authorization", `Bearer ${this.#spec?.presharedKey ?? ""}`);
    const init: RequestInit & { duplex?: "half" } = {
      method: request.method,
      headers,
      body: request.body,
      duplex: "half",
    };
    const upstream = new Request(`http://container${url.pathname}${url.search}`, init as RequestInit);
    // `container` is non-null here: #ensureRunning throws when it is missing.
    return (this.ctx.container as NonNullable<typeof this.ctx.container>).getTcpPort(SPICEDB_HTTP_PORT).fetch(upstream);
  }

  async #ensureRunning(): Promise<void> {
    const container = this.ctx.container;
    if (!container) {
      throw new Error("no container is attached to this Durable Object; check containers[] in wrangler.jsonc");
    }
    if (this.#healthy && container.running) return;
    // Memoise so a burst of requests on a cold slot triggers exactly one startup.
    this.#starting ??= this.#boot(container).finally(() => {
      this.#starting = undefined;
    });
    await this.#starting;
  }

  async #boot(container: NonNullable<DurableObjectState["container"]>): Promise<void> {
    if (Date.now() - this.#lastFailure < FAILURE_BACKOFF_MS) {
      throw new Error("a startup attempt failed moments ago; backing off");
    }
    try {
      const image = container.images[IMAGE_KEY];
      if (!image) {
        throw new Error(`no image named "${IMAGE_KEY}" under containers[].images in wrangler.jsonc`);
      }
      this.#spec ??= await buildContainerSpec(this.env, image);
      const spec = this.#spec;

      if (container.running) {
        // The container outlived this object (eviction or redeploy). Roll it if config changed.
        const info = await container.inspect();
        if (info?.labels?.[CONFIG_LABEL] !== spec.hash) {
          console.log("configuration or image changed; restarting container");
          await this.#stop(container);
        }
      }

      if (!container.running) {
        await container.setInactivityTimeout(spec.inactivityTimeoutMs);
        container.start({
          image: spec.image,
          instance: spec.instance,
          // Neon is reached over the public internet with SpiceDB's own connection pool.
          enableInternet: true,
          env: spec.env,
          entrypoint: spec.entrypoint,
          labels: { [CONFIG_LABEL]: spec.hash },
        });
      }
      this.#watch(container);

      await this.#waitUntilHealthy(container);
      this.#healthy = true;
    } catch (error) {
      this.#healthy = false;
      this.#lastFailure = Date.now();
      throw error;
    }
  }

  #watch(container: NonNullable<DurableObjectState["container"]>): void {
    if (this.#monitoring) return;
    this.#monitoring = true;
    const onExit = (detail: string): void => {
      this.#healthy = false;
      this.#monitoring = false;
      console.log(`container stopped: ${detail}`);
    };
    container
      .monitor()
      .then(() => onExit("exited"))
      .catch((error: unknown) => onExit(`error: ${String(error)}`));
  }

  async #waitUntilHealthy(container: NonNullable<DurableObjectState["container"]>): Promise<void> {
    const port = container.getTcpPort(SPICEDB_HTTP_PORT);
    const deadline = Date.now() + STARTUP_DEADLINE_MS;
    let lastError: unknown;
    while (Date.now() < deadline) {
      if (!container.running) {
        throw new Error(
          "container exited during startup (check Neon connectivity, that migrations ran, and the binary path)",
        );
      }
      try {
        const response = await port.fetch("http://container/healthz");
        await response.body?.cancel();
        if (response.ok) return;
        lastError = new Error(`healthz returned HTTP ${response.status}`);
      } catch (error) {
        lastError = error;
      }
      await scheduler.wait(POLL_INTERVAL_MS);
    }
    throw new Error(`SpiceDB not healthy after ${STARTUP_DEADLINE_MS}ms: ${String(lastError)}`);
  }

  async #stop(container: NonNullable<DurableObjectState["container"]>): Promise<void> {
    container.signal(SIGTERM);
    await Promise.race([container.monitor().catch(() => undefined), scheduler.wait(STOP_GRACE_MS)]);
    if (container.running) {
      await container.destroy("restarting for new configuration");
    }
    this.#healthy = false;
    this.#monitoring = false;
  }
}
