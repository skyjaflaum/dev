import { execFileSync, spawnSync } from 'node:child_process';
import { existsSync, readdirSync, readFileSync, realpathSync } from 'node:fs';
import { dirname, isAbsolute, join, relative, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('..', import.meta.url));
const products = new Set([
  'aethersprite', 'civn', 'cygnus', 'deja', 'flarebase', 'fulcrum', 'gud', 'mapi', 'melange',
  'pande', 'tenjin', 'thrust',
]);

if (process.argv[2] === 'candidate') {
  const [base, head] = process.argv.slice(3);
  const [commit, parents, tree] = execFileSync('git', ['show', '-s', '--format=%H%n%P%n%T'], {
    cwd: root,
    encoding: 'utf8',
  }).trim().split('\n');
  if (parents !== `${base} ${head}`) {
    throw new Error('The checked-out merge parents do not match the live base and PR head. Revalidate the current candidate.');
  }
  console.log(`Candidate ${commit}\nBase ${base}\nHead ${head}\nTree ${tree}`);
  process.exit(0);
}

const [mode, product, ...extra] = process.argv.slice(2);
if (extra.length || !(mode === 'global' && !product || mode === 'product' && products.has(product))) {
  throw new Error('Use check:global or check:product -- <product>.');
}

const ignored = new Set(['.git', '.wrangler', 'coverage', 'dist', 'node_modules']);
const markdownLink = /\[[^\]\n]+\]\(\s*(?:<([^>\n]+)>|((?:[^\s()]|\([^\s()]*\))+))/g;
const testFile = /\.(?:test|spec)\.[cm]?[jt]s$/;

function entries(directory) {
  if (!existsSync(directory)) return [];
  return readdirSync(directory, { withFileTypes: true })
    .filter(entry => !ignored.has(entry.name))
    .sort((left, right) => left.name.localeCompare(right.name));
}

function directories(name) {
  const directory = join(root, name);
  return entries(directory)
    .filter(entry => entry.isDirectory())
    .map(entry => join(directory, entry.name));
}

function files(directory) {
  return entries(directory).flatMap(entry => {
    const path = join(directory, entry.name);
    return entry.isDirectory() ? files(path) : [path];
  });
}

function withinRepository(path) {
  const fromRoot = relative(root, path);
  return fromRoot !== '..' && !fromRoot.startsWith(`..${sep}`) && !isAbsolute(fromRoot);
}

function checkLinks(path) {
  const canRead = existsSync(path) && withinRepository(realpathSync(path));
  if (!canRead) return [`${relative(root, path)} escapes the repository or is missing`];
  const markdown = readFileSync(path, 'utf8')
    .replace(/^ {0,3}(`{3,}|~{3,})[^\n]*\n[\s\S]*?^ {0,3}\1[ \t]*$/gm, '');
  const failures = [];
  for (const [, bracketed, bare] of markdown.matchAll(markdownLink)) {
    const destination = bracketed ?? bare;
    if (/^(?:[a-z][a-z0-9+.-]*:|\/|#)/i.test(destination)) continue;
    const linkPath = decodeURI(destination.split(/[?#]/, 1)[0]);
    const target = resolve(dirname(path), linkPath);
    if (!withinRepository(target) || !existsSync(target) || !withinRepository(realpathSync(target))) {
      failures.push(`${relative(root, path)} points to an unavailable path ${destination}`);
    }
  }
  return failures;
}

function run(command, args) {
  console.log(`> ${command} ${args.join(' ')}`);
  const result = spawnSync(command, args, { cwd: root, stdio: 'inherit' });
  if (result.error) throw result.error;
  if (result.status !== 0) process.exit(result.status ?? 1);
}

const workers = directories('workers').filter(path => !product || relative(join(root, 'workers'), path).startsWith(`${product}--`));
const plans = directories('.agents/plans').filter(path => !product || [product, 'shared'].includes(relative(join(root, '.agents/plans'), path)));
const integration = directories('tests').filter(path => !product || [product, 'shared'].includes(relative(join(root, 'tests'), path)));
const workspacePaths = [...directories('packages'), ...workers, ...integration];

const layoutErrors = [];
for (const worker of workers) {
  const workerName = relative(join(root, 'workers'), worker);
  const [workerProduct, slug] = workerName.split('--');
  if (!products.has(workerProduct) || !slug || !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug) || workerName !== `${workerProduct}--${slug}`) {
    layoutErrors.push(`Unexpected Worker folder ${workerName}`);
  }
  if (!existsSync(join(worker, 'README.md'))) layoutErrors.push(`Missing README.md for ${workerName}`);
  for (const path of files(worker)) {
    if (path.endsWith('.wasm')) layoutErrors.push(`Unexpected Wasm file ${relative(root, path)}`);
  }
}

const markdownFiles = [
  join(root, 'README.md'),
  ...files(join(root, 'docs')),
  ...workers.flatMap(files),
  ...plans.flatMap(files),
].filter(path => path.endsWith('.md'));
const failures = [...layoutErrors, ...markdownFiles.flatMap(checkLinks)];
if (failures.length) {
  console.error(failures.join('\n'));
  process.exit(1);
}

const workspaceScripts = workspacePaths.flatMap(workspace => {
  const manifest = join(workspace, 'package.json');
  if (!existsSync(manifest)) return [];
  const scripts = JSON.parse(readFileSync(manifest, 'utf8')).scripts ?? {};
  return [{ workspace, scripts }];
});

for (const script of ['build', 'check', 'typecheck', 'test']) {
  for (const { workspace, scripts } of workspaceScripts) {
    if (!Object.hasOwn(scripts, script)) continue;
    run('npm', ['run', script, '--workspace', relative(root, workspace)]);
  }
}

const testsDirectory = join(root, 'tests');
const catalog = JSON.parse(readFileSync(join(root, 'ci/catalog.json'), 'utf8'));
const harnessSpecs = new Set(
  [...Object.values(catalog.integration), ...Object.values(catalog.e2e)]
    .map(suite => join(root, suite.spec)),
);
const rootTests = entries(testsDirectory)
  .filter(entry => entry.isFile() && testFile.test(entry.name))
  .map(entry => join(testsDirectory, entry.name));
const standaloneTests = integration
  .filter(path => !existsSync(join(path, 'package.json')))
  .flatMap(files)
  .filter(path => testFile.test(path));
// Worker CI runs cataloged specs with their built artifacts and runtime harnesses.
const tests = [...rootTests, ...standaloneTests]
  .filter(path => !harnessSpecs.has(path))
  .map(path => relative(root, path));
if (tests.length) run(process.execPath, ['--test', ...tests]);

console.log(`Validated ${mode}${product ? ` ${product}` : ''}: ${workers.length} Worker directories, ${markdownFiles.length} Markdown files.`);
