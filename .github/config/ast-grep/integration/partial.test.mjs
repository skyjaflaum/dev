import assert from 'node:assert/strict';
import { cpSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { test } from 'node:test';
import { parse } from 'yaml';
import { config, enable, id, pkg, project, worker } from './project.mjs';

const manifest = JSON.parse(readFileSync(config + '/manifest.json', 'utf8'));
const partial = manifest.rules.filter(entry => entry.family === 'partial');
const physical = new Map(partial.flatMap(entry =>
  Object.entries(entry.variants).map(([lang, key]) => [key, { entry, lang }]),
));
const selected = mode => [...physical.keys()].filter(key => physical.get(key).entry.mode === mode);

function span(match, source) {
  const bytes = Buffer.from(source);
  const { start, end } = match.range.byteOffset;
  assert.ok(start >= 0 && end > start && end <= bytes.length, match.ruleId);
  assert.equal(bytes.subarray(start, end).toString(), match.text, match.ruleId);
}

function suite(key, lang) {
  return parse(readFileSync(config + '/tests/' + lang.toLowerCase() + '/' + key + '.yml', 'utf8'));
}

function firstSnapshot(key, code) {
  const path = config + '/tests/__snapshots__/' + key + '-snapshot.yml';
  const snapshot = parse(readFileSync(path, 'utf8'));
  const primary = snapshot.snapshots[code].labels.find(label => label.style === 'primary');
  assert.ok(primary, key);
  return { start: primary.start, end: primary.end };
}

function assertRange(hits, key, code) {
  const expected = firstSnapshot(key, code);
  assert.ok(hits.some(hit => {
    const { start, end } = hit.range.byteOffset;
    return start === expected.start && end === expected.end;
  }), key + ' primary label at ' + JSON.stringify(expected));
  for (const hit of hits) span(hit, code);
}

test('Partial commands select each general rule and apply its reviewed severity', t => {
  const { run, scan, write } = project(t, true);
  const inputs = new Map();
  for (const [key, { entry, lang }] of physical) {
    if (entry.mode === 'scoped') continue;
    const ext = lang === 'Tsx' ? 'tsx' : 'ts';
    const file = worker + '/src/' + key + '.' + ext;
    const code = suite(key, lang).invalid[0];
    inputs.set(key, { code, file });
    write(file, code);
  }
  assert.ok(scan(worker).every(hit => !physical.has(hit.ruleId)));
  assert.ok(run('lint').every(hit => !physical.has(hit.ruleId)));
  assert.ok(run('search').every(hit => !physical.has(hit.ruleId)));
  for (const [mode, command] of [['lint', 'partial'], ['search', 'partial:search']]) {
    const hits = run(command);
    for (const hit of hits) {
      const rule = physical.get(hit.ruleId)?.entry;
      assert.equal(rule?.mode, mode, hit.ruleId);
      assert.equal(hit.severity, rule.activationSeverity, hit.ruleId);
    }
    for (const key of selected(mode)) {
      const { code, file } = inputs.get(key);
      const found = hits.filter(hit => hit.ruleId === key && hit.file === file);
      assert.ok(found.length, key + ' did not match its application fixture');
      assertRange(found, key, code);
    }
  }
});

test('Partial commands respect excluded paths and empty projects', t => {
  const { run, write } = project(t, true);
  for (const command of ['partial', 'partial:search']) assert.deepEqual(run(command), []);
  const code = 'function transform(callback: Function) {}\ninterface Slots { [key: string]: number }';
  const exclusions = [
    'src/ignored.generated.ts', 'src/ignored.spec.tsx', 'src/ignored.d.ts',
    'dist/ignored.ts', 'generated/ignored.ts', 'tests/ignored.ts', 'fixtures/ignored.ts',
    'worktrees/inner/src/ignored.ts', 'node_modules/ignored.ts',
  ];
  for (const file of exclusions) write(worker + '/' + file, code);
  write('features/outside.ts', code);
  assert.deepEqual(run('partial'), []);
  assert.deepEqual(run('partial:search'), []);
  write(pkg + '/src/view.tsx', code + '\nconst View = <T,>(value: T) => <div />');
  assert.deepEqual(run('partial').map(hit => hit.ruleId), [id('010-02', 'tsx')]);
  assert.deepEqual(run('partial:search').map(hit => hit.ruleId), [id('326-01', 'tsx')]);
});

const examplePaths = {
  '008-01': 'workers/example--api/src/index.ts',
  '009-01': 'workers/example--api/src/index.ts',
  '021-01': 'workers/example--api/src/jobs.ts',
  '066-01': 'workers/example--api/src/options.ts',
  '096-01': 'workers/example--api/src/lookup.ts',
  '123-01': 'workers/example--api/src/domain.ts',
  '138-01': 'workers/example--api/src/api.ts',
  '147-02': 'workers/example--api/src/request-adapter.ts',
  '170-01': 'workers/example--api/src/public-api.ts',
  '220-01': 'workers/example--api/src/jobs.ts',
  '220-02': 'workers/example--api/src/jobs.ts',
  '220-03': 'workers/example--api/src/status.ts',
  '263-01': 'workers/example--api/src/public-api.ts',
  '266-01': 'workers/example--api/src/public-api.ts',
  '266-02': 'workers/example--api/src/public-api.ts',
  '272-01': 'workers/example--api/src/visitors.ts',
  '288-03': 'workers/example--api/src/registry.ts',
  '353-01': 'packages/example-browser/src/events.ts',
  '353-02': 'packages/example-browser/src/forms.ts',
  '370-05': 'workers/example--api/src/options.ts',
  '378-01': 'workers/example--api/src/legacy-adapter.ts',
  '386-01': 'workers/example--api/src/registry.ts',
  '396-01': 'workers/example--api/src/results.ts',
  '396-02': 'workers/example--api/src/results.ts',
  '399-01': 'workers/example--api/types/globals.d.ts',
};

test('Every scoped parser variant is off by default and scans only enrolled files', t => {
  const { run, scan, write } = project(t, true);
  assert.equal(selected('scoped').length, 49);
  for (const key of selected('scoped')) {
    const { entry, lang } = physical.get(key);
    const example = examplePaths[entry.id.slice('ts-refinement-'.length)];
    assert.ok(example, key);
    const file = lang === 'Tsx' ? example + 'x' : example;
    const outside = file.replace('/example', '/other');
    const code = suite(key, lang).invalid[0];
    write(file, code);
    write(outside, code);
    assert.ok(scan(file).every(hit => !physical.has(hit.ruleId)), key);
    const filter = '^' + key + '$';
    const override = '--' + entry.activationSeverity + '=' + key;
    const hits = scan('--filter', filter, override, file, outside);
    assert.ok(hits.length > 0, key + ' found nothing in ' + file);
    for (const hit of hits) {
      assert.equal(hit.file, file, key);
      assert.equal(hit.ruleId, key);
      assert.equal(hit.severity, entry.activationSeverity, key);
    }
    assertRange(hits, key, code);
  }
  for (const command of ['partial', 'partial:search']) {
    assert.ok(run(command).every(hit => physical.get(hit.ruleId).entry.mode !== 'scoped'));
  }
});

for (const ext of ['ts', 'tsx']) {
  test(ext + ' reports grouped direct-export mutable array parameters exactly once at hint severity', t => {
    const { root, scan, write } = project(t);
    const ruleId = id('312-01', ext);
    const parserLine = ext === 'tsx' ? '\nconst View = <p>{String(1)}</p>' : '';
    const fixtures = [
      ['grouped-default', 'export default ((function (ids: (((string[])))) {}))', 'ids: (((string[])))'],
      ['grouped-generator', 'export default (function* (items: (Array<string>)) {})', 'items: (Array<string>)'],
      ['grouped-named', 'export function named(values: (string[])) {}', 'values: (string[])'],
    ];
    const expected = [];
    for (const [name, code, parameter] of fixtures) {
      const file = worker + '/src/' + name + '.' + ext;
      const source = '// résumé before byte offsets\n' + code + parserLine;
      write(file, source);
      const at = source.indexOf(parameter);
      assert.ok(at >= 0 && at === source.lastIndexOf(parameter), parameter);
      expected.push([file, ruleId, Buffer.byteLength(source.slice(0, at)), Buffer.byteLength(source.slice(0, at + parameter.length)), parameter]);
      if (name === 'grouped-default') write(worker + '/src/excluded.test.' + ext, source);
    }
    write(worker + '/src/exclusions.' + ext, [
      'export default (function() { const nested = function(inner: string[]) {} })',
      'export default ((function*() { const nested = function*(inner: string[]) {} }))',
      'export function quiet(values: string[] | number[]) {}',
      'export function quiet(...values: string[]) {}',
      'export const arrow = (other: (string[])) => other.length',
      'export default (wrap(function(inner: string[]) {}))',
    ].join('\n') + parserLine);
    assert.deepEqual(scan(worker), []);
    const hits = scan('--filter', '^' + ruleId + '$', '--hint=' + ruleId, worker);
    assert.deepEqual(hits.map(hit => [hit.file, hit.ruleId, hit.range.byteOffset.start, hit.range.byteOffset.end, hit.text]).sort(), expected.sort());
    for (const hit of hits) {
      assert.equal(hit.severity, 'hint');
      span(hit, readFileSync(join(root, hit.file), 'utf8'));
    }
  });
  test(ext + ' reports exact Partial ranges across grouping, comments and statement boundaries', t => {
    const { write, scan } = project(t);
    const prefix = '// résumé\n' + (ext === 'tsx' ? 'const View = <T,>(v: T) => <p>{String(v)}</p>\n' : '');
    const expected = [];
    function fixture(name, lines, diagnostics) {
      const file = worker + '/src/' + name + '.' + ext;
      const source = prefix + lines.join('\n');
      write(file, source);
      for (const [suffix, text = lines.join('\n')] of diagnostics) {
        const at = source.indexOf(text);
        assert.ok(at >= 0 && at === source.lastIndexOf(text), text);
        const start = Buffer.byteLength(source.slice(0, at));
        expected.push([file, id(suffix, ext), start, start + Buffer.byteLength(text), text]);
      }
    }
    fixture('index', [
      'export default ({ async fetch(req: Request) {',
      '  const safe = (await (req.json())) as unknown',
      '  const other = (await (mock.json())) as Payload',
      '  return (await ((req.json()))) as Job',
      '} }) as ExportedHandler<Env>',
    ], [
      ['008-01', '(await ((req.json()))) as Job'],
      ['009-01'],
    ]);
    fixture('jobs', [
      'switch (job.kind) { default: assertNever(job) }',
      'switch (job.kind) { default: job satisfies never }',
      'switch (job.kind) { default: assertNever(other) }',
    ], [['220-01', 'switch (job.kind) { default: assertNever(other) }']]);
    fixture('options', [
      'function parseOptions(): (Array<Job | null>) { return [] }',
      'function normalizeOptions(): (Job | null) { return null }',
    ], [['066-01', 'function normalizeOptions(): (Job | null) { return null }']]);
    fixture('assertions', [
      'export const x = value as unknown as A as any as B;',
      'const y = raw as any as A as unknown as C;',
      'const z = decode(input as unknown as D) as unknown as E;',
      'const ignored = (sanitize(raw as any)).value;',
      'const result = ((raw as any)).value;',
      '((raw as any).run)();',
      '((globalThis as any)).hook = handler;',
      'function guard(x: unknown): x is Job { /* pending */ return true }',
    ], [
      ['142-01', 'value as unknown as A as any as B'],
      ['158-02', 'raw as any as A as unknown as C'],
      ['158-02', 'input as unknown as D'],
      ['158-02', 'decode(input as unknown as D) as unknown as E'],
      ['133-03', '((raw as any)).value'],
      ['153-01', '((globalThis as any)).hook = handler'],
      ['387-01', 'function guard(x: unknown): x is Job { /* pending */ return true }'],
    ]);
    fixture('locals', [
      'function inspect(obj: Dict, key: string, job: Job, prev = job.n++) {',
      '  class Cache { static { const skipped = [] } }',
      '  const seeded = [/* left */ 1 /* right */]',
      '  const out = [/* empty */]',
      '  for (const row of rows) { out.push(row.id) }',
      '  const item = {}',
      '  item.kind = "job"',
      '  delete (obj[ key ]);',
      '  (job.n)++;',
      '  return obj[key]',
      '}',
      'for (const k in data) { delete (data[k]) }',
      'for (const k in dict) { use(dict[k]) }',
      'for (const k of Object.keys(data)) { const v = data[k]\n  use(v) }',
      'function async() { return task.then(x => x) }',
      'async function run() { return task.then(x => encode(x)) }',
    ], [
      ['043-01', 'out = [/* empty */]'],
      ['048-01', 'for (const row of rows) { out.push(row.id) }'],
      ['029-01', 'item.kind = "job"'],
      ['158-03', 'delete (obj[ key ])'],
      ['158-03', '(job.n)++'],
      ['091-02', 'obj[key]'],
      ['225-01', 'for (const k in dict) { use(dict[k]) }'],
      ['225-02', 'for (const k of Object.keys(data)) { const v = data[k]\n  use(v) }'],
      ['051-01', 'return task.then(x => encode(x))'],
    ]);
    fixture('types', [
      'interface Single { a: | A; b: | B }',
      'interface Pair { left: A | B; right: C | D }',
      'type Tail<T> = T extends [unknown, ...infer R] ? | Tail<R> : never',
      'type Wrap<T> = T extends [infer H, ...infer R] ? H | Wrap<R> : never',
      'function pick<T>(): T; function pick(): unknown { throw Error() }',
    ], [
      ['085-01', 'left: A | B'],
      ['210-01', 'type Wrap<T> = T extends [infer H, ...infer R] ? H | Wrap<R> : never'],
      ['176-01', 'function pick<T>(): T;'],
    ]);
    const ids = [...new Set(expected.map(row => row[1]))];
    assert.equal(ids.length, 20);
    const hits = scan(...enable(ids), worker);
    assert.deepEqual(hits.map(h => [h.file, h.ruleId, h.range.byteOffset.start, h.range.byteOffset.end, h.text]).sort(), expected.sort());
  });

  test(ext + ' assigns exported double assertions and ordinary double assertions distinct ownership', t => {
    const { scan, write } = project(t);
    const file = worker + '/src/contracts.' + ext;
    const code = [
      'export const job = payload as unknown as Job;',
      'const other = payload as any as Task;',
      'export const sequence = raw as unknown as unknown as Contract;',
      'const checked = payload as Task;',
      'const literal = { kind: "job" } as const;',
    ].join('\n');
    write(file, code);
    const ids = ['142-01', '158-02'].map(key => id(key, ext));
    const filter = '^(' + ids.join('|') + ')$';
    const hits = scan('--filter', filter, ...ids.map(key => '--warning=' + key), file)
      .sort((a, b) => a.range.byteOffset.start - b.range.byteOffset.start);
    assert.deepEqual(hits.map(hit => [hit.ruleId, hit.text]), [
      [ids[0], 'payload as unknown as Job'],
      [ids[1], 'payload as any as Task'],
      [ids[0], 'raw as unknown as unknown as Contract'],
    ]);
    for (const hit of hits) {
      assert.equal(hit.range.byteOffset.start, code.indexOf(hit.text));
      span(hit, code);
    }
    const strong = scan(file);
    assert.deepEqual(strong.map(hit => [hit.ruleId, hit.text]), [[id('158-01', ext), 'any']]);
  });

  test(ext + ' correlates literal switches to later string parameters in the owning function', t => {
    const { scan, write } = project(t);
    const file = worker + '/src/dispatch.' + ext;
    const code = [
      'function render(token: string, mode: string) {',
      '  switch (mode) { case "a": return 1; default: return 3; case "b": return 2 }',
      '  function nested(mode: number) { switch (mode) { case "a": case "b": break } }',
      '  switch (token) { case "a": switch (mode) { case "b": break } }',
      '}',
    ].join('\n');
    write(file, code);
    const key = id('402-02', ext);
    const hits = scan('--filter', '^' + key + '$', '--info=' + key, file);
    assert.equal(hits.length, 1);
    span(hits[0], code);
    assert.match(hits[0].text, /case "a".*case "b"/s);
  });
}

test('every Partial policy persists across runs with isolated scopes and native parser variants', t => {
  const { write, run, enroll, npm } = project(t, true);
  const examples = JSON.parse(readFileSync(config + '/examples/enrollments.json', 'utf8')).enrollments;
  const policies = examples.filter(e => physical.has(e.rule));
  assert.equal(policies.length, 25);
  const expected = [];
  for (const policy of policies) {
    const { entry } = physical.get(policy.rule);
    assert.equal(policy.severity, entry.activationSeverity);
    // Move each example to its own project so examples with shared paths cannot mask each other.
    const move = file => file.replace(/^(workers|packages)\/[^/]+\//, '$1/' + entry.id + '/');
    policy.files = policy.files.map(move);
    for (const [lang, key] of Object.entries(entry.variants)) {
      const file = move(examplePaths[entry.id.slice('ts-refinement-'.length)]) + (lang === 'Tsx' ? 'x' : '');
      const code = suite(key, lang).invalid[0];
      write(file, code);
      write(file.replace(entry.id, 'unselected-' + entry.id), code);
      expected.push([key, file, policy.severity, firstSnapshot(key, code)]);
    }
  }
  assert.equal(expected.length, 49);
  assert.deepEqual(run('partial:scoped'), []);
  enroll(policies);
  assert.match(npm('enrollments:check'), /25 active entries/);
  for (const command of ['partial:scoped', 'partial']) {
    const hits = run(command).filter(h => command === 'partial:scoped' || selected('scoped').includes(h.ruleId));
    assert.deepEqual(hits.map(h => [h.ruleId, h.file, h.severity, h.range.byteOffset]).sort(), expected.sort());
    assert.ok(hits.every(h => !('replacement' in h)));
  }
  assert.deepEqual(run('lint:scoped'), []);
  for (const command of ['lint', 'partial:search', 'search']) {
    assert.ok(run(command).every(hit => !selected('scoped').includes(hit.ruleId)));
  }
  enroll([]);
  assert.deepEqual(run('partial:scoped'), []);
});

test('Partial enrollment overrides severity, preserves ignores and rejects conflicting assignments', t => {
  const { write, run, enroll, npm } = project(t, true);
  const policy = { rule: id('353-01'), files: [pkg + '/**/*.{ts,tsx}', pkg + '/src/events.ts'], severity: 'warning' };
  write('.gitignore', 'ignored/\n');
  for (const file of ['src/events.ts', 'src/events.d.ts', 'src/x.test.tsx', 'fixtures/view.tsx', 'generated/view.ts', 'ignored/view.ts']) {
    write(pkg + '/' + file, 'const button = event.target as HTMLButtonElement');
  }
  write(worker + '/types/globals.d.mts', 'import "other"');
  write(worker + '/types/ignored/globals.d.ts', 'import "other"');
  write(worker + '/src/registry.ts', 'const outcomes = {}');
  enroll([policy,
    { rule: id('399-01'), files: [worker + '/types/**/*.d.{ts,mts,cts}'], severity: 'hint' },
    { rule: id('231-01'), files: [worker + '/src/registry.ts'], severity: 'info' }]);
  assert.deepEqual(run('partial:scoped').map(h => [h.ruleId, h.file, h.severity]).sort(), [
    [id('353-01'), pkg + '/src/events.ts', 'warning'],
    [id('399-01'), worker + '/types/globals.d.mts', 'hint'],
  ]);
  assert.deepEqual(run('lint:scoped').map(h => h.ruleId), [id('231-01')]);
  enroll([policy, { ...policy, severity: 'hint' }]);
  assert.throws(() => npm('partial', '--json=compact'), error => {
    assert.match(error.stderr, /Duplicate enrollment/);
    assert.equal(error.stdout, '');
    return true;
  });
});

test('Partial validation rejects corrupted coverage, missing snapshots, and unsafe TSX projections', t => {
  const { npm, root, write } = project(t, true);
  const review = 'docs/src/ast-grep/typescript/review.json';
  const inventory = config + '/manifest.json';
  const source = config + '/rules/typescript/scoped/ts-refinement-008-01.yml';
  const snapshot = config + '/tests/__snapshots__/ts-refinement-008-01-snapshot.yml';
  const suitePath = config + '/tests/typescript/ts-refinement-008-01.yml';
  write(review, readFileSync(review, 'utf8'));
  cpSync(config + '/tests', join(root, config, 'tests'), { recursive: true });

  const badManifest = structuredClone(manifest);
  delete badManifest.coverage['TS-008'];
  write(inventory, JSON.stringify(badManifest));
  assert.throws(() => npm('check'), /Partial coverage must match reviewed Partial/);
  write(inventory, readFileSync(inventory, 'utf8'));

  write(snapshot, 'id: ts-refinement-008-01\nsnapshots: {}\n');
  assert.throws(() => npm('check'), /Stale snapshots for ts-refinement-008-01/);
  write(snapshot, readFileSync(snapshot, 'utf8'));

  write(source, 'id: ts-refinement-008-01\nlanguage: TypeScript\nrule:\n  all:\n    - kind: type_assertion\n');
  assert.throws(() => npm('sync'), /TSX projection found type_assertion outside an any arm/);
  write(source, readFileSync(source, 'utf8'));

  const doc = parse(readFileSync(suitePath, 'utf8'));
  doc.tsx = { omitInvalid: ['This fixture does not exist.'] };
  write(suitePath, JSON.stringify(doc));
  assert.throws(() => npm('sync'), /must name exactly one canonical invalid snippet/);
});

test('JSON assertion enrollment covers request ingress and preserves validation near misses', t => {
  const { scan, write } = project(t);
  const entry = worker + '/src/index.ts';
  const adapter = worker + '/src/request-adapter.ts';
  const source = [
    'export default { async fetch(http: Request) {',
    '  const job = (await http.json()) as Job;',
    '  const raw = await http.json() as Job;',
    '  const angle = <Job>await http.json();',
    '  const unknown = (await http.json()) as unknown;',
    '  const dec = decode(await http.json()) as Job;',
    '  const mock = (await request.json()) as Job;',
    '  const nested = async () => (await http.json()) as Job;',
    '  return new Response();',
    '} };',
  ].join('\n');
  const adapterSource = [
    'async function decode(request: Request, raw: string) {',
    '  const job = (await request.json()) as Job;',
    '  const parsed = JSON.parse(raw) as Job;',
    '  const schema = schema.parse(JSON.parse(raw)) as Job;',
    '}',
  ].join('\n');
  write(entry, source);
  write(adapter, adapterSource);
  const key = 'ts-refinement-008-01';
  const hits = scan('--filter', '^' + key + '$', '--warning=' + key, entry, adapter);
  const texts = file => hits.filter(hit => hit.file === file).map(hit => hit.text).sort();
  assert.deepEqual(texts(entry), ['(await http.json()) as Job', '<Job>await http.json()', 'http.json() as Job']);
  assert.deepEqual(texts(adapter), ['(await request.json()) as Job', 'JSON.parse(raw) as Job']);
});

test('Parameter write inventory identifies each write in its owning callable', t => {
  const { scan, write } = project(t);
  const file = worker + '/src/mutate.tsx';
  const source = [
    'function apply(options: Options, job: Job) {',
    '  job.state = "new";',
    '  job.attempts++;',
    '  delete job.retry;',
    '  const copy = { ...job }; copy.state = "new";',
    '  const nested = () => { job.attempts++ };',
    '  const view = <T,>(value: T) => <span>{String(value)}</span>;',
    '}',
  ].join('\n');
  write(file, source);
  const key = id('158-03', 'tsx');
  const hits = scan('--filter', '^' + key + '$', '--warning=' + key, file);
  assert.deepEqual(hits.map(hit => hit.text).sort(), ['delete job.retry', 'job.attempts++', 'job.state = "new"']);
  for (const hit of hits) span(hit, source);
});

test('The constructor advisory distinguishes runtime boxing from wrapper types', t => {
  const { run, write } = project(t, true);
  for (const ext of ['mts', 'cts', 'tsx']) {
    write(worker + '/src/boxing.' + ext, [
      'const boxed = new Boolean(flag);',
      'const converted = Boolean(flag);',
      'const key = Symbol("key");',
      'const count = BigInt(3);',
      'type Legacy = String;',
    ].join('\n'));
  }
  const partialHits = run('partial').sort((a, b) => a.file.localeCompare(b.file));
  const strongHits = run('lint').sort((a, b) => a.file.localeCompare(b.file));
  assert.deepEqual(partialHits.map(hit => [hit.ruleId, hit.text]), [
    [id('294', 'cts'), 'new Boolean(flag)'],
    [id('294', 'mts'), 'new Boolean(flag)'],
    [id('294', 'tsx'), 'new Boolean(flag)'],
  ]);
  assert.deepEqual(strongHits.map(hit => [hit.ruleId, hit.text]), [
    [id('294-01', 'cts'), 'String'],
    [id('294-01', 'mts'), 'String'],
    [id('294-01', 'tsx'), 'String'],
  ]);
});

test('An overload pair is selectable through its advisory and its broader inventory', t => {
  const { run, write } = project(t, true);
  const pair = [
    'function size(value: string): number;',
    'function size(value: number): number;',
    'function size(value: string | number) { return String(value).length }',
  ].join('\n');
  write(worker + '/src/sizes.ts', pair);
  for (const [command, key, signature] of [
    ['partial', '393-01', 'function size(value: number)'],
    ['partial:search', '183-01', 'function size(value: string)'],
  ]) {
    const hits = run(command).filter(hit => hit.ruleId === id(key, 'ts'));
    assert.equal(hits.length, 1, key);
    span(hits[0], pair);
    assert.equal(hits[0].range.byteOffset.start, pair.indexOf(signature));
  }
});
