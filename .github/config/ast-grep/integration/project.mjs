import { execFileSync } from 'node:child_process';
import { cpSync, mkdirSync, mkdtempSync, rmSync, symlinkSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';

const config = '.github/config/ast-grep';
const cli = resolve('node_modules/.bin/ast-grep');
const worker = 'workers/example--api';
const pkg = 'packages/example-browser';
const id = (suffix, ext) => 'ts-refinement-' + suffix + (ext === 'tsx' ? '-tsx' : '');

function project(t, withRunner = false) {
  const root = mkdtempSync(join(tmpdir(), 'ts-refinement-'));
  mkdirSync(join(root, '.git'));
  t.after(() => rmSync(root, { recursive: true, force: true }));
  for (const path of ['sgconfig.yml', config + '/rules', config + '/utils']) {
    cpSync(path, join(root, path), { recursive: true });
  }
  const write = (file, text) => {
    const target = join(root, file);
    mkdirSync(dirname(target), { recursive: true });
    writeFileSync(target, text);
  };
  function scan(...args) {
    const result = execFileSync(cli, ['scan', '--json=compact', ...args], {
      cwd: root, encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'], maxBuffer: 8 * 1024 * 1024,
    });
    return JSON.parse(result).map(match => ({
      ...match, file: match.file.replace(/^\.\//, ''),
    }));
  }
  if (withRunner) {
    for (const file of [
      'package.json', 'scripts/ast-grep.mjs', 'scripts/ast-grep-enrollments.mjs', 'scripts/ast-grep-verify.mjs',
      config + '/manifest.json', config + '/enrollments.schema.json', config + '/examples/enrollments.json',
    ]) {
      cpSync(file, join(root, file));
    }
    write(config + '/enrollments.json', JSON.stringify({ version: 1, enrollments: [] }));
    symlinkSync(resolve('node_modules'), join(root, 'node_modules'), 'dir');
  }
  function npm(mode, ...args) {
    return execFileSync('npm', ['run', '--silent', 'ast-grep:' + mode, '--', ...args], {
      cwd: root, encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'],
    });
  }
  const run = mode => JSON.parse(npm(mode, '--json=compact'));
  const enroll = enrollments => write(config + '/enrollments.json', JSON.stringify({ version: 1, enrollments }));
  return { root, write, scan, npm, run, enroll };
}

function enable(ids) {
  return ['--filter', '^(' + ids.join('|') + ')$', ...ids.map(key => '--info=' + key)];
}

export { config, worker, pkg, id, project, enable };
