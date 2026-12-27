import assert from 'node:assert/strict'
import { spawnSync } from 'node:child_process'
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { dirname, join } from 'node:path'
import { test } from 'node:test'
import { fileURLToPath } from 'node:url'

const checker = fileURLToPath(new URL('./check-doc-links.mjs', import.meta.url))

function withFixture(t) {
  const root = mkdtempSync(join(tmpdir(), 'deja-doc-links-'))
  t.after(() => rmSync(root, { recursive: true, force: true }))
  const write = (file, contents) => {
    const destination = join(root, file)
    mkdirSync(dirname(destination), { recursive: true })
    writeFileSync(destination, contents)
  }
  const run = (output = 'built') => spawnSync(process.execPath, [checker, root, join(root, output)], {
    encoding: 'utf8',
  })
  write('docs/src/index.md', '[Guide](guide.md)\n')
  write('docs/src/guide.md', '[Home](https://docs.betterstatuspage.dev/)\n')
  write('apps/status/ui.ts', 'export const docs = "https://docs.betterstatuspage.dev/guide/?source=app#setup"\n')
  write('built/index.html', '<h1>Docs</h1>')
  write('built/guide/index.html', '<h1 id="setup">Guide</h1>')
  return { run, write }
}

test('source guides and application links resolve in the output', (t) => {
  const { run } = withFixture(t)
  const result = run()
  assert.equal(result.status, 0, result.stderr)
  assert.match(result.stdout, /3 files checked/)
})

test('missing page and missing guide both fail with their source file', (t) => {
  const { run, write } = withFixture(t)
  write('docs/src/index.md', '[Guide](missing.md)\n')
  write('apps/status/ui.ts', 'export const docs = "https://docs.betterstatuspage.dev/missing/"\n')
  const result = run()
  assert.equal(result.status, 1, result.stderr)
  assert.match(result.stderr, /docs\/src\/index\.md: link to missing\.md/)
  assert.match(result.stderr, /apps\/status\/ui\.ts: .*\/missing\/ has no page/)
})

test('missing build output fails', (t) => {
  const { run } = withFixture(t)
  const result = run('missing')
  assert.equal(result.status, 1, result.stderr)
  assert.match(result.stderr, /built documentation directory is missing/)
})
