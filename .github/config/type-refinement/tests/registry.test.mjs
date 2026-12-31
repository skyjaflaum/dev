import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { executionErrors, validateRegistry } from '../../../../scripts/type-refinement/registry.mjs';

async function sample(t, rows) {
  const root = await fs.mkdtemp(path.join(os.tmpdir(), 'type-refinement-registry-'));
  t.after(() => fs.rm(root, { recursive: true, force: true }));
  await fs.mkdir(path.join(root, 'docs/src/ast-grep/typescript'), { recursive: true });
  await fs.mkdir(path.join(root, '.github/config/ast-grep'), { recursive: true });
  await fs.mkdir(path.join(root, '.github/config/type-refinement/tests'), { recursive: true });
  await fs.writeFile(path.join(root, 'docs/src/ast-grep/typescript/review.json'), JSON.stringify({ assessments: [{ id: 'TS-A', category: 'Poor AST-Grep' }] }));
  await fs.writeFile(path.join(root, '.github/config/ast-grep/manifest.json'), JSON.stringify({ rules: [{ id: 'known-helper' }] }));
  await fs.writeFile(path.join(root, '.github/config/type-refinement/tests/contracts.test.mjs'), '// fixture\n');
  await fs.writeFile(path.join(root, 'contracts.md'), '## Compiler checks\n');
  await fs.writeFile(path.join(root, 'docs/src/ast-grep/typescript/poor-routing.json'), JSON.stringify(rows));
  return root;
}

const row = (overrides = {}) => ({
  id: 'TS-A', route: 'compiler', delivery: ['fixture'],
  verification: ['.github/config/type-refinement/tests/contracts.test.mjs', 'contracts.md#compiler-checks'],
  limitation: 'The compiler only evaluates configured fixture cases.', ...overrides,
});

const expectations = { 'TS-A': row({ helpers: ['known-helper'] }) };

test('registry validates exact membership, real references, anchors and canonical helpers', async t => {
  const root = await sample(t, [row({ helpers: ['known-helper'] })]);
  const result = validateRegistry({ root, expectations });
  assert.equal(result.ok, true, result.errors.join('\n'));
});

test('registry reports missing assessments, unknown helpers and stale references', async t => {
  const root = await sample(t, [row({ id: 'TS-OTHER', helpers: ['missing-helper'], verification: ['missing.md#nope'] })]);
  const result = validateRegistry({ root, expectations });
  assert.equal(result.ok, false);
  assert.match(result.errors.join('\n'), /Missing Poor AST-Grep assessment TS-A/);
  assert.match(result.errors.join('\n'), /unknown helper missing-helper/);
  assert.match(result.errors.join('\n'), /missing verification target/);
});

test('registry rejects malformed verification and helper fields without throwing', async t => {
  const root = await sample(t, [row({ verification: {}, helpers: 'known-helper' })]);
  const result = validateRegistry({ root, expectations });
  assert.equal(result.ok, false);
  assert.match(result.errors.join('\n'), /verification references are required/);
  assert.match(result.errors.join('\n'), /helpers must be an array/);
});

test('production routing rejects lost obligations and substitutions between valid targets', async t => {
  const root = path.resolve(import.meta.dirname, '../../../..');
  const rows = JSON.parse(await fs.readFile(path.join(root, 'docs/src/ast-grep/typescript/poor-routing.json')));
  const dir = await fs.mkdtemp(path.join(os.tmpdir(), 'type-routing-'));
  t.after(() => fs.rm(dir, { recursive: true, force: true }));
  const registryPath = path.join(dir, 'candidate.json');
  const tests = [
    ['TS-007', r => { r.route = 'project'; }],
    ['TS-007', r => { r.verification[0] = 'README.md'; }],
    ['TS-007', r => { r.verification[0] = r.verification[1]; }],
    ['TS-007', r => { r.delivery.push('fixture'); }],
    ['TS-007', r => { r.helpers = ['ts-refinement-133-01']; }],
    ['TS-007', r => { r.helpers = []; }],
    ['TS-012', r => { r.delivery = ['recipe']; r.verification.shift(); }],
    ['TS-012', r => { r.verification.pop(); }],
    ['TS-012', r => { r.delivery = ['fixture']; }],
    ['TS-133.02', r => { r.route = 'skill'; r.delivery = ['recipe']; r.verification = r.verification.slice(-1); }],
    ['TS-133.02', r => { r.verification = r.verification.filter(ref => !ref.endsWith('/review.mjs')); }],
    ['TS-214.01', r => { r.verification.shift(); }],
    ['TS-147.03', r => { r.helpers = ['ts-refinement-007-01']; }],
    ['TS-147.03', r => { delete r.helpers; }],
    ['TS-358', r => { r.verification = rows.find(row => row.id === 'TS-358.01').verification; }],
  ];
  for (const [id, change] of tests) {
    const candidate = structuredClone(rows);
    change(candidate.find(row => row.id === id));
    await fs.writeFile(registryPath, JSON.stringify(candidate));
    const result = validateRegistry({ root, registryPath });
    assert.ok(result.errors.some(message => message.includes(id)), `${id} accepted ${change}`);
  }
});

test('verification anchors must be nonempty and outside Markdown code fences', async t => {
  const root = await sample(t, []);
  const recipe = 'sample.md';
  await fs.writeFile(path.join(root, recipe), [
    '## Actual heading', '```md', '## Example only', '<a id="example"></a>', '```',
    '   ~~~~', '## Also hidden', '~~~', '## Still hidden', '~~~~', '<a id="real"></a>',
  ].join('\n'));
  for (const anchor of ['', 'example-only', 'example', 'also-hidden', 'still-hidden', 'actual-heading', 'real']) {
    const record = row({ route: 'skill', delivery: ['recipe'], verification: [recipe + '#' + anchor] });
    await fs.writeFile(path.join(root, 'docs/src/ast-grep/typescript/poor-routing.json'), JSON.stringify([record]));
    const result = validateRegistry({ root, expectations: { 'TS-A': record } });
    assert.equal(result.ok, ['actual-heading', 'real'].includes(anchor), anchor + result.errors.join('\n'));
  }
});

test('only a single passing test with the right source and stable ID satisfies an obligation', () => {
  const file = 'tests/contracts.test.mjs';
  const requirements = { 'TS-A': { tests: [{ file, id: 'inference' }] } };
  const data = { file: path.resolve(file), name: '[inference] type contract', details: { type: 'test' } };
  const pass = { type: 'test:pass', data };
  const check = events => executionErrors(events, { expectations: requirements });
  assert.deepEqual(check([pass]), []);
  for (const [events, outcome] of [
    [[], 'missing'], [[pass, pass], 'duplicated'],
    [[{ ...pass, data: { ...data, name: file } }], 'missing'],
    [[{ ...pass, data: { ...data, name: '[renamed] type contract' } }], 'missing'],
    [[{ ...pass, data: { ...data, file: path.resolve('other.test.mjs') } }], 'missing'],
    [[{ ...pass, data: { ...data, details: { type: 'suite' } } }], 'missing'],
    [[{ ...pass, data: { ...data, skip: true } }], 'skipped'],
    [[{ ...pass, data: { ...data, todo: 'pending' } }], 'TODO'],
    [[{ type: 'test:fail', data }], 'failed or cancelled'],
  ]) {
    assert.deepEqual(check(events), [`TS-A: required test ${file}#inference ${outcome}`]);
  }
});

test('the validation command refuses an empty, renamed, skipped, TODO, duplicate or failing contract test', async t => {
  const file = '.github/config/type-refinement/tests/contracts.test.mjs';
  const record = row({ verification: [file] });
  const root = await sample(t, [record]);
  const repo = path.resolve(import.meta.dirname, '../../../..');
  const scripts = path.join(root, 'scripts/type-refinement');
  await fs.mkdir(scripts, { recursive: true });
  await fs.symlink(path.join(repo, 'node_modules'), path.join(root, 'node_modules'), 'dir');
  for (const name of ['check.mjs', 'registry.mjs']) {
    await fs.copyFile(path.join(repo, 'scripts/type-refinement', name), path.join(scripts, name));
  }
  const policy = { 'TS-A': { ...record, tests: [{ file, id: 'contract' }] } };
  await fs.writeFile(path.join(scripts, 'obligations.mjs'), `export const obligations = ${JSON.stringify(policy)};`);
  const env = { ...process.env };
  delete env.NODE_TEST_CONTEXT;
  const valid = "test('[contract] exact type', () => {});";
  for (const [source, outcome] of [
    ['// empty', 'missing'], [valid.replace('contract', 'other'), 'missing'],
    [valid.replace('test(', 'test.skip('), 'skipped'], [valid.replace('test(', 'test.todo('), 'TODO'],
    [valid + valid, 'duplicated'], [valid.replace('{}', '{ throw Error() }'), 'failed or cancelled'],
    [valid, 'passed'],
  ]) {
    await fs.writeFile(path.join(root, file), "import test from 'node:test';\n" + source);
    const result = spawnSync(process.execPath, ['scripts/type-refinement/check.mjs'], { cwd: root, env, encoding: 'utf8' });
    assert.equal(result.status, outcome === 'passed' ? 0 : 1, result.stdout + result.stderr);
    if (outcome === 'passed') assert.match(result.stdout, /Validated 1 Poor AST-Grep/);
    else {
      assert.ok(result.stderr.includes(`TS-A: required test ${file}#contract ${outcome}`), result.stderr);
      assert.doesNotMatch(result.stdout, /Validated/);
    }
  }
});
