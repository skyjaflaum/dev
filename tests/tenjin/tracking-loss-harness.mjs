import { start as startP02 } from './p02-workerd.mjs';

export function start(context) {
  return startP02({ ...context, exerciseResponseLoss: true });
}
