// Verify and materialize the pinned source closure only. This does not install
// packages, start PostgreSQL, or execute the fixture or its checkers.
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import {
  closeSync, constants, fstatSync, lstatSync, mkdirSync, mkdtempSync, openSync,
  readFileSync, realpathSync, rmSync, writeFileSync,
} from 'node:fs';
import { dirname, isAbsolute, join, relative, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

const aetCommit = '0ec054d6c192f933a63f0e8e7718d7a6371bcc93';
const tenjinCommit = 'de7e56ec3f70a859a1a5a620fa986317d0c319df';

function requireCondition(value, message) {
  if (!value) throw Error(message);
}

function safePath(path) {
  return typeof path === 'string' && /^[A-Za-z0-9_.-]+(?:\/[A-Za-z0-9_.-]+)*$/u.test(path)
    && !path.split('/').some(part => part === '.' || part === '..');
}

function canonicalDirectory(path) {
  requireCondition(isAbsolute(path) && resolve(path) === path, 'Use absolute canonical checkout and scratch paths.');
  requireCondition(realpathSync.native(path) === path && lstatSync(path).isDirectory(),
    'A checkout or scratch parent must be a real directory, not a symbolic link.');
  return path;
}

function within(parent, path) {
  const rel = relative(parent, path);
  return rel === '' || (!rel.startsWith('..' + sep) && rel !== '..' && !isAbsolute(rel));
}

function git(checkout, args) {
  return execFileSync('/usr/bin/git', ['--no-replace-objects', '-C', checkout, ...args], {
    env: { PATH: '/usr/bin:/bin', GIT_CONFIG_NOSYSTEM: '1', GIT_CONFIG_SYSTEM: '/dev/null',
      GIT_CONFIG_GLOBAL: '/dev/null', GIT_ALLOW_PROTOCOL: '', GIT_NO_LAZY_FETCH: '1',
      GIT_OPTIONAL_LOCKS: '0', GIT_TERMINAL_PROMPT: '0', LC_ALL: 'C' },
    maxBuffer: 2 * 1024 * 1024, timeout: 5000, stdio: ['ignore', 'pipe', 'pipe'],
  }).toString().trim();
}

function checkCheckout(checkout, expected) {
  requireCondition(git(checkout, ['rev-parse', '--show-toplevel']) === checkout,
    'Each input must be a genuine checkout root.');
  requireCondition(git(checkout, ['rev-parse', '--verify', 'HEAD']) === expected,
    'A checkout HEAD differs from its exact source pin.');
  requireCondition(git(checkout, ['status', '--porcelain', '--untracked-files=normal']) === '',
    'Both source checkouts must be clean.');
}

function snapshot(root, path, pin) {
  requireCondition(safePath(path), 'Non-canonical input path refused.');
  const absolute = join(root, path);
  requireCondition(realpathSync.native(absolute) === absolute, `Linked input refused: ${path}`);
  const fd = openSync(absolute, constants.O_RDONLY | constants.O_NOFOLLOW | constants.O_NONBLOCK);
  try {
    const before = fstatSync(fd, { bigint: true });
    const initial = lstatSync(absolute, { bigint: true });
    requireCondition(before.isFile() && initial.isFile() && before.dev === initial.dev && before.ino === initial.ino,
      `Sole regular input required: ${path}`);
    const data = readFileSync(fd);
    const after = fstatSync(fd, { bigint: true });
    const final = lstatSync(absolute, { bigint: true });
    const stable = (a, b) => ['dev', 'ino', 'size', 'mode', 'mtimeNs', 'ctimeNs'].every(k => a[k] === b[k]);
    requireCondition(stable(before, after) && stable(initial, final) && stable(after, final)
      && realpathSync.native(absolute) === absolute && BigInt(data.length) === after.size,
    `Input changed while reading: ${path}`);
    const sha = createHash('sha256').update(data).digest('hex');
    const oid = createHash('sha1').update(`blob ${data.length}\0`).update(data).digest('hex');
    const mode = (before.mode & 0o111n) === 0n ? '100644' : '100755';
    requireCondition(mode === pin.mode && sha === pin.sha256 && oid === pin.blob,
      `Pinned input differs: ${path}`);
    const [treeMode, kind, treeOid] = git(root, ['ls-tree', pin.commit, '--', path]).split(/\s+/u);
    requireCondition(treeMode === mode && kind === 'blob' && treeOid === oid,
      `Pinned Git tree entry differs: ${path}`);
    return data;
  } finally {
    closeSync(fd);
  }
}

const [aetFlag, aetArg, tenjinFlag, tenjinArg, scratchFlag, scratchArg, ...extra] = process.argv.slice(2);
requireCondition(aetFlag === '--aethersprite-checkout' && tenjinFlag === '--tenjin-checkout'
  && scratchFlag === '--scratch-parent' && aetArg && tenjinArg && scratchArg && extra.length === 0,
'Use --aethersprite-checkout ABS --tenjin-checkout ABS --scratch-parent ABS.');
const aet = canonicalDirectory(aetArg);
const tenjin = canonicalDirectory(tenjinArg);
const scratchParent = canonicalDirectory(scratchArg);
const fixtureRoot = dirname(fileURLToPath(import.meta.url));
const projectRoot = resolve(fixtureRoot, '../../../..');
requireCondition(fixtureRoot === join(projectRoot, 'tests/aethersprite/fixtures/woven-queue-inventory-183'),
  'Run from the opt-in source fixture directory.');
requireCondition(!within(projectRoot, scratchParent) && !within(aet, scratchParent) && !within(tenjin, scratchParent),
  'The private scratch parent must be outside both checkouts and the source tree.');
const scratchStat = lstatSync(scratchParent);
requireCondition(scratchStat.uid === process.getuid() && (scratchStat.mode & 0o077) === 0,
  'Scratch parent must be owner-only and owned by the current user.');
checkCheckout(aet, aetCommit);
checkCheckout(tenjin, tenjinCommit);

const pins = JSON.parse(readFileSync(join(fixtureRoot, 'input-pins.json')));
requireCondition(pins.aethersprite === aetCommit && pins.tenjin === tenjinCommit,
  'The source input manifest identity differs.');
const rows = [...pins.aethersprite_files, ...pins.tenjin_files];
requireCondition(rows.length === 48 && new Set(rows.map(x => x.destination)).size === rows.length,
  'The exact source closure shape differs.');
const fixturePrefix = 'tests/aethersprite/fixtures/woven-queue-inventory-183/';
const contents = rows.map(row => {
  const checkout = row.destination.includes('/queue/aethersprite/') ? aet : tenjin;
  const prefix = row.destination.includes('/queue/aethersprite/') ? 'queue/aethersprite/' : 'queue/tenjin/';
  requireCondition(row.destination.startsWith(fixturePrefix + prefix),
    'A destination escaped its opt-in companion subtree.');
  return [row.destination.slice(fixturePrefix.length),
    snapshot(checkout, row.source, {...row, commit: checkout === aet ? aetCommit : tenjinCommit}), row.mode];
});
requireCondition(contents.length === new Set(contents.map(([path]) => path)).size,
  'Two source inputs map to the same output path.');

const destination = mkdtempSync(join(scratchParent, 'aet-woven-queue-inventory-'));
const made = lstatSync(destination, { bigint: true });
try {
  requireCondition((made.mode & 0o777n) === 0o700n, 'Materialized source directory must be owner-only.');
  for (const [path, data, mode] of contents) {
    const target = join(destination, path);
    mkdirSync(dirname(target), { recursive: true, mode: 0o700 });
    writeFileSync(target, data, { flag: 'wx', mode: mode === '100755' ? 0o755 : 0o644 });
  }
  process.stdout.write(destination + '\n');
} catch (error) {
  const current = lstatSync(destination, { bigint: true });
  requireCondition(current.isDirectory() && current.dev === made.dev && current.ino === made.ino
    && realpathSync.native(destination) === destination,
  'Temporary directory identity is ambiguous; verify ownership before cleanup.');
  rmSync(destination, { recursive: true });
  throw error;
}
