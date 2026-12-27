import assert from 'node:assert/strict';
import { registerHooks } from 'node:module';

assert.equal(process.permission.has('net'), false);
assert.equal(process.permission.has('fs.write'), false);
assert.equal(process.permission.has('child'), false);

const entrypoint = new URL('../index.ts', import.meta.url).href;
registerHooks({
  resolve(specifier, context, nextResolve) {
    if (specifier === './scope' && context.parentURL === entrypoint) {
      return nextResolve('./scope.ts', context);
    }
    return nextResolve(specifier, context);
  },
});

let fetchAttempts = 0;
globalThis.fetch = async () => {
  fetchAttempts += 1;
  throw new Error('Unexpected network request in the Gateway fixture');
};

process.on('exit', () => {
  if (fetchAttempts) {
    console.error('Unexpected fetch attempts:', fetchAttempts);
    process.exitCode = 1;
  }
});
