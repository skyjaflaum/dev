import assert from 'node:assert/strict';
import { test } from 'node:test';
import { id, project, worker } from './project.mjs';

for (const ext of ['ts', 'tsx']) {
  test(ext + ' distinguishes enrolled ingress and direct discriminant initializers', t => {
    const p = project(t, true);
    const source = name => worker + '/src/' + name + '.' + ext;
    const ingress = {
      index: 'export default { async fetch(request: Request) { return (await request.json()) as Job } }',
      adapter: 'export async function decodeRequest(input: string, request: Request) { return (await request.json()) as Job }',
      module: 'function parsePayload(text: string) { return JSON.parse(text) as Job }',
      optional: 'export async function decodeRequest(request?: Request) { if (!request) return; return (await request.json()) as Job }',
      plain: 'function parsePayload(text: string) { return JSON.parse(text) }',
      indirect: 'export async function decodeRequest(request: Request) { const raw = await request.json(); return raw as Job }',
      validated: 'export async function decodeRequest(request: Request) { return schema.parse(await request.json()) }',
    };
    for (const [file, code] of Object.entries(ingress)) {
      p.write(source(file), code);
      p.write(source(file + '-off-path'), code);
    }
    p.write(source('jobs'), "const job = { kind: 'flush' }");
    p.write(source('shapes'), [
      "const grouped = ({ kind: 'flush' });",
      "const { kind } = { kind: 'flush' };",
      "const annotated: Job = { kind: 'flush' };",
      "const checked = { kind: 'flush' } satisfies Job;",
    ].join('\n'));
    assert.deepEqual(p.run('partial:scoped'), []);
    p.enroll([
      { rule: id('008-01'), files: Object.keys(ingress).map(source), severity: 'info' },
      { rule: id('021-01'), files: [source('jobs'), source('shapes')], severity: 'info' },
    ]);
    const hits = p.run('partial:scoped').map(hit => [hit.ruleId, hit.file, hit.text]);
    assert.deepEqual(hits.sort(), [
      [id('008-01', ext), source('index'), '(await request.json()) as Job'],
      [id('008-01', ext), source('adapter'), '(await request.json()) as Job'],
      [id('008-01', ext), source('module'), 'JSON.parse(text) as Job'],
      [id('021-01', ext), source('jobs'), "job = { kind: 'flush' }"],
    ].sort());
  });

  test(ext + ' distinguishes repeated written member order and direct assertion receivers', t => {
    const p = project(t);
    const source = name => worker + '/src/' + name + '.' + ext;
    const repeated = 'type B = { id: string; n: number }';
    p.write(source('exact'), 'type A = { id: string; n: number }; ' + repeated);
    p.write(source('reordered'), 'type A = { id: string; n: number }; type B = { n: number; id: string }');
    p.write(source('direct'), 'const direct = (value as any).name');
    p.write(source('alias'), 'const alias = value as any; const hidden = alias.name');
    for (const [key, filename, expected] of [
      [id('011-01', ext), 'exact', repeated],
      [id('133-03', ext), 'direct', '(value as any).name'],
    ]) {
      const hits = p.scan('--filter', '^' + key + '$', '--hint=' + key, worker);
      assert.deepEqual(hits.map(hit => [hit.file, hit.text]), [[source(filename), expected]]);
    }
  });
}
