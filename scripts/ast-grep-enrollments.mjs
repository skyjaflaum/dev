import { lstatSync, readFileSync } from 'node:fs';
import Ajv from 'ajv';
import schema from '../.github/config/ast-grep/enrollments.schema.json' with { type: 'json' };

const ajv = new Ajv({ allErrors: true });
const validate = ajv.compile(schema);
const browser = 'ts-refinement-277-02';
const manifest = 'ts-refinement-252-01';
const globalScript = 'ts-refinement-399-01';

function scope({ id: rule, family }, file) {
  // The schema fixes a literal workspace and project. Only directory stars
  // and filename extension lists are allowed beyond that boundary.
  const [workspace, name, ...parts] = file.split('/');
  const project = workspace + '/' + name;
  const leaf = parts.pop();
  const invalid = reason => { throw new Error(rule + ' invalid path ' + file + ' (' + reason + ')'); };
  if (parts.some(part => part !== '**' && (!/^[\w*-][\w.*-]*$/.test(part) || part.includes('**')))) {
    invalid('invalid directory or glob');
  }
  if (rule === manifest) {
    if (parts.length || leaf !== 'package.json') invalid('expected a project package.json');
  } else {
    const match = /^([\w*-][\w.*-]*)\.(\w+|\{\w+(?:,\w+)+\})$/.exec(leaf);
    if (rule === browser && (!parts.length || parts[0].includes('*') || !match?.[1].endsWith('.d'))) {
      invalid('expected declarations under a literal output directory');
    }
    const declaration = rule === browser || rule === globalScript;
    if (rule === globalScript && !match?.[1].endsWith('.d')) invalid('expected a declaration file');
    if (family === 'partial' && !declaration && match?.[1].endsWith('.d')) invalid('expected application source');
    const allowed = declaration ? ['ts', 'mts', 'cts'] : ['ts', 'tsx', 'mts', 'cts'];
    if (leaf !== '*' && (!match || match[1].includes('**') ||
        match[2].replace(/[{}]/g, '').split(',').some(ext => !allowed.includes(ext)))) {
      invalid('unsupported file extension or glob');
    }
  }
  // Only declaration scans may bypass VCS ignores. Limit those walks to an
  // enrolled output directory, even if other source roots are present.
  const root = rule === browser ? project + '/' + parts[0] : project;
  let path = '';
  for (const part of root.split('/')) {
    path = path ? path + '/' + part : part;
    if (lstatSync(path, { throwIfNoEntry: false })?.isSymbolicLink()) invalid('symlinked scan root');
  }
  return { project, root };
}

function configure(doc, { files, severity, options = {} }) {
  doc.files = files;
  doc.severity = severity;
  // Only replace identifier slots in the canonical predicates. Never merge
  // enrollment data into the rule object or interpolate it into YAML.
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

export function enrollmentScans(path, rules, loadRule) {
  const config = JSON.parse(readFileSync(path, 'utf8'));
  if (!validate(config)) {
    throw new Error(path + ' ' + ajv.errorsText(validate.errors, { dataVar: '', separator: '\n' }));
  }
  const assigned = new Set();
  return config.enrollments.map(enrollment => {
    const { rule, files } = enrollment;
    const entry = rules.find(r => r.id === rule && r.mode === 'scoped' && r.severity === 'off');
    if (!entry) throw new Error('Expected a disabled scoped rule for ' + rule);
    const scopes = files.map(file => scope(entry, file));
    for (const project of new Set(scopes.map(s => s.project))) {
      const key = rule + ' in ' + project;
      if (assigned.has(key)) throw new Error('Duplicate enrollment for ' + key + '. Combine its files in one entry.');
      assigned.add(key);
    }
    const documents = Object.keys(entry.variants).map(lang => configure(loadRule(entry, lang), enrollment));
    const flags = ['--inline-rules', documents.join('\n---\n')];
    if (rule === browser) flags.push('--no-ignore', 'vcs');
    return { family: entry.family, rule, flags, roots: [...new Set(scopes.map(s => s.root))] };
  });
}
