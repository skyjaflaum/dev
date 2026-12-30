import { readFile } from 'node:fs/promises';
import { convertV4MiniflareOptions, Miniflare } from 'miniflare';

export async function start({ workers, scratch }) {
  const contents = await readFile(workers['thrust--spike-0004-space'], 'utf8');
  let denied = 0;
  const config = convertV4MiniflareOptions({
    host: '127.0.0.1',
    port: 0,
    cf: false,
    compatibilityDate: '2026-11-18',
    modules: [{ type: 'ESModule', path: 'worker.mjs', contents }],
    outboundService() {
      denied++;
      return new Response('Outbound traffic is disabled', { status: 403 });
    },
  });
  const runtime = new Miniflare({ ...config, resourceTmpPath: scratch });
  try {
    const origin = (await runtime.ready).origin;
    return {
      env: { THRUST_SPACE_ORIGIN: origin },
      async close() {
        await runtime.dispose();
        if (denied) throw new Error('The fixture attempted outbound traffic.');
      },
    };
  } catch (error) {
    await runtime.dispose();
    throw error;
  }
}
