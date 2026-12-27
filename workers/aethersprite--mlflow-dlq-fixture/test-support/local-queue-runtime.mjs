import { registerHooks } from 'node:module';
import { Miniflare as Runtime, convertV4MiniflareOptions } from 'miniflare';

const fixture = new URL('../upstream/mlflow-dlq-provider-fixture.mjs', import.meta.url);

process.env.TENJIN_R2_LIVE = '0';

registerHooks({
  resolve(specifier, context, nextResolve) {
    if (context.parentURL === fixture.href && specifier === 'miniflare') {
      return nextResolve(import.meta.url, context);
    }
    return nextResolve(specifier, context);
  },
});

class Miniflare extends Runtime {
  constructor(options) {
    super({
      ...options,
      host: '127.0.0.1',
      port: 0,
      cf: false,
      telemetry: { enabled: false },
    });
  }
}

export { Miniflare, convertV4MiniflareOptions };
