// Loaded only into the isolated Miniflare fixture. Delegate to the original
// bundle and real Queue message. Never infer a broker result from this hook.
import background from './background.js';

async function notice(env, data) {
  // Missing diagnostic records invalidate the journal. They must not choose
  // a disposition for a real message.
  try {
    await env.INVENTORY.fetch('https://inventory.example.invalid', {
      method:'POST', body:JSON.stringify(data), signal:AbortSignal.timeout(500),
    });
  } catch { /* the verifier checks completeness */ }
}

export default {
  async queue(batch, env, ctx) {
    const [message] = batch.messages;
    const identity = {
      publication:message.body.fixturePublication, broker:message.id,
      attempt:message.attempts, delivery:message.body.mlflowDeliveryId,
    };
    await notice(env, {kind:'start', ...identity, count:batch.messages.length,
      backlog:batch.metadata.metrics.backlogCount});
    // Carry the actual per-invocation identity only on the private test binding.
    const wrap = binding => ({
      fetch(url, options) {
        const headers = new Headers(options.headers);
        headers.set('x-fixture-queue-id', message.id);
        headers.set('x-fixture-queue-attempt', String(message.attempts));
        return binding.fetch(url, {...options, headers});
      },
    });
    const decisions = [];
    const messages = batch.messages.map(entry => ({
      id:entry.id, timestamp:entry.timestamp, attempts:entry.attempts, body:entry.body,
      ack(...args) { entry.ack(...args); decisions.push('ack'); },
      retry(...args) { entry.retry(...args); decisions.push('retry'); },
    }));
    await background.queue({queue:batch.queue, messages, metadata:batch.metadata},
      {...env, RECEIVER:wrap(env.RECEIVER), RECEIVER_B:wrap(env.RECEIVER_B)}, ctx);
    await notice(env, {kind:'decision', ...identity, decisions});
  },

  async scheduled(controller, env, ctx) {
    const hints = {async send(body, options) {
      const publication = crypto.randomUUID();
      const identity = {publication, delivery:body.mlflowDeliveryId};
      await notice(env, {kind:'publish', ...identity, delay:options?.delaySeconds ?? 0});
      const result = await env.HINTS.send({...body, fixturePublication:publication}, options);
      await notice(env, {kind:'accepted', ...identity});
      return result;
    }};
    return background.scheduled(controller, {...env, HINTS:hints}, ctx);
  },
};
