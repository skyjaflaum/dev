import './no-network.mjs';
import { run } from 'node:test';
import { tap } from 'node:test/reporters';
import { fileURLToPath } from 'node:url';

const selectedNames = [
  'health probes only one R2 read and reports failure without details',
  'starts one idempotent job and lists its running state',
  'paginates jobs in request order when more than one page exists',
  'exports, stores, verifies, and detects corruption without leaking credentials',
  'fails closed on an unavailable export and malformed backup identifiers',
  'rejects missing or malformed manifests and never serves an incomplete export',
  'reports failed and unavailable workflows without presenting a completed backup',
  'does not follow redirects from the signed export URL',
];

const testFile = new URL('./apps/backup/test/backup.fixture.ts', import.meta.url);
const patterns = selectedNames.map(name => new RegExp(`^${RegExp.escape(name)}$`));
const stream = run({
  files: [fileURLToPath(testFile)],
  isolation: 'none',
  testNamePatterns: patterns,
});

const passed = [];
const failed = [];
stream.on('test:pass', data => passed.push(data));
stream.on('test:fail', data => failed.push(data));

for await (const chunk of stream.compose(tap)) process.stdout.write(String(chunk));

const counts = new Map();
let invalid = failed.length !== 0;
for (const { name, skip, todo } of passed) {
  counts.set(name, (counts.get(name) ?? 0) + 1);
  if (!selectedNames.includes(name) || skip !== undefined || todo !== undefined) invalid = true;
}
if (passed.length !== selectedNames.length) invalid = true;
for (const name of selectedNames) if (counts.get(name) !== 1) invalid = true;

if (invalid) {
  console.error('Backup selection failed event validation: expected each of the eight pinned tests exactly once, all passing, with no skipped, todo or unexpected results.');
  process.exitCode = 1;
}
