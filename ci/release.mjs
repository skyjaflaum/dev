import { createHash } from 'node:crypto';
import { execFileSync } from 'node:child_process';
import { cpSync, existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { basename, join } from 'node:path';
import { publish, verify } from './worker-artifact.mjs';

const repo = 'skyjaflaum/dev';
const stable = /^(0|[1-9]\d*)\.(0|[1-9]\d*)\.(0|[1-9]\d*)$/;
const sha = /^[a-f0-9]{40}$/;
const number = /^[1-9]\d*$/;
const slugPattern = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const tagPattern = /^([a-z0-9]+(?:-[a-z0-9]+)*)\/v(\d+\.\d+\.\d+)$/;
const env = process.env;
const json = path => JSON.parse(readFileSync(path, 'utf8'));
const write = (path, value) => writeFileSync(path, JSON.stringify(value, null, 2) + '\n');
const run = (tool, ...args) => execFileSync(tool, args, { encoding: 'utf8', maxBuffer: 32 * 1024 * 1024 }).trim();
const git = (...args) => run('git', ...args);
const gh = (...args) => run('gh', ...args);
const api = endpoint => JSON.parse(gh('api', 'repos/' + repo + '/' + endpoint));
const digest = path => createHash('sha256').update(readFileSync(path)).digest('hex');
const catalog = () => json('ci/catalog.json');

function requireCondition(condition, message) {
  if (!condition) throw new Error(message);
}

function identity(worker, version) {
  const entry = catalog().release[worker];
  requireCondition(entry && typeof entry === 'object' && slugPattern.test(entry.slug)
    && /^@skyjaflaum\/[a-z0-9]+(?:-[a-z0-9]+)*$/.test(entry.name)
    && /^\w+(?:-\w+)*--\w+(?:-\w+)*$/.test(worker) && stable.test(version),
  'Expected a cataloged Worker and stable numeric version.');
  const { name, slug } = entry;
  return { worker, name, version, tag: slug + '/v' + version,
    tarball: name.slice(1).replace('/', '-') + '-' + version + '.tgz' };
}

function requiredSuites(worker, kind) {
  return Object.entries(catalog()[kind]).filter(([, suite]) => suite.workers.includes(worker))
    .map(([id]) => id).sort();
}

function planRc(worker) {
  const workspace = 'workers/' + worker;
  const manifest = json(join(workspace, 'package.json'));
  const previous = identity(worker, manifest.version);
  git('merge-base', '--is-ancestor', 'refs/tags/' + previous.tag, 'HEAD');
  const slug = previous.tag.split('/')[0];
  const paths = [workspace + '/**'];
  for (const [path, consumers] of Object.entries(catalog().dependencies)) {
    if (consumers.includes(workspace)) paths.push(path, path + '/**');
  }
  const args = ['--config', '.github/config/cliff.toml', '--tag-pattern', '^' + slug + '/v[0-9]+\\.[0-9]+\\.[0-9]+$',
    ...paths.flatMap(path => ['--include-path', path])];
  const range = 'refs/tags/' + previous.tag + '..HEAD';
  const bumped = run('git-cliff', ...args, '--bumped-version', range);
  const version = bumped.split('/v').at(-1);
  const next = identity(worker, version);
  const delta = version.split('.').map(BigInt).map((part, index) => part - BigInt(manifest.version.split('.')[index]));
  requireCondition((delta.find(part => part !== 0n) ?? 0n) > 0n, 'git-cliff did not select an increasing Worker version.');
  const notes = run('git-cliff', ...args, '--tag', next.tag, range);
  requireCondition(notes.includes(next.tag) && /^- /m.test(notes), 'The Worker changelog has no release entries.');
  return { next, notes, workspace };
}

function writeRc({ next, notes, workspace }) {
  const packageFile = join(workspace, 'package.json');
  const manifest = json(packageFile);
  const lock = json('package-lock.json');
  requireCondition(lock.packages?.[workspace]?.version === manifest.version, 'Workspace package and lockfile disagree.');
  manifest.version = next.version;
  if (manifest.skyjaflaum?.packForTests) manifest.skyjaflaum.packForTests.version = next.version;
  lock.packages[workspace].version = next.version;
  const changelog = join(workspace, 'CHANGELOG.md');
  const previous = existsSync(changelog) ? readFileSync(changelog, 'utf8').replace(/^# Changelog\s*/, '') : '';
  write(packageFile, manifest);
  write('package-lock.json', lock);
  writeFileSync(changelog, '# Changelog\n\n' + notes + '\n' + (previous ? '\n' + previous : ''));
}

function manageRc(worker) {
  requireCondition(env.GITHUB_REPOSITORY === repo && env.GITHUB_REF === 'refs/heads/main'
    && env.GITHUB_EVENT_NAME === 'push' && sha.test(env.GITHUB_SHA), 'Expected an official main push.');
  git('fetch', 'origin', 'main', '--tags');
  requireCondition(git('rev-parse', 'origin/main') === env.GITHUB_SHA, 'main advanced before RC preparation.');
  const plan = planRc(worker);
  const ref = 'rc/' + plan.next.tag;
  const files = ['package-lock.json', join(plan.workspace, 'package.json'), join(plan.workspace, 'CHANGELOG.md')];
  const prefix = ref.slice(0, ref.lastIndexOf('/') + 1);
  gh('auth', 'setup-git');
  const open = JSON.parse(gh('pr', 'list', '--repo', repo, '--base', 'main', '--limit', '100',
    '--json', 'number,headRefName,headRefOid,headRepositoryOwner,isCrossRepository'));
  requireCondition(open.length < 100, 'RC lookup is incomplete.');
  const owned = open.filter(pr => !pr.isCrossRepository && pr.headRefName.startsWith(prefix));
  requireCondition(owned.length <= 1 && owned.every(pr => pr.headRefName === ref),
    'Another version already has an open RC. Reconcile that PR before preparing an update.');
  const [existing] = owned;
  const old = git('ls-remote', '--refs', 'origin', 'refs/heads/' + ref).split(/\s+/)[0];
  if (old) {
    requireCondition(sha.test(old) && (!existing || existing.headRefOid === old), 'Remote candidate changed.');
    git('fetch', 'origin', 'refs/heads/' + ref);
    git('checkout', '--detach', old);
    // Let Git detect conflicts before regenerating the three bot-managed files.
    git('merge', '--no-edit', '--no-commit', env.GITHUB_SHA);
    git('restore', '--source', env.GITHUB_SHA, '--staged', '--worktree', '--', ...files.filter(path => {
      return git('ls-tree', '--name-only', env.GITHUB_SHA, '--', path) || git('ls-files', '--', path);
    }));
  }
  writeRc(plan);
  git('add', ...files);
  if (git('status', '--porcelain') || existsSync('.git/MERGE_HEAD')) {
    git('-c', 'user.name=Skyjaflaum Release', '-c', 'user.email=worker-release@users.noreply.github.com',
      'commit', '-m', 'chore(release): ' + plan.next.tag);
  }
  git('push', 'origin', 'HEAD:refs/heads/' + ref);
  const pr = existing?.number ?? gh('pr', 'create', '--repo', repo, '--base', 'main', '--head', ref,
    '--title', 'chore(release): ' + plan.next.tag,
    '--body', 'Prepare the Worker version, changelog, and packed release qualification.');
  gh('pr', 'merge', String(pr), '--repo', repo, '--squash', '--auto', '--match-head-commit', git('rev-parse', 'HEAD'));
}

function qualify(worker, source, output) {
  requireCondition(sha.test(env.GITHUB_SHA) && number.test(env.GITHUB_RUN_ID) && number.test(env.GITHUB_RUN_ATTEMPT),
    'Missing qualification run identity.');
  const tested = verify(source, worker, env.GITHUB_SHA);
  const expected = identity(worker, tested.release?.version ?? '');
  requireCondition(['name', 'version', 'tarball'].every(key => tested.release[key] === expected[key]),
    'The tested artifact lacks matching release intent.');
  const integration = requiredSuites(worker, 'integration');
  const e2e = requiredSuites(worker, 'e2e');
  requireCondition(integration.length && e2e.length
    && integration.every(id => JSON.parse(env.CI_INTEGRATION).includes(id))
    && e2e.every(id => JSON.parse(env.CI_E2E).includes(id)), 'Required packed test selection is incomplete.');
  const tarball = join(source, expected.tarball);
  mkdirSync(output);
  cpSync(tarball, join(output, expected.tarball));
  cpSync(join(source, 'receipt.json'), join(output, 'receipt.json'));
  write(join(output, 'qualification.json'), {
    ...expected, commit: env.GITHUB_SHA, run: env.GITHUB_RUN_ID, attempt: env.GITHUB_RUN_ATTEMPT,
    archiveSha256: digest(tarball), integration, e2e,
  });
}

function checkedBundle(directory, tag, commit) {
  const receipt = json(join(directory, 'qualification.json'));
  const expected = identity(receipt.worker, receipt.version);
  requireCondition(Object.entries(expected).every(([key, val]) => receipt[key] === val)
    && receipt.tag === tag && receipt.commit === commit && number.test(receipt.run) && number.test(receipt.attempt),
  'Qualification does not match the Worker and tag target.');
  for (const kind of ['integration', 'e2e']) {
    requireCondition(requiredSuites(receipt.worker, kind).length
      && JSON.stringify(requiredSuites(receipt.worker, kind)) === JSON.stringify(receipt[kind]),
    'Qualification lacks the required packed ' + kind + ' suites.');
  }
  const { release } = verify(directory, receipt.worker, commit);
  requireCondition(release && ['name', 'version', 'tarball'].every(key => receipt[key] === release[key])
    && digest(join(directory, receipt.tarball)) === receipt.archiveSha256, 'Qualification archive differs from the tested tarball.');
  return receipt;
}

function approvedRun(runId, attempt, commit) {
  requireCondition(number.test(runId) && number.test(attempt), 'Expected a numeric run ID and attempt.');
  const result = api('actions/runs/' + runId + '/attempts/' + attempt);
  requireCondition(result.path?.split('@')[0] === '.github/workflows/release-candidate.yml'
    && String(result.id) === runId && String(result.run_attempt) === attempt && result.event === 'push'
    && result.head_branch === 'main' && result.head_sha === commit && result.conclusion === 'success'
    && result.head_repository?.full_name?.toLowerCase() === repo, 'The allowlisted main qualification run did not pass.');
  return result;
}

function annotation(tag) {
  const ref = 'refs/tags/' + tag;
  requireCondition(git('cat-file', '-t', ref) === 'tag', 'Expected a protected annotated release tag.');
  return JSON.parse(git('for-each-ref', '--format=%(contents)', ref));
}

function releaseTarget(tag) {
  const match = tagPattern.exec(tag);
  requireCondition(match && stable.test(match[2]), 'Expected a namespaced stable release tag.');
  const commit = git('rev-parse', 'refs/tags/' + tag + '^{commit}');
  git('merge-base', '--is-ancestor', commit, 'origin/main');
  return commit;
}

function seal(worker, runId, attempt, observation, expectedDigest) {
  requireCondition(/^[a-zA-Z0-9][a-zA-Z0-9._-]{0,95}$/.test(observation) && /^[a-f0-9]{64}$/.test(expectedDigest),
    'Enter the reviewed OBS-v1 packet ID and tarball SHA-256.');
  requireCondition(number.test(runId) && number.test(attempt)
    && Object.hasOwn(catalog().release, worker), 'Expected a numeric run and attempt for a cataloged Worker.');
  const inspected = api('actions/runs/' + runId);
  requireCondition(sha.test(inspected.head_sha), 'Expected a qualified commit.');
  const runInfo = approvedRun(runId, attempt, inspected.head_sha);
  const pages = JSON.parse(gh('api', '--paginate', '--slurp',
    'repos/' + repo + '/actions/runs/' + runId + '/artifacts?per_page=100'));
  const items = pages.flatMap(page => page.artifacts)
    .filter(item => item.name === 'qualified-' + worker + '-' + attempt && !item.expired);
  requireCondition(items.length === 1, 'Unable to locate a unique qualification artifact.');
  const [artifact] = items;
  gh('run', 'download', runId, '--repo', repo, '--name', artifact.name, '--dir', 'qualified');
  const receipt = json('qualified/qualification.json');
  const { tag, commit, archiveSha256 } = checkedBundle('qualified', receipt.tag, runInfo.head_sha);
  requireCondition(receipt.worker === worker && receipt.run === runId && receipt.attempt === attempt
    && archiveSha256 === expectedDigest, 'Approved candidate evidence differs from the qualified pair.');
  git('merge-base', '--is-ancestor', commit, 'origin/main');
  const note = { run: runId, attempt, artifact: String(artifact.id), archiveSha256, observation };
  const ref = 'refs/tags/' + tag;
  if (git('ls-remote', '--refs', 'origin', ref)) {
    requireCondition(releaseTarget(tag) === commit && JSON.stringify(annotation(tag)) === JSON.stringify(note),
      'An existing protected tag has conflicting evidence.');
    return;
  }
  git('-c', 'user.name=Skyjaflaum Release', '-c', 'user.email=worker-release@users.noreply.github.com',
    'tag', '-a', '-m', JSON.stringify(note), tag, commit);
  gh('auth', 'setup-git');
  git('push', 'origin', ref);
}

function createRelease(tag, directory) {
  const commit = releaseTarget(tag);
  const note = annotation(tag);
  const state = gh('api', '--paginate', 'repos/' + repo + '/releases?per_page=100', '--jq',
    '.[] | select(.tag_name == ' + JSON.stringify(tag) + ') | .draft');
  requireCondition(['', 'true', 'false'].includes(state), 'Ambiguous GitHub release state.');
  if (state === 'false') {
    fetchRelease(tag, directory);
    return;
  }
  const artifact = api('actions/artifacts/' + note.artifact);
  requireCondition(String(artifact.workflow_run?.id) === note.run && artifact.workflow_run?.head_sha === commit
    && !artifact.expired && artifact.name.startsWith('qualified-'), 'Tag does not reference its qualified archive.');
  approvedRun(note.run, note.attempt, commit);
  gh('run', 'download', note.run, '--repo', repo, '--name', artifact.name, '--dir', directory);
  const receipt = checkedBundle(directory, tag, commit);
  requireCondition(receipt.run === note.run && receipt.attempt === note.attempt && receipt.archiveSha256 === note.archiveSha256,
    'The release archive differs from the protected tag.');
  const changelog = readFileSync(join('workers', receipt.worker, 'CHANGELOG.md'), 'utf8');
  const section = changelog.split(/^## /m).find(text => text.split('\n')[0] === tag);
  requireCondition(section, 'Worker changelog lacks the exact release version.');
  const notes = join(directory, 'release-notes.md');
  writeFileSync(notes, '## ' + section.trimEnd() + '\n\nQualified on ' + commit
    + '. OBS-v1 packet ' + note.observation + '.\n');
  const evidence = join(directory, 'release-evidence.json');
  write(evidence, { ...receipt, observation: note.observation });
  const assets = [join(directory, receipt.tarball), evidence, join(directory, 'receipt.json'),
    join(directory, 'qualification.json')];
  if (state === '') {
    gh('release', 'create', tag, '--verify-tag', '--draft', '--latest=false', '--repo', repo,
      '--title', tag, '--notes-file', notes, ...assets);
  } else {
    gh('release', 'upload', tag, '--repo', repo, '--clobber', ...assets);
  }
  const releaseId = gh('api', '--paginate', 'repos/' + repo + '/releases?per_page=100', '--jq',
    '.[] | select(.draft and .tag_name == ' + JSON.stringify(tag) + ') | .id');
  requireCondition(number.test(releaseId), 'Unable to locate the unique release draft.');
  const uploaded = api('releases/' + releaseId + '/assets?per_page=100');
  requireCondition(uploaded.length === assets.length && assets.every(path => uploaded.some(asset =>
    asset.name === basename(path) && asset.state === 'uploaded' && asset.digest === 'sha256:' + digest(path))),
  'GitHub Release draft assets differ from the verified files.');
  gh('release', 'edit', tag, '--repo', repo, '--draft=false', '--notes-file', notes, '--latest=false');
}

function fetchRelease(tag, directory) {
  const commit = releaseTarget(tag);
  const note = annotation(tag);
  const data = api('releases/tags/' + encodeURIComponent(tag));
  requireCondition(data.tag_name === tag && data.draft === false && data.prerelease === false && data.immutable === true,
    'Expected an immutable published stable GitHub Release.');
  gh('release', 'download', tag, '--repo', repo, '--dir', directory, '--pattern', 'skyjaflaum-*.tgz',
    '--pattern', 'receipt.json', '--pattern', 'qualification.json', '--pattern', 'release-evidence.json');
  const verified = checkedBundle(directory, tag, commit);
  const evidence = json(join(directory, 'release-evidence.json'));
  requireCondition(note.archiveSha256 === verified.archiveSha256 && note.run === verified.run
    && note.attempt === verified.attempt && note.observation === evidence.observation
    && evidence.archiveSha256 === verified.archiveSha256 && evidence.commit === commit,
  'Released asset does not match the protected qualification.');
  return verified;
}

const [mode, ...args] = process.argv.slice(2);
if (mode === 'prepare') writeRc(planRc(args[0]));
else if (mode === 'manage-rc') manageRc(args[0]);
else if (mode === 'qualify') qualify(...args);
else if (mode === 'seal') seal(...args);
else if (mode === 'release') createRelease(...args);
else if (mode === 'verify-local') checkedBundle(...args);
else if (mode === 'verify-release') fetchRelease(...args);
else if (mode === 'publish') {
  const [tag, directory] = args;
  const receipt = fetchRelease(tag, directory);
  publish(directory, receipt, receipt.commit);
} else {
  throw new Error('Expected a release operation.');
}
