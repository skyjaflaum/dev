import { readdirSync, readFileSync } from 'node:fs';
import { SourceTextModule } from 'node:vm';

const experiments = new URL('../experiments/', import.meta.url);
const files = readdirSync(experiments, { recursive: true })
  .filter(path => path.endsWith('.mjs'));

for (const path of files) {
  const source = readFileSync(new URL(path, experiments), 'utf8');
  new SourceTextModule(source, { identifier: path });
}

console.log(`Parsed ${files.length} pinned JavaScript files`);
