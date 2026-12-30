import assert from 'node:assert/strict';
import { test } from 'node:test';
import { id, project, worker } from './project.mjs';

for (const ext of ['ts', 'tsx']) {
  test(ext + ' applies the enrolled JSON and fallback declaration boundaries', t => {
    const p = project(t, true);
    const body = worker + '/src/request-adapter.' + ext;
    const status = worker + '/src/status.' + ext;
    const bodySource = [
      'const payload: any = await request.json(); export { payload }',
      'export const directBody: any = await request.json();',
      'let mutableBody: any = await request.json();',
      'const groupedBody: any = await (request.json());',
      'const optionalBody: any = await request.json?.();',
      'const checkedBody: unknown = await request.json();',
    ].join('\n');
    const statusSource = [
      'export function status(ok: boolean) { if (ok) { return 200; } return 503; }',
      'export function extra(ok: boolean, other: boolean) { if (ok) { return 200; } if (other) { return 400; } return 503; }',
      'function local(ok: boolean) { if (ok) { return 200; } return 503; }',
      'export function isText(value: unknown): value is string { if (typeof value === "string") { return true; } return false; }',
    ].join('\n');
    p.write(body, bodySource);
    p.write(status, statusSource);
    p.write(worker + '/src/unenrolled-adapter.' + ext, bodySource);
    p.write(worker + '/src/unenrolled-status.' + ext, statusSource);
    assert.deepEqual(p.run('partial:scoped'), []);
    p.enroll([
      { rule: id('147-02'), files: [body], severity: 'hint' },
      { rule: id('220-03'), files: [status], severity: 'info' },
    ]);
    const hits = p.run('partial:scoped');
    assert.deepEqual(hits.map(hit => [hit.ruleId, hit.file, hit.text, hit.severity]).sort(), [
      [id('147-02', ext), body, 'payload: any = await request.json()', 'hint'],
      [id('220-03', ext), status, 'function status(ok: boolean) { if (ok) { return 200; } return 503; }', 'info'],
    ].sort());
    for (const hit of hits) {
      const { start, end } = hit.range.byteOffset;
      assert.equal(Buffer.from(hit.file === body ? bodySource : statusSource).subarray(start, end).toString(), hit.text);
    }
  });

  test(ext + ' reports the full grouped direct parameter operations', t => {
    const p = project(t);
    const key = id('158-03', ext);
    const file = worker + '/src/parameter-writes.' + ext;
    const source = [
      'function f(item: Item) { (item).n = 1; (item).n++; delete (item).n; }',
      'function quiet(item: Item) { item.child.n++; const alias = item; alias.n = 1; function later() { delete item.n; } }',
    ].join('\n');
    p.write(file, source);
    const matches = p.scan('--filter', '^'+key+'$', '--hint='+key, file);
    assert.deepEqual(matches.map(hit => hit.text), ['(item).n = 1', '(item).n++', 'delete (item).n']);
    for (const hit of matches) {
      const { start, end } = hit.range.byteOffset;
      assert.equal(Buffer.from(source).subarray(start, end).toString(), hit.text);
    }
  });
}
