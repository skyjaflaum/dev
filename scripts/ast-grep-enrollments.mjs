import { lstatSync, readFileSync, readdirSync } from 'node:fs';
import { matchesGlob } from 'node:path';
import { spawnSync } from 'node:child_process';
import Ajv from 'ajv';
import schema from '../.github/config/ast-grep/enrollments.schema.json' with { type: 'json' };

const ajv = new Ajv({ allErrors: true });
const validate = ajv.compile(schema);
const browser = 'ts-refinement-277-02';
const manifest = 'ts-refinement-252-01';
const globalScript = 'ts-refinement-399-01';
const cli = 'node_modules/.bin/ast-grep';

function invalid(label, value, reason) {
  throw new Error(label + ' invalid path ' + value + ' (' + reason + ')');
}
function safePattern(pattern, label) {
  if (typeof pattern !== 'string' || !pattern || pattern.startsWith('/') || pattern.includes('\\') ||
      pattern.split('/').some(part => part === '..' || part === '.' || !part)) invalid(label, pattern, 'expected a root-relative glob without traversal');
}
function safeExisting(root, relative, label, directory = false) {
  safePattern(relative, label);
  let path = '';
  for (const part of (root + '/' + relative).split('/')) {
    path = path ? path + '/' + part : part;
    const info = lstatSync(path, { throwIfNoEntry: false });
    if (info?.isSymbolicLink()) invalid(label, path, 'symlinked path');
  }
  const info = lstatSync(root + '/' + relative, { throwIfNoEntry: false });
  if (!info || (directory ? !info.isDirectory() : !info.isFile())) throw new Error(label + ' must be an existing ' + (directory ? 'directory' : 'file') + ': ' + root + '/' + relative);
  return root + '/' + relative;
}
function scope({ id: rule, family }, file) {
  const [workspace, name, ...parts] = file.split('/');
  const project = workspace + '/' + name;
  const leaf = parts.pop();
  const fail = reason => invalid(rule, file, reason);
  if (parts.some(part => part !== '**' && (!/^[\w*-][\w.*-]*$/.test(part) || part.includes('**')))) fail('invalid directory or glob');
  if (rule === manifest) {
    if (parts.length || leaf !== 'package.json') fail('expected a project package.json');
  } else {
    const match = /^([\w*-][\w.*-]*)\.(\w+|\{\w+(?:,\w+)+\})$/.exec(leaf);
    if (rule === browser && (!parts.length || parts[0].includes('*') || !match?.[1].endsWith('.d'))) fail('expected declarations under a literal output directory');
    const declaration = rule === browser || rule === globalScript;
    if (rule === globalScript && !match?.[1].endsWith('.d')) fail('expected a declaration file');
    if (family === 'partial' && !declaration && match?.[1].endsWith('.d')) fail('expected application source');
    const allowed = declaration ? ['ts', 'mts', 'cts'] : ['ts', 'tsx', 'mts', 'cts'];
    if (leaf !== '*' && (!match || match[1].includes('**') || match[2].replace(/[{}]/g, '').split(',').some(ext => !allowed.includes(ext)))) fail('unsupported file extension or glob');
  }
  const root = rule === browser ? project + '/' + parts[0] : project;
  let path = '';
  for (const part of root.split('/')) {
    path = path ? path + '/' + part : part;
    if (lstatSync(path, { throwIfNoEntry: false })?.isSymbolicLink()) fail('symlinked scan root');
  }
  return { project, root };
}
function configure(doc, { files, ignores, severity, options = {} }) {
  if (files?.length) doc.files = files;
  if (ignores?.length) doc.ignores = ignores;
  doc.severity = severity;
  if (options.registry) doc.utils['registry-name'].regex = '^' + options.registry + '$';
  if (options.keyType) {
    const pattern = doc.utils['registry-contract'].pattern;
    pattern.context = pattern.context.replace('Outcome', options.keyType);
    doc.message = doc.message.replace('Outcome', options.keyType);
  }
  if (options.environmentType) {
    const pattern = doc.utils['handler-contract'].pattern;
    pattern.context = pattern.context.replace('<Env>', '<' + options.environmentType + '>');
    doc.message = doc.message.replace('<Env>', '<' + options.environmentType + '>');
  }
  return JSON.stringify(doc);
}
function normalizedOptions(rule, options = {}) {
  const value = { ...options };
  if (rule === 'ts-refinement-231-01') { value.registry ??= 'outcomes'; value.keyType ??= 'Outcome'; }
  if (rule === 'ts-refinement-386-02') value.environmentType ??= 'Env';
  return JSON.stringify(Object.fromEntries(Object.entries(value).sort(([a], [b]) => a.localeCompare(b))));
}
function declarationExclusions(root, selected) {
  if (!lstatSync(root, { throwIfNoEntry: false })?.isDirectory()) return null;
  const excluded = [];
  function walk(directory) {
    let hasSelection = false;
    for (const entry of readdirSync(directory, { withFileTypes: true })) {
      const path = directory + '/' + entry.name;
      if (entry.isSymbolicLink() || entry.name.startsWith('.')) continue;
      if (entry.isDirectory()) {
        const start = excluded.length;
        if (walk(path)) {
          hasSelection = true;
        } else {
          excluded.length = start;
          excluded.push(path);
        }
      } else if (entry.isFile() && /\.d\.(?:ts|mts|cts)$/.test(path) && selected(path)) {
        hasSelection = true;
      } else {
        excluded.push(path);
      }
    }
    return hasSelection;
  }
  if (!walk(root)) return null;
  // Negative-only literal exclusions preserve native .ignore behavior and never prune
  // an eligible directory just because its name has a source-file extension.
  return excluded.flatMap(path => {
    if (/[\x00-\x1f\x7f]/.test(path)) throw new Error('Invalid character in browser declaration output path.');
    return ['--globs', '!' + path.replace(/[\\[\]{}*?]/g, '\\$&')];
  });
}

// Legacy declaration patterns have only literal paths, glob stars and extension braces.
function legacyDeclarationPattern(pattern) {
  const expression = pattern.split(/(\*\*\/|\*|\{[a-z,]+\})/).map(part => {
    if (part === '**/') return '(?:.*/)?';
    if (part === '*') return '.*';
    if (part.startsWith('{')) return '(?:' + part.slice(1, -1).split(',').map(RegExp.escape).join('|') + ')';
    return RegExp.escape(part);
  }).join('');
  return new RegExp('^' + expression + '$', 's');
}

function fileGroups(files) {
  const groups = [];
  for (let start = 0; start < files.length; start += 64) groups.push(files.slice(start, start + 64));
  return groups;
}

function inventory(roots, files, ignores, language, browserOnly = false, traversal = []) {
  if (!roots.length || !files.length) return [];
  const kind = language === 'Json' ? 'document' : 'program';
  const synthetic = JSON.stringify({
    id: '__ast_grep_enrollment_inventory__', language, severity: 'hint', files, ignores,
    rule: { kind },
  });
  const args = ['scan', '--inline-rules', synthetic, '--inspect=entity', '--files-with-matches', '--color', 'never'];
  if (browserOnly) args.push('--no-ignore', 'vcs', ...traversal);
  args.push(...roots);
  const result = spawnSync(cli, args, {
    encoding: 'utf8', stdio: ['ignore', 'ignore', 'pipe'], maxBuffer: 64 * 1024 * 1024,
  });
  if (result.error) throw result.error;
  if (result.status !== 0) throw new Error('ast-grep enrollment inventory failed: ' + result.stderr);
  // The pinned CLI reports eligibility before applying any in-source suppressions.
  const paths = [];
  let scanned = 0;
  let total;
  for (const line of result.stderr.split('\n')) {
    if (line.startsWith('sg: entity|file|')) {
      const match = /^sg: entity\|file\|([^\x00-\x1f\x7f]+): (?:language=([\w+-]+),appliedRuleCount=([01])|skipped=\w+)$/.exec(line);
      if (!match) throw new Error('Cannot read the ast-grep file eligibility trace.');
      if (match[2] !== undefined) scanned++;
      if (match[3] === '1') paths.push(match[1].replace(/^\.\//, ''));
    } else if (line.startsWith('sg: summary|file:')) {
      const match = /^sg: summary\|file: scannedFileCount=(\d+),skippedFileCount=\d+$/.exec(line);
      if (!match || total !== undefined) throw new Error('Cannot read the ast-grep file eligibility summary.');
      total = Number(match[1]);
    }
  }
  if (total !== scanned) throw new Error('Incomplete ast-grep file eligibility trace.');
  return paths;
}

function projectPatterns(root, patterns) { return patterns.map(pattern => root + '/' + pattern); }
function docIgnores(entry, lang, loadRule) { return loadRule(entry, lang).ignores ?? []; }
function profileRows(config, rules, loadRule) {
  const rows = [];
  const ownership = new Map();
  for (const [name, profile] of Object.entries(config.profiles ?? {}).sort(([a], [b]) => a.localeCompare(b))) {
    scope({ id: 'profile ' + name, family: 'strong' }, profile.root + '/_profile.ts');
    if (!lstatSync(profile.root, { throwIfNoEntry: false })?.isDirectory()) throw new Error('Profile ' + name + ' root must be an existing project directory: ' + profile.root);
    const include = profile.include ?? ['**/*'];
    const exclude = profile.exclude ?? [];
    for (const pattern of [...include, ...exclude]) safePattern(pattern, 'Profile ' + name);
    if (profile.tsconfig) safeExisting(profile.root, profile.tsconfig, 'Profile ' + name + ' tsconfig');
    const seenRules = new Set();
    for (const item of profile.rules) {
      if (seenRules.has(item.id)) throw new Error('Duplicate profile rule ' + item.id + ' in ' + name);
      seenRules.add(item.id);
      const entry = rules.find(r => r.id === item.id && r.mode === 'scoped' && r.severity === 'off');
      if (!entry) throw new Error('Expected a disabled scoped rule for ' + item.id);
      const legacyShape = { version: 1, enrollments: [{ rule: item.id, files: [profile.root + '/placeholder.ts'], severity: item.severity, ...(item.options ? { options: item.options } : {}) }] };
      if (!validate(legacyShape)) throw new Error('Profile ' + name + ' rule ' + item.id + ' ' + ajv.errorsText(validate.errors, { dataVar: '', separator: '\n' }));
      const ruleIncludes = item.include ?? include;
      const ruleScopes = ruleIncludes.map(pattern => { safePattern(pattern, 'Profile ' + name + ' rule ' + item.id); return scope(entry, profile.root + '/' + pattern); });
      const nativeFiles = projectPatterns(profile.root, include);
      const nativeRuleFiles = projectPatterns(profile.root, ruleIncludes);
      const profileIgnores = projectPatterns(profile.root, exclude);
      const noIgnore = item.id === browser;
      const scanRoots = item.id === browser ? [...new Set(ruleScopes.map(s => s.root))] : ['.'];
      const allFiles = new Set();
      const docs = [];
      for (const lang of Object.keys(entry.variants)) {
        const loaded = loadRule(entry, lang);
        const ignores = [...new Set([...(loaded.ignores ?? []), ...profileIgnores])];
        const eligible = new Set();
        for (const scanRoot of scanRoots) {
          if (noIgnore) {
            const traversal = declarationExclusions(scanRoot, file => {
              const relative = file.slice(profile.root.length + 1);
              return include.some(pattern => matchesGlob(relative, pattern)) &&
                ruleIncludes.some(pattern => matchesGlob(relative, pattern)) &&
                !exclude.some(pattern => matchesGlob(relative, pattern));
            });
            if (traversal) {
              for (const file of inventory([scanRoot], nativeRuleFiles, ignores, lang, true, traversal)) eligible.add(file);
            }
          } else {
            const narrowed = inventory([scanRoot], nativeRuleFiles, ignores, lang);
            const base = new Set(inventory([scanRoot], nativeFiles, ignores, lang));
            for (const file of narrowed) if (base.has(file)) eligible.add(file);
          }
        }
        for (const file of eligible) allFiles.add(file);
        docs.push(configure(loaded, { severity: item.severity, options: item.options, files: nativeRuleFiles, ignores }));
      }
      const files = [...allFiles];
      for (const file of files) {
        const key = file + '\0' + item.id;
        const descriptor = { source: 'profile', profile: name, rule: item.id, file, severity: item.severity, options: normalizedOptions(item.id, item.options), tsconfig: profile.tsconfig ?? '' };
        const list = ownership.get(key) ?? [];
        list.push(descriptor); ownership.set(key, list);
      }
      const flags = ['--inline-rules', docs.join('\n---\n')];
      if (noIgnore) flags.push('--no-ignore', 'vcs');
      rows.push({ family: entry.family, rule: item.id, profile: name, flags, roots: scanRoots, candidateFiles: files, tsconfig: profile.tsconfig });
    }
  }
  return { rows, ownership };
}

export function enrollmentScans(path, rules, loadRule, { preview = false } = {}) {
  const config = JSON.parse(readFileSync(path, 'utf8'));
  if (!validate(config)) throw new Error(path + ' ' + ajv.errorsText(validate.errors, { dataVar: '', separator: '\n' }));
  const assigned = new Set();
  const legacyRows = config.enrollments.map(enrollment => {
    const { rule, files } = enrollment;
    const entry = rules.find(r => r.id === rule && r.mode === 'scoped' && r.severity === 'off');
    if (!entry) throw new Error('Expected a disabled scoped rule for ' + rule);
    const scopes = files.map(file => scope(entry, file));
    for (const project of new Set(scopes.map(s => s.project))) {
      const key = rule + ' in ' + project;
      if (assigned.has(key)) throw new Error('Duplicate enrollment for ' + key + '. Combine its files in one entry.');
      assigned.add(key);
    }
    return { family: entry.family, rule, enrollment, entry, scopes };
  });
  if (!Object.keys(config.profiles ?? {}).length && !preview) {
    return { jobs: legacyRows.map(row => {
      const documents = Object.keys(row.entry.variants).map(lang => configure(loadRule(row.entry, lang), row.enrollment));
      const flags = ['--inline-rules', documents.join('\n---\n')];
      if (row.rule === browser) flags.push('--no-ignore', 'vcs');
      return { family: row.family, rule: row.rule, flags, roots: [...new Set(row.scopes.map(s => s.root))] };
    }), preview: [] };
  }
  const { rows, ownership } = profileRows(config, rules, loadRule);
  for (const legacy of legacyRows) {
    const { enrollment, entry, rule, scopes } = legacy;
    const owners = [];
    for (const scoped of scopes) {
      const patterns = enrollment.files.filter(file => scope(entry, file).root === scoped.root);
      let traversal = [];
      if (rule === browser) {
        const matchers = patterns.map(legacyDeclarationPattern);
        traversal = declarationExclusions(scoped.root, file => matchers.some(matcher => matcher.test(file)));
        if (!traversal) continue;
      }
      for (const lang of Object.keys(entry.variants)) {
        const ignores = docIgnores(entry, lang, loadRule);
        const files = inventory([scoped.root], patterns, ignores, lang, rule === browser, traversal);
        for (const file of files) {
          const owner = { source: 'individual', rule, file, severity: enrollment.severity, options: normalizedOptions(rule, enrollment.options), tsconfig: '' };
          owners.push(owner);
          const key = file + '\0' + rule;
          const existing = ownership.get(key) ?? [];
          existing.push(owner); ownership.set(key, existing);
        }
      }
    }
    legacy.ownerCandidates = [...new Set(owners.map(owner => owner.file))];
  }
  for (const [key, owners] of ownership) {
    const legacy = owners.filter(owner => owner.source === 'individual');
    const active = legacy.length ? legacy : owners;
    const unique = new Map(active.map(owner => [JSON.stringify([owner.severity, owner.options, owner.tsconfig]), owner]));
    if (unique.size > 1) throw new Error('Incompatible profile overlap for ' + key.replace('\0', ' rule ') + ': ' + active.map(o => o.profile).join(', '));
    ownership.set(key, [active[0]]);
  }
  if (preview) {
    const output = [];
    for (const [key, owners] of ownership) for (const owner of owners) output.push({ file: owner.file, rule: owner.rule, severity: owner.severity, options: JSON.parse(owner.options), source: owner.source, profile: owner.profile, tsconfig: owner.tsconfig || undefined });
    return { preview: output.sort((a, b) => a.file.localeCompare(b.file) || a.rule.localeCompare(b.rule)), jobs: [] };
  }
  const jobs = [];
  for (const row of rows) {
    const ownerFiles = new Set(row.candidateFiles.filter(file => ownership.get(file + '\0' + row.rule)?.some(owner => owner.source === 'profile' && owner.profile === row.profile)));
    if (row.rule === browser) {
      for (const roots of fileGroups([...ownerFiles])) jobs.push({ ...row, roots, ownerFiles: new Set(roots) });
    } else if (ownerFiles.size) jobs.push({ ...row, ownerFiles });
  }
  for (const legacy of legacyRows) {
    const { enrollment, entry, rule, scopes } = legacy;
    const documents = Object.keys(entry.variants).map(lang => configure(loadRule(entry, lang), enrollment));
    const flags = ['--inline-rules', documents.join('\n---\n')];
    if (rule === browser) flags.push('--no-ignore', 'vcs');
    const ownerFiles = new Set(legacy.ownerCandidates.filter(file => ownership.get(file + '\0' + rule)?.some(owner => owner.source === 'individual')));
    if (rule === browser) {
      for (const roots of fileGroups([...ownerFiles])) jobs.push({ family: entry.family, rule, flags, roots, ownerFiles: new Set(roots) });
    } else {
      jobs.push({ family: entry.family, rule, flags, roots: [...new Set(scopes.map(s => s.root))], ownerFiles });
    }
  }
  return { jobs, preview: [] };
}
