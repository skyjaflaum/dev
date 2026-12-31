import assert from 'node:assert/strict';
import { test } from 'node:test';
import { id, pkg, project } from './project.mjs';

test('typeof null compares native ignore anchors with configured TypeScript and TSX ranges', t => {
  const { write, scan, run } = project(t, true);
  const forward = 'typeof x! === "null"';
  const reverse = '"null" === typeof x!';
  const unrelated = 'typeof unrelated === "null"';
  const prefix = 'ok &&\n';
  const cases = new Map();
  for (const [ext, other] of [['ts', 'tsx'], ['tsx', 'ts']]) {
    const ignore = "// ast-grep-ignore: " + id('403-01', ext) + "\n";
    const wrong = "// ast-grep-ignore: " + id('403-01', other) + "\n";
    const casesForParser = [
      ['forward', prefix + forward, prefix + forward, forward],
      ['forward-earlier', ignore + prefix + forward, null, null],
      ['forward-visible', prefix + ignore + forward, prefix + ignore + forward, null],
      ['forward-wrong', prefix + wrong + forward, prefix + wrong + forward, forward],
      ['reverse-earlier', ignore + prefix + reverse, reverse.slice(0, -1), reverse],
      ['reverse-visible', prefix + ignore + reverse, null, null],
    ];
    for (const [name, comparison, raw, configured] of casesForParser) {
      const file = "ignore-" + name + "." + ext;
      const source = comparison + ";\n\n" + unrelated + ";\n";
      write(pkg + "/src/" + file, source);
      cases.set(file, { source, raw, configured, ruleId: id('403-01', ext) });
    }
  }
  const filter = "^(" + id('403-01', 'ts') + "|" + id('403-01', 'tsx') + ")$";
  const results = [
    ['raw', scan('--filter', filter)],
    ['configured', run('lint')],
  ];
  for (const [layer, hits] of results) {
    for (const [file, entry] of cases) {
      const selected = hits.filter(hit => hit.file.endsWith("/" + file) && hit.ruleId === entry.ruleId)
        .map(hit => [hit.text, hit.range.byteOffset.start, hit.range.byteOffset.end])
        .sort((left, right) => left[1] - right[1]);
      const expected = [entry[layer], unrelated].filter(Boolean).map(match => {
        const start = entry.source.indexOf(match);
        return [match, start, start + match.length];
      });
      assert.deepEqual(selected, expected, layer + " " + file);
    }
  }
});
