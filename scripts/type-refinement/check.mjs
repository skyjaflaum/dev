import { readdirSync } from 'node:fs';
import path from 'node:path';
import { pipeline } from 'node:stream/promises';
import { run } from 'node:test';
import { spec } from 'node:test/reporters';
import ts from 'typescript';
import { executionErrors, validateRegistry } from './registry.mjs';

if (ts.version !== '5.9.3') {
  console.error(`TypeScript 5.9.3 is required; found ${ts.version}.`);
  process.exit(1);
}
const root = path.resolve(import.meta.dirname, '../..');
const testsDir = path.join(root, '.github/config/type-refinement/tests');
const files = readdirSync(testsDir).filter(file => file.endsWith('.test.mjs')).sort().map(file => path.join(testsDir, file));
if (!files.length) {
  console.error('No type-refinement test suites were found.');
  process.exit(1);
}
const result = validateRegistry({ root });
const events = [];
let success = false;
const stream = run({ files, cwd: root });
for (const type of ['test:pass', 'test:fail']) stream.on(type, data => events.push({ type, data }));
stream.on('test:summary', summary => {
  if (!summary.file) success = summary.success;
});
await pipeline(stream, new spec(), process.stdout, { end: false });

const errors = [...result.errors, ...executionErrors(events, { root })];
if (!success || errors.length) {
  if (errors.length) console.error(errors.join('\n'));
  process.exitCode = 1;
} else {
  console.log(`Validated ${result.count} Poor AST-Grep assessment routes and required tests.`);
}
