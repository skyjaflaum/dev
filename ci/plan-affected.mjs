import { isDeepStrictEqual } from 'node:util';
import { execFileSync } from 'node:child_process';
import { appendFileSync, existsSync, readdirSync, readFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const repository = fileURLToPath(new URL('../', import.meta.url));
const idPattern = /^[a-z0-9]+(?:[-_][a-z0-9]+)*$/;
const workerPattern = /^[a-z0-9]+(?:-[a-z0-9]+)*--[a-z0-9]+(?:-[a-z0-9]+)*$/;
const publishName = /^@skyjaflaum\/[a-z0-9]+(?:-[a-z0-9]+)*$/;
const stableVersion = /^(0|[1-9]\d*)\.(0|[1-9]\d*)\.(0|[1-9]\d*)$/;
const suitePatterns = {
  integration: /\.integration\.test\.[cm]?[jt]sx?$/,
  e2e: /\.spec\.[cm]?[jt]sx?$/,
};
const ignoredDirectories = new Set(['node_modules', '.git', '.wrangler', 'dist', 'target', 'coverage']);

function jsonFile(path) {
  return JSON.parse(readFileSync(path, 'utf8'));
}

function entries(root, path) {
  const directory = join(root, path);
  return existsSync(directory)
    ? readdirSync(directory, { withFileTypes: true }).filter(entry => !ignoredDirectories.has(entry.name))
    : [];
}

function filesUnder(root, path) {
  return entries(root, path).flatMap(entry => {
    const child = path + '/' + entry.name;
    if (entry.isDirectory()) return filesUnder(root, child);
    return entry.isFile() ? [child] : [];
  });
}

function isPath(path) {
  return typeof path === 'string'
    && !/[\\\u0000-\u001f\u007f]/u.test(path)
    && path.split('/').every(part => part && part !== '.' && part !== '..' && part !== '.git');
}

function within(path, prefix) {
  return path === prefix || path.startsWith(prefix + '/');
}

function inputMatches(path, pattern) {
  return pattern.endsWith('/**') ? within(path, pattern.slice(0, -3)) : path === pattern;
}

function table(value, label) {
  if (!value || typeof value !== 'object' || Array.isArray(value)) {
    throw new Error('Expected an object in catalog.' + label);
  }
  return Object.entries(value);
}

function npmWorkspaces(root) {
  const workspaces = new Map();
  for (const group of ['crates', 'packages', 'workers']) {
    for (const entry of entries(root, group).filter(entry => entry.isDirectory())) {
      const path = group + '/' + entry.name;
      const manifestPath = join(root, path, 'package.json');
      const packageManifest = existsSync(manifestPath) ? jsonFile(manifestPath) : null;
      const cargo = existsSync(join(root, path, 'Cargo.toml'))
        || existsSync(join(root, path, 'crates', 'Cargo.toml'))
        || entries(root, path + '/crates').some(crate => crate.isDirectory()
          && existsSync(join(root, path, 'crates', crate.name, 'Cargo.toml')));
      if (group === 'workers' && !workerPattern.test(entry.name)) {
        throw new Error('Invalid Worker directory ' + path);
      }
      if (!packageManifest && !cargo && group !== 'workers') continue;
      const scripts = packageManifest?.scripts ?? {};
      workspaces.set(path, {
        id: entry.name,
        packageManifest,
        unit: group === 'workers' && (Boolean(scripts['test:unit'] || scripts.test) || cargo),
        build: group === 'workers' && Boolean(scripts.build),
      });
    }
  }
  return workspaces;
}

function reverseDependencies(workspaces) {
  const names = new Map();
  for (const [path, { packageManifest }] of workspaces) {
    if (!packageManifest?.name) continue;
    if (names.has(packageManifest.name)) throw new Error('Duplicate workspace name ' + packageManifest.name);
    names.set(packageManifest.name, path);
  }

  const reverse = new Map(Array.from(workspaces.keys(), path => [path, new Set()]));
  for (const [path, { packageManifest }] of workspaces) {
    for (const key of ['dependencies', 'devDependencies', 'optionalDependencies', 'peerDependencies']) {
      for (const name of Object.keys(packageManifest?.[key] ?? {})) {
        if (names.has(name)) reverse.get(names.get(name)).add(path);
      }
    }
  }
  return reverse;
}

function validateCatalog(root, catalog, workspaces, trackedSpecs) {
  const dependencies = table(catalog.dependencies, 'dependencies');
  for (const [prefix, consumers] of dependencies) {
    if (!isPath(prefix) || /[*?\[\]]/.test(prefix) || !Array.isArray(consumers) || !consumers.length
      || consumers.some(consumer => !workspaces.has(consumer))) {
      throw new Error('Invalid dependency mapping for ' + prefix);
    }
  }

  const suites = {};
  for (const [kind, pattern] of Object.entries(suitePatterns)) {
    const registered = new Set();
    const discovered = new Set(trackedSpecs.filter(spec => pattern.test(spec)));
    suites[kind] = table(catalog[kind], kind);
    for (const [id, suite] of suites[kind]) {
      if (!idPattern.test(id) || !suite || !discovered.has(suite.spec) || registered.has(suite.spec)
        || !Array.isArray(suite.workers) || !suite.workers.length
        || new Set(suite.workers).size !== suite.workers.length
        || suite.workers.some(worker => !workspaces.get('workers/' + worker)?.build)
        || !isPath(suite.harness) || !existsSync(join(root, suite.harness))
        || (suite.frontend !== undefined && (!isPath(suite.frontend) || !existsSync(join(root, suite.frontend))))
        || (suite.runner !== undefined && (kind !== 'e2e' || suite.runner !== 'node'))
        || !Array.isArray(suite.inputs)
        || suite.inputs.some(input => typeof input !== 'string'
          || !isPath(input.replace(/\/\*\*$/, '')) || /[*?\[\]]/.test(input.replace(/\/\*\*$/, '')))) {
        throw new Error('Invalid ' + kind + ' suite ' + id + '. Register each spec once with buildable Workers and valid inputs.');
      }
      registered.add(suite.spec);
    }
    const missing = [...discovered].filter(spec => !registered.has(spec));
    if (missing.length) throw new Error('Uncataloged ' + kind + ' specs: ' + missing.sort().join(', '));
  }

  const releases = new Map(table(catalog.release, 'release'));
  const names = new Set();
  const slugs = new Set();
  for (const [id, release] of releases) {
    const name = typeof release === 'string' ? release : release?.name;
    const slug = typeof release === 'string' ? release.split('/')[1] : release?.slug;
    const worker = workspaces.get('workers/' + id);
    if (!worker?.build || !worker.unit || typeof name !== 'string' || !publishName.test(name) || names.has(name)
      || !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug ?? '') || slugs.has(slug)
      || Object.values(suites).some(group => !group.some(([, suite]) => suite.workers.includes(id)))) {
      throw new Error('Invalid release enrollment for ' + id + '. Require a unique @skyjaflaum name, build, unit, integration, and E2E.');
    }
    names.add(name);
    slugs.add(slug);
    releases.set(id, { name, slug });
  }
  return { dependencies, suites, releases };
}

function versionIncreases(previous, current) {
  if (typeof previous !== 'string' || !stableVersion.test(previous)
    || typeof current !== 'string' || !stableVersion.test(current)) return false;
  const before = previous.split('.').map(BigInt);
  const after = current.split('.').map(BigInt);
  const firstChange = after.findIndex((part, index) => part !== before[index]);
  return firstChange >= 0 && after[firstChange] > before[firstChange];
}

function previousVersion(root, sha, manifest) {
  if (!/^[a-f0-9]{40}$/.test(sha ?? '')) return undefined;
  try {
    const old = execFileSync('git', ['show', sha + ':' + manifest], {
      cwd: root, encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'],
    });
    return JSON.parse(old).version;
  } catch {
    return undefined;
  }
}

function rcOnlyLockChange(root, baseSha, releaseBranch, releases, changes) {
  if (!releaseBranch || !changes?.includes('package-lock.json') || !/^[a-f0-9]{40}$/.test(baseSha ?? '')) return false;
  const entry = [...releases].find(([, release]) => releaseBranch.startsWith('rc/' + release.slug + '/v'));
  if (!entry) return false;
  const [worker, { slug }] = entry;
  const workspace = 'workers/' + worker;
  if (!changes.includes(workspace + '/package.json')) return false;
  try {
    const before = JSON.parse(execFileSync('git', ['show', baseSha + ':package-lock.json'],
      { cwd: root, encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] }));
    const lock = jsonFile(join(root, 'package-lock.json'));
    const version = lock.packages[workspace].version;
    if (releaseBranch !== 'rc/' + slug + '/v' + version
      || !versionIncreases(before.packages[workspace].version, version)) return false;
    before.packages[workspace].version = version;
    return isDeepStrictEqual(before, lock);
  } catch {
    return false;
  }
}

function docsOnly(path) {
  return /\.md$/i.test(path) || within(path, 'docs') || within(path, '.agents/plans');
}

function changedPaths(input) {
  try {
    const paths = JSON.parse(input);
    return Array.isArray(paths) && paths.every(isPath) ? [...new Set(paths)].sort() : null;
  } catch {
    return null;
  }
}

export function planAffected(root, { paths, baseSha, releaseEligible, releaseBranch, releaseLabels, diffBranch } = {}) {
  const workspaces = npmWorkspaces(root);
  const reverse = reverseDependencies(workspaces);
  const { dependencies, suites, releases } = validateCatalog(
    root, jsonFile(join(root, 'ci', 'catalog.json')), workspaces, filesUnder(root, 'tests'),
  );
  for (const [prefix, consumers] of dependencies) {
    if (!reverse.has(prefix)) continue;
    for (const consumer of consumers) reverse.get(prefix).add(consumer);
  }
  const changes = changedPaths(paths);
  const selected = { unit: [], build: [], integration: [], e2e: [], publish: [] };
  const reasons = { unit: new Map(), build: new Map(), integration: new Map(), e2e: new Map(), publish: new Map() };
  const affected = new Map();
  let fallback;

  function markAffected(path, reason) {
    if (affected.has(path)) return;
    affected.set(path, reason);
    for (const consumer of reverse.get(path)) markAffected(consumer, 'build dependency ' + path);
  }

  const versionOnlyLock = rcOnlyLockChange(root, baseSha, releaseBranch || diffBranch, releases, changes);
  for (const path of changes ?? []) {
    if (versionOnlyLock && path === 'package-lock.json') continue;
    const mappings = dependencies.filter(([prefix]) => within(path, prefix));
    for (const [prefix, consumers] of mappings) {
      for (const consumer of consumers) markAffected(consumer, 'catalog dependency ' + prefix);
    }
    if (docsOnly(path)) continue;
    const owner = [...workspaces.keys()].find(workspace => within(path, workspace));
    if (owner) {
      markAffected(owner, 'changed ' + owner);
      if (!owner.startsWith('workers/') && !reverse.get(owner).size && !mappings.length) {
        fallback ??= 'a shared package or crate has no registered consumers';
      }
      continue;
    }
    const knownSuiteInput = Object.values(suites).some(group => group.some(([, suite]) =>
      suite.spec === path || suite.inputs.some(input => inputMatches(path, input))));
    if (!knownSuiteInput && !mappings.length) fallback ??= 'a non-documentation path has no registered owner';
  }

  if (!changes) fallback = 'change detection was unavailable or invalid';
  if (fallback) for (const path of workspaces.keys()) markAffected(path, fallback);

  for (const [path, reason] of affected) {
    const worker = workspaces.get(path);
    if (worker.unit) reasons.unit.set(worker.id, reason);
    if (worker.build) reasons.build.set(worker.id, reason);
  }
  for (const [kind, group] of Object.entries(suites)) {
    for (const [id, suite] of group) {
      const worker = suite.workers.find(member => affected.has('workers/' + member));
      const input = changes?.some(path => suite.spec === path
        || suite.inputs.some(pattern => inputMatches(path, pattern)));
      if (!fallback && !worker && !input) continue;
      reasons[kind].set(id, fallback ?? (worker ? 'affected Worker ' + worker : 'suite spec or declared input changed'));
      for (const member of suite.workers) {
        if (!reasons.build.has(member)) reasons.build.set(member, 'required by ' + kind + ' suite ' + id);
      }
    }
  }

  if (releaseEligible === 'true' && changes) {
    for (const [worker, { name, slug }] of releases) {
      const manifest = 'workers/' + worker + '/package.json';
      const version = workspaces.get('workers/' + worker).packageManifest?.version;
      if (!changes.includes(manifest) || !versionIncreases(previousVersion(root, baseSha, manifest), version)) continue;
      if (releaseBranch && releaseBranch !== 'rc/' + slug + '/v' + version) continue;
      if (releaseBranch) {
        for (const [kind, group] of Object.entries(suites)) {
          for (const [id, suite] of group) {
            if (!suite.workers.includes(worker)) continue;
            reasons[kind].set(id, 'required for RC ' + releaseBranch);
            for (const member of suite.workers) {
              reasons.build.set(member, 'required by ' + kind + ' suite ' + id);
            }
          }
        }
        reasons.unit.set(worker, 'required for RC ' + releaseBranch);
      }
      const tarball = name.slice(1).replace('/', '-') + '-' + version + '.tgz';
      selected.publish.push({ worker, name, version, tarball });
      reasons.publish.set(worker, 'attested merge and explicit version bump to ' + version);
    }
  }
  if (releaseBranch && selected.publish.length !== 1) {
    throw new Error('Merged RC must resolve to exactly one cataloged Worker and increasing version.');
  }
  const rc = [];
  if (!fallback && Array.isArray(releaseLabels)) {
    for (const [worker, { slug }] of releases) {
      if (releaseLabels.includes('release:' + slug) && affected.has('workers/' + worker)) rc.push(worker);
    }
  }
  selected.publish.sort((left, right) => left.worker.localeCompare(right.worker));
  for (const job of ['unit', 'build', 'integration', 'e2e']) selected[job] = [...reasons[job].keys()].sort();
  for (const [job, rows] of Object.entries(selected)) {
    if (rows.length > 256) throw new Error(job + ' exceeds the GitHub Actions matrix limit of 256 jobs.');
  }
  return { selected, reasons, fallback, rc };
}

function summary({ selected, reasons, fallback }) {
  const lines = ['## Affected Worker CI', ''];
  if (fallback) lines.push('Full relevant test selection because ' + fallback + '.', '');
  for (const [job, rows] of Object.entries(selected)) {
    const names = job === 'publish' ? rows.map(row => row.worker) : rows;
    lines.push('### ' + job + ' (' + names.length + ')', '');
    for (const name of names) lines.push('- ' + name + ' — ' + reasons[job].get(name));
    if (names.length === 0) lines.push('- No targets selected.');
    lines.push('');
  }
  return lines.join('\n');
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const result = planAffected(repository, {
    paths: process.env.CI_CHANGED_FILES,
    baseSha: process.env.CI_BASE_SHA,
    releaseEligible: process.env.CI_RELEASE_ELIGIBLE,
    releaseBranch: process.env.CI_RELEASE_BRANCH,
    releaseLabels: JSON.parse(process.env.CI_RELEASE_LABELS || '[]'),
    diffBranch: process.env.CI_DIFF_BRANCH,
  });
  const outputs = Object.entries({ ...result.selected, rc: result.rc }).map(([key, value]) => key + '=' + JSON.stringify(value) + '\n').join('');
  if (process.env.GITHUB_OUTPUT) appendFileSync(process.env.GITHUB_OUTPUT, outputs);
  else process.stdout.write(outputs);
  if (process.env.GITHUB_STEP_SUMMARY) appendFileSync(process.env.GITHUB_STEP_SUMMARY, summary(result));
}
