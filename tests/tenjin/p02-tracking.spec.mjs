import { test } from 'node:test';
import { checkP02 } from './p02-sdk.mjs';

test('stock MLflow SDK tracks experiments and runs through the packed Gateway and Core', { timeout: 45_000 }, async () => {
  await checkP02(process.env);
});
