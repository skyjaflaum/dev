import { readFileSync } from 'node:fs';
import { stripTypeScriptTypes } from 'node:module';
import { SourceTextModule } from 'node:vm';

const sourceFiles = [
  '../index.ts',
  '../scope.ts',
  './observability.test.mts',
  './preview.test.mts',
];

for (const path of sourceFiles) {
  const source = readFileSync(new URL(path, import.meta.url), 'utf8');
  new SourceTextModule(stripTypeScriptTypes(source), { identifier: path });
}
