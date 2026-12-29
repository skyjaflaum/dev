import { registerHooks } from 'node:module';

const donorConfigurations = new Set([
  new URL('./profile/cloudflare.config.ts', import.meta.url).href,
  new URL('./profile/broker/cloudflare.config.ts', import.meta.url).href,
  new URL('./profile/compute/cloudflare.config.ts', import.meta.url).href,
]);

// The donor's cf/config module re-exports this public configuration surface.
registerHooks({
  resolve(specifier, context, nextResolve) {
    const selected = specifier === 'cf/config' && donorConfigurations.has(context.parentURL)
      ? '@cloudflare/config/public'
      : specifier;
    return nextResolve(selected, context);
  },
});
