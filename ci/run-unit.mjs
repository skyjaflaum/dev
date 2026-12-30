import { spawnSync } from 'node:child_process';
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';

const [worker] = process.argv.slice(2);
if (!/^[a-z0-9][a-z0-9-]*$/.test(worker)) throw new Error('Invalid Worker ID.');

function run(command, args) {
  const result = spawnSync(command, args, { stdio: 'inherit' });
  if (result.error) throw result.error;
  if (result.status !== 0) process.exit(result.status ?? 1);
}

const workspace = join('workers', worker);
const manifest = join(workspace, 'package.json');
const scripts = existsSync(manifest) ? JSON.parse(readFileSync(manifest, 'utf8')).scripts ?? {} : {};
const test = ['test:unit', 'test'].find(name => Object.hasOwn(scripts, name));
const crates = join(workspace, 'crates');
const rustWorkspace = [join(workspace, 'Cargo.toml'), join(crates, 'Cargo.toml')].find(existsSync);
const rust = rustWorkspace ? [rustWorkspace] : existsSync(crates)
  ? readdirSync(crates, { withFileTypes: true }).filter(crate => crate.isDirectory())
    .map(crate => join(crates, crate.name, 'Cargo.toml')).filter(existsSync).sort()
  : [];
if (!test && !rust.length) throw new Error('Selected Worker has no unit-test command.');
if (test) run('npm', ['run', test, '--workspace', `./${workspace}`]);
for (const manifest of rust) run('cargo', ['test', '--locked', '--manifest-path', manifest]);
