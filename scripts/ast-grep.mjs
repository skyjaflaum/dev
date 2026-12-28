import assert from 'node:assert/strict';
import { execFileSync, spawnSync } from 'node:child_process';
import { existsSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { parse, stringify } from 'yaml';
import { enrollmentScans } from './ast-grep-enrollments.mjs';
import { createDiagnosticVerifier, hasVerifiedRules, printScanDiagnostics } from './ast-grep-verify.mjs';

const base = '.github/config/ast-grep';
const cli = resolve('node_modules/.bin/ast-grep');
const read = file => readFileSync(file, 'utf8');
const yaml = file => parse(read(file));
const { rules, coverage } = JSON.parse(read(base + '/manifest.json'));
const [command, ...args] = process.argv.slice(2);
const list = directory => existsSync(directory)
  ? readdirSync(directory, { recursive: true }).filter(p => /\.ya?ml$/.test(p)).sort()
  : [];

function run(argv, capture = false) {
  const result = spawnSync(cli, argv, {
    stdio: ['inherit', capture ? 'pipe' : 'inherit', 'pipe'], encoding: 'utf8', maxBuffer: 64 * 1024 * 1024,
  });
  if (result.error) throw result.error;
  process.stderr.write(result.stderr);
  if (result.status !== 0) process.exit(result.status ?? 1);
  return result;
}

function ruleFile(entry, lang) {
  const folder = lang === 'Json' ? 'json' : lang.toLowerCase() + '/' + entry.mode;
  return 'rules/' + folder + '/' + entry.variants[lang] + '.yml';
}

function references(obj) {
  if (typeof obj !== 'object' || !obj) return [];
  return [...('matches' in obj ? [obj] : []), ...Object.values(obj).flatMap(references)];
}

function selectsAngleAssertion(rule) {
  return rule.kind === 'type_assertion' || rule.pattern?.selector === 'type_assertion';
}

function requiresAngleAssertion(rule) {
  return selectsAngleAssertion(rule) ||
    rule.all?.some(requiresAngleAssertion) ||
    ['has', 'inside', 'precedes', 'follows'].some(key => rule[key] && requiresAngleAssertion(rule[key]));
}

// An any arm that requires an angle assertion cannot match the TSX grammar.
function tsxRuleProjection(value, location = 'rule', parentKey = '') {
  if (Array.isArray(value)) return value.map((item, index) => tsxRuleProjection(item, `${location}[${index}]`, parentKey)).filter(item => item !== null);
  if (!value || typeof value !== 'object') return value;
  if (parentKey === 'any' && requiresAngleAssertion(value)) return null;
  if (selectsAngleAssertion(value)) {
    throw new Error(`TSX projection found type_assertion outside an any arm at ${location}`);
  }
  const projected = {};
  for (const [key, child] of Object.entries(value)) {
    const next = tsxRuleProjection(child, `${location}.${key}`, key);
    if (next === null) {
      throw new Error(`TSX projection removes required ${location}.${key}`);
    }
    if (key === 'any' && Array.isArray(child) && Array.isArray(next) && next.length === 0) {
      throw new Error(`TSX projection leaves empty ${location}.any`);
    }
    projected[key] = next;
  }
  return projected;
}

function projectTests(doc, source) {
  const metadata = doc.tsx ?? {};
  delete doc.tsx;
  const fields = [['valid', 'omitValid', 'addValid'], ['invalid', 'omitInvalid', 'addInvalid']];
  assert.ok(metadata && typeof metadata === 'object' && !Array.isArray(metadata), source + ' tsx metadata');
  for (const key of Object.keys(metadata)) {
    assert.ok(fields.some(([, omit, add]) => [omit, add].includes(key)), source + ' unknown tsx.' + key);
    assert.ok(Array.isArray(metadata[key]), source + ' tsx.' + key + ' must be an array');
    assert.ok(metadata[key].every(item => typeof item === 'string'), source + ' tsx.' + key);
    assert.equal(new Set(metadata[key]).size, metadata[key].length, source + ' repeated tsx.' + key);
  }
  for (const [field, omitKey, addKey] of fields) {
    assert.ok(Array.isArray(doc[field]) && doc[field].every(item => typeof item === 'string'),
      source + ' requires a canonical ' + field + ' list of snippets');
    const omit = metadata[omitKey] ?? [];
    for (const item of omit) {
      assert.equal(doc[field].filter(snippet => snippet === item).length, 1,
        source + ' tsx.' + omitKey + ' must name exactly one canonical ' + field + ' snippet');
    }
    doc[field] = [...doc[field].filter(item => !omit.includes(item)), ...(metadata[addKey] ?? [])];
    assert.ok(doc[field].length, source + ' produces an empty TSX ' + field + ' list');
    assert.equal(new Set(doc[field]).size, doc[field].length, source + ' repeats a TSX ' + field + ' snippet');
  }
  assert.ok(doc.valid.every(snippet => !doc.invalid.includes(snippet)),
    source + ' contains a snippet that is both valid and invalid in TSX');
  return doc;
}

function mirror(source) {
  const doc = yaml(base + '/' + source);
  doc.rule = tsxRuleProjection(doc.rule, source + '.rule');
  for (const [name, utility] of Object.entries(doc.utils ?? {})) {
    doc.utils[name] = tsxRuleProjection(utility, source + '.utils.' + name);
  }
  doc.language = 'Tsx';
  for (const ref of references(doc)) {
    if (!Object.hasOwn(doc.utils ?? {}, ref.matches)) ref.matches += '-tsx';
  }
  return doc;
}

function generatedYaml(source, doc) {
  return '# Generated by npm run ast-grep:sync from ' + source + '\n' +
    stringify({ ...doc, id: doc.id + '-tsx' }, { lineWidth: 0 });
}

function sync(write) {
  const outputs = new Map();
  for (const file of list(base + '/utils/typescript')) {
    const source = 'utils/typescript/' + file;
    outputs.set('utils/tsx/' + file.replace(/\.yml$/, '-tsx.yml'), generatedYaml(source, mirror(source)));
  }
  for (const entry of rules) {
    if (!entry.variants.Tsx) continue;
    const source = ruleFile(entry, 'TypeScript');
    outputs.set(ruleFile(entry, 'Tsx'), generatedYaml(source, mirror(source)));
    const testSource = 'tests/typescript/' + entry.id + '.yml';
    const suite = projectTests(yaml(base + '/' + testSource), testSource);
    outputs.set('tests/tsx/' + entry.variants.Tsx + '.yml', generatedYaml(testSource, suite));
  }
  for (const [destination, content] of outputs) {
    const target = base + '/' + destination;
    if (existsSync(target) && read(target) === content) continue;
    assert.ok(write, 'Run npm run ast-grep:sync for ' + target);
    mkdirSync(dirname(target), { recursive: true });
    writeFileSync(target, content);
  }
}

function checkInventory() {
  const version = execFileSync(cli, ['--version'], { encoding: 'utf8' }).trim();
  assert.equal(version, 'ast-grep 0.51.3');
  const strong = rules.filter(r => r.family === 'strong');
  const partialRules = rules.filter(r => r.family === 'partial');
  assert.equal(strong.length, 28);
  assert.equal(partialRules.length, 69);
  assert.equal(rules.length, 97);
  assert.equal(strong.flatMap(r => r.assessments).length, 29);
  assert.equal(new Set(strong.flatMap(r => r.assessments)).size, 29);
  assert.equal(strong.flatMap(r => Object.values(r.variants)).length, 53);
  assert.equal(partialRules.flatMap(r => Object.values(r.variants)).length, 137);
  const allVariants = rules.flatMap(r => Object.values(r.variants));
  assert.equal(new Set(allVariants).size, allVariants.length, 'Rule IDs must be globally unique');
  const review = JSON.parse(read('docs/src/ast-grep/typescript/review.json'));
  const expectedStrong = review.assessments.filter(a => a.category === 'Strong AST-Grep').map(a => a.id).sort();
  assert.deepEqual(strong.flatMap(r => r.assessments).sort(), expectedStrong, 'Strong assessment IDs');
  const expectedCoverage = review.assessments.filter(a => a.category === 'Partial AST-Grep').map(a => a.id).sort();
  const actualCoverage = Object.keys(coverage ?? {}).sort();
  assert.equal(expectedCoverage.length, 136);
  assert.deepEqual(actualCoverage, expectedCoverage, 'Partial coverage must match reviewed Partial assessment IDs');
  const knownRuleIds = new Set(rules.map(entry => entry.id));
  const partialAssessmentIds = partialRules.flatMap(entry => entry.assessments);
  const reviewedChecks = review.assessments.filter(a => a.category === 'Partial AST-Grep' && (a.parent || a.id === 'TS-294'));
  assert.deepEqual([...partialAssessmentIds].sort(), reviewedChecks.map(a => a.id).sort(), 'Partial diagnostic membership');
  for (const entry of partialRules) {
    for (const assessment of entry.assessments) assert.ok(coverage[assessment]?.diagnostics.includes(entry.id), assessment);
  }
  for (const [assessment, item] of Object.entries(coverage)) {
    assert.ok(Array.isArray(item.diagnostics) && item.diagnostics.length, assessment);
    assert.ok(item.diagnostics.every(id => knownRuleIds.has(id)), assessment);
    for (const field of ['limitations', 'followUp']) {
      assert.ok(typeof item[field] === 'string' && item[field].trim(), assessment + ' ' + field);
    }
  }
  assert.deepEqual(strong.find(r => r.id === 'ts-refinement-015-01')?.assessments, ['TS-005.01', 'TS-015.01']);
  for (const [mode, count, variants] of [['lint', 16, 32], ['scoped', 5, 8], ['search', 7, 13]]) {
    const group = strong.filter(r => r.mode === mode);
    assert.equal(group.length, count, mode);
    assert.equal(group.flatMap(r => Object.keys(r.variants)).length, variants, mode);
  }
  for (const [mode, count, variants] of [['lint', 19, 38], ['scoped', 25, 49], ['search', 25, 50]]) {
    const group = partialRules.filter(r => r.mode === mode);
    assert.equal(group.length, count, 'partial ' + mode);
    assert.equal(group.flatMap(r => Object.keys(r.variants)).length, variants, 'partial ' + mode);
  }
  assert.ok(partialRules.filter(r => r.mode === 'search').every(r => r.activationSeverity === 'info'));
  const expected = { rules: [], tests: [], utils: [] };
  const shared = new Set();
  for (const entry of rules) {
    assert.ok(['strong', 'partial'].includes(entry.family));
    assert.ok(['lint', 'scoped', 'search'].includes(entry.mode));
    assert.ok(entry.family === 'partial'
      ? entry.severity === 'off' && ['info', 'hint', 'warning'].includes(entry.activationSeverity)
      : (entry.mode === 'lint' ? ['info', 'hint', 'warning'].includes(entry.severity) : entry.severity === 'off'));
    if (entry.family === 'strong') assert.equal(entry.id, 'ts-refinement-' + entry.assessments.at(-1).slice(3).replace('.', '-'));
    else assert.equal(entry.id, 'ts-refinement-' + entry.assessments[0].slice(3).replace('.', '-'));
    for (const [lang, id] of Object.entries(entry.variants)) {
      const suffix = lang === 'Tsx' ? '-tsx' : '';
      assert.equal(id, entry.id + suffix);
      const path = ruleFile(entry, lang);
      const testPath = 'tests/' + lang.toLowerCase() + '/' + id + '.yml';
      const snapshotPath = 'tests/__snapshots__/' + id + '-snapshot.yml';
      expected.rules.push(path);
      expected.tests.push(testPath, snapshotPath);
      const rule = yaml(base + '/' + path);
      const suite = yaml(base + '/' + testPath);
      const snapshot = yaml(base + '/' + snapshotPath);
      for (const file of [rule, suite, snapshot]) assert.equal(file.id, id);
      assert.equal(rule.language, lang, id);
      assert.equal(rule.severity, entry.severity, id);
      assert.ok(rule.message && rule.files?.length, id);
      for (const key of ['fix', 'rewrite', 'transform', 'rewriters']) assert.ok(!(key in rule), id);
      assert.ok(suite.valid?.length && suite.invalid?.length, 'Empty test cases for ' + id);
      assert.deepEqual(Object.keys(snapshot.snapshots).sort(), [...suite.invalid].sort(), 'Stale snapshots for ' + id);
      const refs = new Set(references(rule).map(ref => ref.matches));
      const declared = entry.utilities.map(name => Object.hasOwn(rule.utils ?? {}, name) ? name : name + suffix);
      assert.deepEqual([...refs].sort(), declared.sort(), 'Utility references differ from manifest for ' + id);
      for (const name of refs) {
        if (!Object.hasOwn(rule.utils ?? {}, name)) shared.add(lang.toLowerCase() + '/' + name);
      }
    }
  }
  for (const name of shared) {
    const file = 'utils/' + name + '.yml';
    const doc = yaml(base + '/' + file);
    assert.equal(doc.id, name.split('/')[1], file);
    assert.equal(doc.language.toLowerCase(), name.split('/')[0], file);
    expected.utils.push(file);
    for (const ref of references(doc)) {
      if (!Object.hasOwn(doc.utils ?? {}, ref.matches)) shared.add(name.split('/')[0] + '/' + ref.matches);
    }
  }
  for (const [dir, paths] of Object.entries(expected)) {
    const actual = list(base + '/' + dir).map(path => dir + '/' + path);
    assert.deepEqual(actual, paths.sort(), 'Missing or orphaned files in ' + dir);
  }
  sync(false);
  console.log(version + ' · 28 Strong + 69 Partial checks · 190 rule variants, tests and snapshots');
}

function enrolled(file = 'enrollments.json', preview = false) {
  return enrollmentScans(base + '/' + file, rules, (entry, lang) => yaml(base + '/' + ruleFile(entry, lang)), { preview });
}

function checkEnrollments() {
  const active = enrolled();
  const examples = enrolled('examples/enrollments.json');
  assert.deepEqual(examples.jobs.map(item => item.rule).sort(),
    rules.filter(r => r.mode === 'scoped').map(r => r.id).sort(), 'Expected one example per scoped policy');
  console.log('Validated enrollment configuration and examples · ' + active.jobs.length + ' active entries');
}

function previewEnrollments() {
  const result = enrolled('enrollments.json', true);
  console.log(JSON.stringify(result.preview, null, 2));
}

function scan(mode, family = 'strong') {
  const jobs = mode === 'search' ? [] : enrolled().jobs.filter(job => job.family === family);
  if (mode !== 'scoped') {
    const selected = rules.filter(entry => entry.family === family && entry.mode === mode);
    const ids = selected.flatMap(entry => Object.values(entry.variants));
    assert.ok(ids.length, 'No rules configured for ' + family + ' ' + mode);
    const flags = ['--filter', '^(' + ids.join('|') + ')$'];
    if (family === 'partial') {
      for (const entry of selected) {
        assert.ok(['info', 'hint', 'warning'].includes(entry.activationSeverity), entry.id);
        flags.push(...Object.values(entry.variants).map(id => '--' + entry.activationSeverity + '=' + id));
      }
    } else if (mode === 'search') {
      flags.push(...ids.map(id => '--info=' + id));
    }
    jobs.unshift({ flags, ids, roots: ['workers', 'packages'] });
  }
  const compact = args.includes('--json=compact');
  const results = [];
  const verify = createDiagnosticVerifier();
  let scanned = false;
  for (const { flags, ids, roots, rule, ownerFiles } of jobs) {
    const paths = roots.filter(existsSync);
    if (!paths.length) continue; // Never let an empty path list fall back to the whole repository.
    const argv = ['scan', ...flags, '--inspect=summary', ...paths];
    const verifies = hasVerifiedRules(ids ?? [rule]);
    const capture = compact || verifies || Boolean(ownerFiles);
    if (capture) argv.push('--json=compact');
    const result = run(argv, capture);
    scanned ||= !/scannedFileCount=0\b/.test(result.stderr);
    if (capture) {
      const matches = JSON.parse(result.stdout);
      const owned = ownerFiles ? matches.filter(match => ownerFiles.has(match.file.replace(/^\.\//, ''))) : matches;
      const verified = verifies ? verify(owned) : owned;
      if (compact) results.push(verified);
      else printScanDiagnostics(verified);
    }
  }
  if (!jobs.length) console.error('No scoped policies are enrolled.');
  else if (!scanned) console.error('No eligible application files were scanned.');
  if (compact) console.log(JSON.stringify(results.flat()));
}

switch (command) {
  case 'sync': sync(true); break;
  case 'check': checkEnrollments(); checkInventory(); run(['test', '--include-off']); break;
  case 'enrollments':
    if (args[0] === '--preview') previewEnrollments();
    else checkEnrollments();
    break;
  case 'scoped':
  case 'lint':
  case 'search': scan(command); break;
  case 'partial': scan('lint', 'partial'); break;
  case 'partial-scoped': scan('scoped', 'partial'); break;
  case 'partial-search': scan('search', 'partial'); break;
  case 'test': run(['test', '--include-off', ...args]); break;
  default: throw new Error('Unknown ast-grep command: ' + command);
}
