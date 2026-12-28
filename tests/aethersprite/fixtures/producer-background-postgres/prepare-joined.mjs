import { createHash } from 'node:crypto';
import {
  closeSync, constants, fstatSync, lstatSync, mkdirSync, mkdtempSync, openSync,
  readFileSync, realpathSync, rmSync, writeFileSync, writeSync,
} from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, isAbsolute, join, parse, relative, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

const donor = '3d203b4b9dc1435ff72830118588cab55b270a32';
const staging = '973cbab1cda307f16727a14ab67a4c7f82313717';
const hosted = 'experiments/outbound-hosted';
const local = 'experiments/outbound-local';
const shared = [
  'LICENSE', `${hosted}/database.mjs`, `${hosted}/mlflow-store.mjs`,
  `${hosted}/observability.mjs`, `${local}/origin.mjs`,
];
const projectFiles = new Map([
  ...[...shared, `${hosted}/body.mjs`, `${hosted}/producer.mjs`]
    .map(path => [`workers/aethersprite--producer/${path}`, path]),
  ...[...shared, `${hosted}/background.mjs`, `${hosted}/dispatch.mjs`,
    `${hosted}/mlflow-dispatch.mjs`, `${hosted}/mlflow-profile.mjs`,
    `${hosted}/mlflow-retry.mjs`, `${local}/signature.mjs`]
    .map(path => [`workers/aethersprite--background/${path}`, path]),
]);
const fixtureFiles = new Map([
  ...['LICENSE', `${local}/origin.sql`, ...[
    'build.mjs', 'check-readback.mjs', 'config.mjs', 'origin-grants.sql', 'receiver-grants.sql',
    'receiver.mjs', 'receiver.sql',
  ].map(name => `${hosted}/${name}`)].map(path => [`original/${path}`, path]),
  [`original/${hosted}/local-smoke.fixture.mjs`, `${hosted}/local-smoke.test.mjs`],
  [`original/${hosted}/package.fixture.json`, `${hosted}/package.json`],
  [`original/${hosted}/package-lock.fixture.json`, `${hosted}/package-lock.json`],
]);

function requireCondition(condition, message) {
  if (!condition) throw new Error(message);
}

function hasKeys(record, keys) {
  return record !== null && typeof record === 'object' && !Array.isArray(record) &&
    Object.keys(record).length === keys.length && keys.every(key => Object.hasOwn(record, key));
}

function canonicalPath(path, directory) {
  const { root } = parse(path);
  let current = root;
  const parts = path.slice(root.length).split(sep);
  for (const [index, part] of parts.entries()) {
    current = join(current, part);
    const entry = lstatSync(current);
    const expectDirectory = directory || index < parts.length - 1;
    requireCondition(expectDirectory ? entry.isDirectory() : entry.isFile(),
      'The fixture path must contain only ordinary directories and files.');
  }
  requireCondition(realpathSync.native(path) === path, 'A fixture path is not canonical.');
}

function sameFile(first, second) {
  return first.dev === second.dev && first.ino === second.ino;
}

function checkedRead(path) {
  canonicalPath(path, false);
  const descriptor = openSync(path, constants.O_RDONLY | constants.O_NOFOLLOW | constants.O_NONBLOCK);
  try {
    const before = fstatSync(descriptor, { bigint: true });
    requireCondition(before.isFile() && sameFile(before, lstatSync(path, { bigint: true })),
      'A fixture input changed before reading.');
    const content = readFileSync(descriptor);
    canonicalPath(path, false);
    const after = fstatSync(descriptor, { bigint: true });
    requireCondition(sameFile(after, lstatSync(path, { bigint: true })) &&
      before.size === after.size && after.size === BigInt(content.length) &&
      before.mtimeNs === after.mtimeNs && before.ctimeNs === after.ctimeNs,
    'A fixture input changed while reading.');
    return content;
  } finally {
    closeSync(descriptor);
  }
}

function collect(root, entries, expected, overlay) {
  requireCondition(Array.isArray(entries) && entries.length === expected.size,
    'The number of pinned fixture inputs differs.');
  const seen = new Set();
  for (const entry of entries) {
    requireCondition(hasKeys(entry, ['source', 'destination', 'sha256']) &&
      typeof entry.source === 'string' && typeof entry.destination === 'string' &&
      expected.get(entry.source) === entry.destination && !seen.has(entry.source) &&
      typeof entry.sha256 === 'string' && /^[a-f0-9]{64}$/.test(entry.sha256),
    'The fixture source, destination or digest declaration differs.');
    seen.add(entry.source);
    const content = checkedRead(join(root, entry.source));
    requireCondition(createHash('sha256').update(content).digest('hex') === entry.sha256,
      `Pinned fixture input changed: ${entry.source}`);
    const duplicate = overlay.get(entry.destination);
    requireCondition(duplicate === undefined || duplicate.equals(content),
      `Overlapping fixture inputs disagree: ${entry.destination}`);
    overlay.set(entry.destination, content);
  }
}

function materialize(overlay, projectRoot) {
  const temporaryRoot = realpathSync.native(tmpdir());
  const fromProject = relative(projectRoot, temporaryRoot);
  requireCondition(!/[\r\n]/.test(temporaryRoot) &&
    (fromProject === '..' || fromProject.startsWith(`..${sep}`) || isAbsolute(fromProject)),
  'The temporary directory must be outside the source checkout.');
  canonicalPath(temporaryRoot, true);
  const base = lstatSync(temporaryRoot);
  requireCondition((base.mode & 0o022) === 0 || (base.mode & 0o1000) !== 0,
    'The temporary directory permits unsafe replacement.');

  const output = mkdtempSync(join(temporaryRoot, 'aethersprite-joined-'));
  const created = lstatSync(output);
  try {
    requireCondition(created.isDirectory() && created.uid === process.getuid() &&
      (created.mode & 0o777) === 0o700, 'The temporary fixture directory is not private.');
    for (const [destination, content] of overlay) {
      const file = join(output, destination);
      mkdirSync(dirname(file), { mode: 0o700, recursive: true });
      writeFileSync(file, content, { flag: 'wx', mode: 0o600 });
    }
    writeSync(1, `${output}\n`);
  } catch (error) {
    const current = lstatSync(output, { throwIfNoEntry: false });
    requireCondition(current?.isDirectory() && current.uid === process.getuid() &&
      sameFile(created, current), 'The temporary fixture identity changed; cleanup stopped.');
    rmSync(output, { recursive: true });
    throw error;
  }
}

function main() {
  const script = fileURLToPath(import.meta.url);
  requireCondition(process.argv.length === 2 && resolve(process.argv[1]) === script,
    'Run the exact fixture preparer without additional arguments.');
  canonicalPath(script, false);
  const fixtureRoot = dirname(script);
  const projectRoot = resolve(fixtureRoot, '../../../..');
  requireCondition(fixtureRoot === join(projectRoot, 'tests/aethersprite/fixtures/producer-background-postgres'),
    'The fixture preparer must run from its expected checkout location.');
  const pins = JSON.parse(checkedRead(join(fixtureRoot, 'input-pins.json')));
  requireCondition(hasKeys(pins, ['donor', 'staging', 'projectFiles', 'fixtureFiles']) &&
    pins.donor === donor && pins.staging === staging, 'The fixture donor or staging revision differs.');

  const overlay = new Map();
  collect(projectRoot, pins.projectFiles, projectFiles, overlay);
  collect(fixtureRoot, pins.fixtureFiles, fixtureFiles, overlay);
  process.umask(0o077);
  materialize(overlay, projectRoot);
}

try {
  main();
} catch (error) {
  process.stderr.write(`Could not prepare joined fixture: ${error.message}\n`);
  process.exitCode = 1;
}
