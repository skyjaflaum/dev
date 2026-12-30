import { execFileSync, spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { cpSync, copyFileSync, lstatSync, mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';

const json = file => JSON.parse(readFileSync(file, 'utf8'));
const workerId = /^[a-z0-9][a-z0-9-]*$/;
const entry = /^dist\/(?:[a-z0-9_-]+\/)*[a-z0-9_.-]+\.(?:js|mjs)$/i;
const digest = file => `sha512-${createHash('sha512').update(readFileSync(file)).digest('base64')}`;
const npm = (args, options) => execFileSync('npm', args, { stdio: 'inherit', ...options });

function files(directory, root = directory) {
  return readdirSync(directory, { withFileTypes: true }).flatMap(item => {
    const path = join(directory, item.name);
    if (item.isDirectory()) return files(path, root);
    if (item.isFile()) return [path.slice(root.length + 1)];
    throw new Error('Worker artifact contains a link or unsupported file.');
  }).sort();
}

function snapshot(directory) {
  return Object.fromEntries(files(directory).map(file => [file, digest(join(directory, file))]));
}

function checkIdentity(worker, commit) {
  if (!workerId.test(worker) || !/^[0-9a-f]{40}$/.test(commit)) throw new Error('Invalid artifact identity.');
}

function checkCandidate(row, worker) {
  if (row?.worker !== worker || !/^@skyjaflaum\/[a-z0-9][a-z0-9-]*$/.test(row.name) ||
      !/^\d+\.\d+\.\d+$/.test(row.version) ||
      row.tarball !== `skyjaflaum-${row.name.split('/')[1]}-${row.version}.tgz`) {
    throw new Error('Invalid release candidate.');
  }
}

function pack(bundle, output, workspace, manifest, release, entrypoint) {
  const notices = readdirSync(workspace, { withFileTypes: true })
    .filter(item => item.isFile() && /^(?:LICENSE|LICENCE|COPYING|NOTICE|THIRD_PARTY_LICENSE)(?:[._-][a-z0-9_.-]+)?$/i.test(item.name))
    .map(item => item.name);
  if (!manifest.license || !notices.length) throw new Error('A release requires license metadata and notices.');
  for (const name of notices) copyFileSync(join(workspace, name), join(bundle, name));
  writeFileSync(join(bundle, 'package.json'), JSON.stringify({
    name: release.name, version: release.version, type: 'module', main: entrypoint,
    files: ['dist/', ...notices], license: manifest.license,
    repository: { type: 'git', url: 'git+https://github.com/skyjaflaum/dev.git', directory: workspace },
    publishConfig: { access: 'public' },
  }, null, 2) + '\n');
  const [packed] = JSON.parse(npm(['pack', '--json', '--ignore-scripts', '--pack-destination', resolve(output)],
    { cwd: bundle, stdio: ['ignore', 'pipe', 'inherit'], encoding: 'utf8' }));
  const integrity = digest(join(output, release.tarball));
  const contents = files(bundle);
  if (packed.name !== release.name || packed.version !== release.version ||
      packed.filename !== release.tarball || packed.integrity !== integrity ||
      JSON.stringify(packed.files.map(file => file.path).sort()) !== JSON.stringify(contents)) {
    throw new Error('The tarball differs from the approved file list or package identity.');
  }
  rmSync(bundle, { recursive: true });
  return { ...release, integrity, files: contents };
}

export function build(worker, output, release, commit) {
  checkIdentity(worker, commit);
  const workspace = join('workers', worker);
  const manifest = json(join(workspace, 'package.json'));
  const entrypoint = manifest.skyjaflaum?.entrypoint ?? 'dist/worker.mjs';
  if (!entry.test(entrypoint)) throw new Error('The deployable entrypoint must be inside dist/.');
  const packForTests = manifest.skyjaflaum?.packForTests;
  const qualification = packForTests === undefined ? undefined : {
    worker, name: packForTests?.name, version: packForTests?.version,
    tarball: `${String(packForTests?.name).slice(1).replace('/', '-')}-${packForTests?.version}.tgz`,
  };
  if (qualification) checkCandidate(qualification, worker);
  if (release && qualification && (release.name !== qualification.name || release.version !== qualification.version)) {
    throw new Error('Release package differs from the qualification package.');
  }
  const candidate = release ?? qualification;
  if (candidate) {
    checkCandidate(candidate, worker);
    if (release && release.version !== manifest.version) throw new Error('Release version differs from the workspace.');
  }
  npm(['run', 'build', '--workspace', `./${workspace}`]);
  const dist = join(workspace, 'dist');
  if (!lstatSync(dist).isDirectory()) throw new Error('Build output must be a real directory.');
  const outputs = files(dist).map(file => `dist/${file}`);
  if (!outputs.includes(entrypoint)) throw new Error('Build did not produce the declared entrypoint.');
  if (candidate) {
    const allowed = manifest.skyjaflaum?.files;
    if (!Array.isArray(allowed) || JSON.stringify([...allowed].sort()) !== JSON.stringify(outputs)) {
      throw new Error('Publishable build output differs from the explicit workspace package file list.');
    }
  }
  mkdirSync(output);
  const bundle = join(output, 'bundle');
  mkdirSync(bundle);
  cpSync(dist, join(bundle, 'dist'), { recursive: true });
  const result = candidate
    ? { [release ? 'release' : 'qualification']: pack(bundle, output, workspace, manifest, candidate, entrypoint) }
    : { files: snapshot(bundle) };
  writeFileSync(join(output, 'receipt.json'), JSON.stringify({ worker, entrypoint, commit, ...result }, null, 2));
}

export function verify(directory, worker, commit) {
  checkIdentity(worker, commit);
  const receipt = json(join(directory, 'receipt.json'));
  if (receipt.commit !== commit || receipt.worker !== worker || !entry.test(receipt.entrypoint)) {
    throw new Error('Artifact receipt does not match CI.');
  }
  if (receipt.release && receipt.qualification) throw new Error('Ambiguous artifact receipt.');
  const candidate = receipt.release ?? receipt.qualification;
  if (candidate) {
    checkCandidate(candidate, worker);
    if (digest(join(directory, candidate.tarball)) !== candidate.integrity) {
      throw new Error('Tarball integrity check failed.');
    }
  } else if (JSON.stringify(snapshot(join(directory, 'bundle'))) !== JSON.stringify(receipt.files)) {
    throw new Error('Build integrity check failed.');
  }
  return receipt;
}

export function unpack(directory, worker, commit, temp) {
  const receipt = verify(directory, worker, commit);
  const candidate = receipt.release ?? receipt.qualification;
  if (!candidate) return resolve(directory, 'bundle', receipt.entrypoint);
  mkdirSync(temp);
  execFileSync('tar', ['-xzf', join(directory, candidate.tarball), '--strip-components=1', '-C', temp]);
  const contents = files(temp);
  if (!contents.includes(receipt.entrypoint)) throw new Error('The tested tarball is missing its entrypoint.');
  if (candidate.files && JSON.stringify(contents) !== JSON.stringify(candidate.files)) {
    throw new Error('The unpacked files differ from the artifact receipt.');
  }
  const manifest = json(join(temp, 'package.json'));
  if (manifest.name !== candidate.name || manifest.version !== candidate.version || manifest.main !== receipt.entrypoint) {
    throw new Error('The unpacked package identity differs from the artifact receipt.');
  }
  return resolve(temp, receipt.entrypoint);
}

function readRegistry(release) {
  const result = spawnSync('npm', ['view', `${release.name}@${release.version}`, 'dist.integrity', '--json',
    '--registry', 'https://registry.npmjs.org'], { encoding: 'utf8' });
  let value;
  try {
    value = JSON.parse(result.stdout);
  } catch {
    throw new Error('The npm registry did not return a verifiable result.');
  }
  if (result.status === 0 && typeof value === 'string' && /^sha512-/.test(value)) return value;
  if (result.status !== 0 && value?.error?.code === 'E404') return null;
  throw new Error('The npm registry did not return a verifiable result.');
}

export function publish(directory, candidate, commit) {
  const { release } = verify(directory, candidate.worker, commit);
  if (!release || ['name', 'version', 'tarball'].some(key => candidate[key] !== release[key])) {
    throw new Error('The tested artifact does not match the publish matrix.');
  }
  const existing = readRegistry(release);
  if (existing === release.integrity) return console.log('This exact tested tarball is already published.');
  if (existing !== null) throw new Error('The registry has different bytes for this version.');
  let failure;
  try {
    npm(['publish', join(directory, release.tarball), '--access', 'public', '--ignore-scripts',
      '--registry', 'https://registry.npmjs.org']);
  } catch (error) {
    failure = error;
  }
  if (readRegistry(release) !== release.integrity) throw failure ?? new Error('Registry integrity is unconfirmed.');
  console.log(`Published ${release.name}@${release.version} with verified integrity.`);
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const [mode, worker, directory] = process.argv.slice(2);
  if (mode === 'build') {
    const candidates = JSON.parse(process.env.CI_PUBLISH ?? '[]').filter(row => row.worker === worker);
    if (candidates.length > 1) throw new Error('Duplicate publish rows.');
    build(worker, directory, candidates[0], process.env.GITHUB_SHA);
  } else if (mode === 'verify-pack') {
    const { commit, release, qualification } = verify(directory, worker, process.env.GITHUB_SHA);
    const pack = release ?? qualification;
    if (!pack) throw new Error('Expected a verified packed Worker archive.');
    const { name, version, tarball, integrity } = pack;
    console.log(JSON.stringify({ verifiedPack: { worker, commit, name, version, tarball, integrity } }));
  } else if (mode === 'publish') {
    publish(directory, JSON.parse(process.env.CI_CANDIDATE), process.env.GITHUB_SHA);
  } else {
    throw new Error('Expected build, verify-pack, or publish mode.');
  }
}
