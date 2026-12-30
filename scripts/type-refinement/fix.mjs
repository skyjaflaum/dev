import { isUtf8 } from 'node:buffer';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { loadProject, projectRelative } from './project.mjs';

const rule = 'ts-refinement-335-04';
const sha = value => crypto.createHash('sha256').update(value).digest('hex');
const fail = message => { throw new Error(message); };
const repoRoot = fs.realpathSync(path.resolve(import.meta.dirname, '../..'));

function assertDirectPath(file) {
  const relative = path.relative(repoRoot, file);
  if (!relative || relative === '..' || relative.startsWith('..' + path.sep) || path.isAbsolute(relative)) {
    fail('Path must be inside the repository.');
  }
  let cursor = repoRoot;
  for (const part of relative.split(path.sep)) {
    cursor = path.join(cursor, part);
    if (fs.lstatSync(cursor).isSymbolicLink()) fail('Symbolic links are outside the supported edit scope.');
  }
  if (fs.realpathSync(file) !== file) fail('Path must resolve to its exact workspace location.');
}

function eligibleFile(context, input) {
  const absolute = path.resolve(input);
  const source = context.sources.find(item => path.resolve(item.fileName) === absolute);
  if (!source || !/\.tsx?$/.test(absolute)) fail('Target must be one authored .ts or .tsx file in the selected project.');
  const st = fs.lstatSync(absolute);
  if (st.isSymbolicLink() || st.nlink !== 1 || !st.isFile()) fail('Target must be a regular, non-linked file with one link.');
  const ignored = spawnSync('git', ['check-ignore', '--no-index', '--quiet', '--', path.relative(repoRoot, absolute)], { cwd: repoRoot });
  if (ignored.status === 0) fail('Ignored targets cannot be edited.');
  if (ignored.status !== 1) fail('Could not verify target ignore status.');
  const leading = source.text.slice(0, source.statements[0]?.getStart(source) ?? source.text.length);
  if (/@generated\b|auto(?:matically)?[- ]generated|do not edit/i.test(leading)) fail('Generated targets cannot be edited.');
  return { source, identity: st };
}

function candidate(context, source) {
  const { ts } = context;
  const text = source.text;
  const edits = [];
  function visit(node) {
    if (ts.isClassDeclaration(node) || ts.isClassExpression(node)) {
      const cls = node;
      if (!cls.heritageClauses?.length && !ts.getDecorators(cls)?.length &&
          !ts.getModifiers(cls)?.some(m => m.kind === ts.SyntaxKind.AbstractKeyword || m.kind === ts.SyntaxKind.DeclareKeyword)) {
        for (const member of cls.members) {
          if (!ts.isMethodDeclaration(member) || !member.body || member.asteriskToken || member.questionToken ||
              !member.name || !ts.isIdentifier(member.name)) continue;
          const mods = ts.getModifiers(member) ?? [];
          if (ts.getDecorators(member)?.length || mods.length !== 1 || mods[0].kind !== ts.SyntaxKind.PublicKeyword) continue;
          if (member.name.text === 'constructor' || member.parameters.some(p => p.modifiers?.length)) continue;
          if (cls.members.some(other => other !== member && ts.isMethodDeclaration(other) && !other.body)) continue;
          const start = mods[0].getStart(source), end = member.name.getStart(source);
          if (text.slice(start, end) !== 'public ') continue;
          const before = text.slice(mods[0].getFullStart(), start);
          if (/\/\*|\//.test(before)) continue;
          edits.push({ start, end });
        }
      }
    }
    ts.forEachChild(node, visit);
  }
  visit(source);
  if (edits.length !== 1) fail(edits.length ? `Expected exactly one safe candidate in target; found ${edits.length}.` : 'No eligible simple public instance method found.');
  const edit = edits[0];
  return { edit, after: text.slice(0, edit.start) + text.slice(edit.end) };
}

function emitPair(context, source, after, trackRead) {
  const { ts, program } = context;
  const originalOptions = program.getCompilerOptions();
  const options = { ...originalOptions, noEmit: false, noEmitOnError: false, incremental: false, composite: false, emitDeclarationOnly: false, emitBuildInfo: false, declaration: true, declarationMap: false, sourceMap: false, inlineSourceMap: false, inlineSources: false };
  if (originalOptions.allowImportingTsExtensions && originalOptions.noEmit) options.rewriteRelativeImportExtensions = true;
  function compile(compilerOptions, override) {
    const host = ts.createCompilerHost(compilerOptions);
    host.readFile = file => trackRead(file, ts.sys.readFile);
    const originalSource = host.getSourceFile.bind(host);
    host.getSourceFile = (file, target, onError, fresh) => {
      if (path.resolve(file) === source.fileName) return ts.createSourceFile(file, override, target, true, source.scriptKind);
      return originalSource(file, target, onError, fresh);
    };
    const candidateProgram = ts.createProgram({ rootNames: program.getRootFileNames(), options: compilerOptions, host });
    const diagnostics = ts.getPreEmitDiagnostics(candidateProgram);
    if (diagnostics.length) fail('Compiler rejected candidate: ' + diagnostics.map(d => 'TS' + d.code + ' ' + ts.flattenDiagnosticMessageText(d.messageText, '\n')).join('; '));
    return candidateProgram;
  }

  function outputs(text) {
    const files = new Map();
    const targetOutputs = new Set();
    const result = compile(options, text).emit(undefined, (name, data, _bom, _onError, sources) => {
      if (!/\.(?:d\.(?:ts|mts|cts)|(?:[cm]?js|jsx))$/.test(name)) return;
      files.set(path.resolve(name), data);
      if (sources?.some(item => path.resolve(item.fileName) === source.fileName)) {
        targetOutputs.add(/\.d\.(?:ts|mts|cts)$/.test(name) ? 'declaration' : 'javascript');
      }
    });
    if (result.emitSkipped || result.diagnostics.length || targetOutputs.size !== 2) {
      fail('Compiler must emit both JavaScript and declarations for the selected source.');
    }
    return files;
  }

  compile(originalOptions, after);
  const beforeFiles = outputs(source.text), afterFiles = outputs(after);
  if (beforeFiles.size !== afterFiles.size) fail('Candidate changes the compiler output inventory.');
  for (const [name, data] of beforeFiles) {
    if (afterFiles.get(name) !== data) fail('Candidate changes compiler output: ' + projectRelative(name));
  }
}

function build(input) {
  const projectPath = path.resolve(input.project);
  const targetPath = path.resolve(input.file);
  assertDirectPath(projectPath);
  assertDirectPath(targetPath);
  const dependencies = new Map();
  function trackRead(file, readFile) {
    const absolute = path.resolve(file);
    let bytes;
    try { bytes = fs.readFileSync(absolute); }
    catch (error) {
      if (error.code === 'ENOENT' || error.code === 'ENOTDIR') return undefined;
      throw error;
    }
    const text = readFile(file);
    const digest = sha(bytes);
    if (text === undefined || !fs.readFileSync(absolute).equals(bytes) ||
        (dependencies.has(absolute) && dependencies.get(absolute) !== digest)) fail('Project input changed during verification.');
    dependencies.set(absolute, digest);
    return text;
  }
  trackRead(path.join(repoRoot, 'package-lock.json'), file => fs.readFileSync(file, 'utf8'));
  const context = loadProject(projectPath, { trackRead });
  if (path.resolve(context.project) !== projectPath) fail('Project identity changed during resolution.');
  const { source, identity: stat } = eligibleFile(context, targetPath);
  const original = fs.readFileSync(targetPath);
  if (!isUtf8(original)) fail('Target must be valid UTF-8.');
  const originalText = original.toString('utf8');
  const bom = originalText.startsWith('\uFEFF') ? '\uFEFF' : '';
  if ((bom ? originalText.slice(1) : originalText) !== source.text) fail('Target changed while project was loading.');
  const found = candidate(context, source);
  const edit = { ...found.edit, start: found.edit.start + bom.length, end: found.edit.end + bom.length };
  const after = bom + found.after;
  if (dependencies.get(targetPath) !== sha(original)) fail('Target changed during verification.');
  emitPair(context, source, found.after, trackRead);
  for (const [file, digest] of dependencies) {
    if (sha(fs.readFileSync(file)) !== digest) fail('Project input changed during verification.');
  }
  const effectiveConfig = JSON.stringify({
    compiler: context.ts.version,
    options: context.program.getCompilerOptions(),
    roots: context.program.getRootFileNames().map(file => path.resolve(file)).sort(),
    dependencies: [...dependencies].sort(([a], [b]) => a.localeCompare(b)),
  });
  const payload = { rule, project: projectPath, projectDigest: sha(effectiveConfig), target: targetPath, targetDigest: sha(original), targetIdentity: { dev: stat.dev, ino: stat.ino }, mode: stat.mode & 0o777, edit, afterDigest: sha(after) };
  return { ...payload, digest: sha(JSON.stringify(payload)), before: originalText, after };
}

function main() {
  const args = process.argv.slice(2);
  const flags = new Map();
  const usage = 'Usage: npm run ast-grep:fix -- --project <tsconfig> --rule ts-refinement-335-04 --file <authored.ts|tsx> [--apply <digest>]';
  for (let index = 0; index < args.length; index += 2) {
    const flag = args[index], value = args[index + 1];
    if (!['--project', '--rule', '--file', '--apply'].includes(flag) || !value || value.startsWith('--') || flags.has(flag)) fail(usage);
    flags.set(flag, value);
  }
  if (['--project', '--rule', '--file'].some(flag => !flags.has(flag))) fail(usage);
  if (flags.get('--rule') !== rule) fail('Only ' + rule + ' has a verified CLI rewrite.');
  const input = { project: flags.get('--project'), file: flags.get('--file') };
  if (Object.values(input).some(file => file.split(path.sep).includes('..'))) fail('Use paths without parent traversal.');
  const result = build(input);
  if (!flags.has('--apply')) {
    console.log('Preview ' + result.digest);
    const file = projectRelative(result.target);
    console.log('--- ' + JSON.stringify('a/' + file) + '\n+++ ' + JSON.stringify('b/' + file));
    const before = result.before;
    const breaks = /\r\n|[\r\n\u2028\u2029]/g;
    let lineStart = 0, lineNumber = 1;
    for (const lineBreak of before.slice(0, result.edit.start).matchAll(breaks)) {
      lineStart = lineBreak.index + lineBreak[0].length;
      lineNumber += 1;
    }
    breaks.lastIndex = result.edit.end;
    const ending = breaks.exec(before);
    const oldLine = before.slice(lineStart, ending?.index ?? before.length);
    const newLine = oldLine.slice(0, result.edit.start - lineStart) + oldLine.slice(result.edit.end - lineStart);
    const suffix = ending?.[0] === '\r\n' ? '\r' : '';
    console.log('@@ -' + lineNumber + ',1 +' + lineNumber + ',1 @@');
    console.log('-' + oldLine + suffix);
    if (!ending) console.log('\\ No newline at end of file');
    console.log('+' + newLine + suffix);
    if (!ending) console.log('\\ No newline at end of file');
    return;
  }
  const digest = flags.get('--apply');
  if (!/^[a-f0-9]{64}$/.test(digest) || digest !== result.digest) fail('Preview digest is stale or does not match the recomputed candidate.');
  const temp = path.join(path.dirname(result.target), `.${path.basename(result.target)}.ast-grep-${crypto.randomBytes(12).toString('hex')}.tmp`);
  const beforeStat = fs.lstatSync(result.target);
  if (beforeStat.isSymbolicLink() || beforeStat.nlink !== 1 || !beforeStat.isFile()) fail('Target identity changed before apply.');
  const lock = path.join(path.dirname(result.target), '.' + path.basename(result.target) + '.ast-grep-fix.lock');
  const unlock = fs.openSync(lock, 'wx', 0o600);
  let fd;
  let tempOwned = false;
  try {
    fd = fs.openSync(temp, 'wx', 0o600);
    tempOwned = true;
    fs.writeFileSync(fd, result.after, 'utf8');
    fs.fchmodSync(fd, result.mode);
    fs.fsyncSync(fd);
    fs.closeSync(fd); fd = undefined;
    const again = build(input);
    const current = fs.lstatSync(result.target);
    if (again.digest !== digest || !current.isFile() || current.nlink !== 1 || current.dev !== result.targetIdentity.dev || current.ino !== result.targetIdentity.ino || !fs.readFileSync(result.target).equals(Buffer.from(result.before))) fail('Project or target changed before atomic replacement; preview again.');
    fs.renameSync(temp, result.target);
    tempOwned = false;
    console.log(`Applied ${digest} to ${projectRelative(result.target)}`);
  } finally {
    try {
      try { if (fd !== undefined) fs.closeSync(fd); }
      finally { if (tempOwned) fs.unlinkSync(temp); }
    } finally {
      try { fs.closeSync(unlock); }
      finally { fs.unlinkSync(lock); }
    }
  }
}

try { main(); } catch (error) { console.error(error.message); process.exitCode = 2; }
