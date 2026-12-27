import { execFileSync } from 'node:child_process';
import { appendFileSync, readFileSync } from 'node:fs';

const event = JSON.parse(readFileSync(process.env.GITHUB_EVENT_PATH, 'utf8'));
const sha = /^[0-9a-f]{40}$/;
const isPr = process.env.GITHUB_EVENT_NAME === 'pull_request';
const output = (key, value) => {
  if (/[\r\n]/.test(String(value))) throw new Error('Invalid multiline event output.');
  appendFileSync(process.env.GITHUB_OUTPUT, key + '=' + value + '\n');
};
const git = (...args) => execFileSync('git', args, { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }).trim();
let base = isPr ? event.pull_request?.base.sha : (event.merge_group?.base_sha ?? event.before);
const head = isPr ? event.pull_request?.head.sha : (event.merge_group?.head_sha ?? event.after);
try {
  if (!sha.test(base) || !sha.test(head)) throw new Error('Invalid comparison commits');
  base = isPr ? git('merge-base', base, head) : git('rev-parse', '--verify', `${base}^{commit}`);
  git('rev-parse', '--verify', `${head}^{commit}`);
} catch {
  base = '';
}
output('base', base);
output('head', sha.test(head) ? head : '');
let origin;
let source;
let labels = [];
const repository = process.env.GITHUB_REPOSITORY;
if (base && process.env.GITHUB_EVENT_NAME === 'push' && event.ref === 'refs/heads/main' && repository === 'skyjaflaum/dev' &&
    !event.created && !event.forced && !event.deleted && git('rev-parse', 'HEAD') === head) {
  const parents = git('show', '-s', '--format=%P', head).split(' ');
  if (parents[0] === base && parents.length <= 2) {
    try {
      const result = await fetch(
        `https://api.github.com/repos/${repository}/commits/${head}/pulls?per_page=100`,
        {
          headers: { Authorization: `Bearer ${process.env.GH_TOKEN}`, Accept: 'application/vnd.github+json' },
          signal: AbortSignal.timeout(15_000),
        },
      );
      if (!result.ok || /rel="next"/.test(result.headers.get('link') ?? '')) throw new Error('Incomplete PR lookup');
      const matches = (await result.json()).filter(pr => pr.state === 'closed' && pr.merged_at &&
        pr.merge_commit_sha === head && pr.base?.ref === 'main' &&
        pr.base?.repo?.full_name?.toLowerCase() === repository && sha.test(pr.head?.sha));
      if (matches.length === 1) {
        const [pr] = matches;
        if (pr.head.ref && (parents.length === 1 || parents[1] === pr.head.sha)) {
          origin = pr.number;
          source = pr.head.ref;
          if (source.startsWith('rc/') && pr.head.repo?.full_name?.toLowerCase() !== repository) {
            throw new Error('The RC must come from the release repository.');
          }
          labels = (pr.labels ?? []).map(label => label.name);
        }
      }
    } catch {
      origin = undefined;
      source = undefined;
      console.log('Release origin is unavailable. Continuing CI without publish eligibility.');
    }
  }
}
const rc = source?.startsWith('rc/') ? source : '';
output('rc', rc);
output('diff-branch', isPr ? (event.pull_request?.head?.ref ?? '') : rc);
output('labels', JSON.stringify(origin && !rc ? labels : []));
output('eligible', Boolean(rc));
if (process.env.GITHUB_STEP_SUMMARY) appendFileSync(process.env.GITHUB_STEP_SUMMARY, origin
  ? `Release origin verified for PR #${origin}.\n`
  : 'No eligible release origin was verified.\n');
