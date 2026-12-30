import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { stripTypeScriptTypes } from 'node:module';
import { SourceTextModule } from 'node:vm';

const path = new URL('../upstream/workers/report/results.ts', import.meta.url);
const source = readFileSync(path, 'utf8');
const stripped = stripTypeScriptTypes(source);
const parsed = new SourceTextModule(stripped, { identifier: path.href });
assert.deepEqual(parsed.moduleRequests, []);
console.log('Parsed the pinned inference helper with no runtime module imports');
