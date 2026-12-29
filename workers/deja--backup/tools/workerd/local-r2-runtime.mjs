import { registerHooks } from 'node:module';
import { Miniflare as Runtime, convertV4MiniflareOptions } from 'miniflare';

const fixture = new URL('../../upstream/apps/backup/test/workerd.test.ts', import.meta.url);

registerHooks({
  resolve(specifier, context, nextResolve) {
    if (context.parentURL !== fixture.href) return nextResolve(specifier, context);
    if (specifier === 'miniflare') return nextResolve(import.meta.url, context);
    if (specifier === 'esbuild') {
      return nextResolve(specifier, { ...context, parentURL: import.meta.url });
    }
    return nextResolve(specifier, context);
  },
});

class Miniflare extends Runtime {
  constructor(options) {
    super({ ...options, host: '127.0.0.1', port: 0, cf: false, telemetry: { enabled: false } });
  }
}

export { Miniflare, convertV4MiniflareOptions };
