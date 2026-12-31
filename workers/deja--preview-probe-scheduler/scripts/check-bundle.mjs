import assert from 'node:assert/strict'
import { createHash } from 'node:crypto'
import { mkdir, readFile, writeFile } from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { build } from 'esbuild'

const workspace = fileURLToPath(new URL('../', import.meta.url))
const runtime = 'upstream/runtime'
const scheduler = `${runtime}/preview-probe-scheduler.mjs`
const lease = `${runtime}/branch-preview-fence.mjs`
const fence = `${runtime}/preview-fence.mjs`
const outputName = 'trusted-probeScheduler.mjs'
const options = {
  absWorkingDir: workspace,
  format: 'esm',
  platform: 'browser',
  target: 'es2022',
  conditions: ['workerd', 'worker', 'browser'],
  write: false,
  metafile: true,
  logLevel: 'silent',
}

// Preserve the controller's exact Scheduler export and keep the bundle in memory.
const bundledScheduler = await build({
  ...options,
  bundle: true,
  external: ['cloudflare:*', 'node:*'],
  stdin: {
    contents: `export { default } from ${JSON.stringify(path.join(workspace, scheduler))}`,
    resolveDir: workspace,
    sourcefile: outputName,
  },
  outfile: outputName,
})
assert.deepEqual(Object.keys(bundledScheduler.metafile.inputs).sort(), [outputName, lease, scheduler].sort())
assert.deepEqual(bundledScheduler.metafile.outputs[outputName].imports, [])
assert.equal(bundledScheduler.outputFiles.length, 1)

// The controller passes Fence directly to Wrangler with --no-bundle.
const directFence = await build({
  ...options,
  bundle: false,
  entryPoints: [fence],
  outfile: 'preview-fence.mjs',
})
assert.deepEqual(Object.keys(directFence.metafile.inputs), [fence])
assert.deepEqual(directFence.metafile.outputs['preview-fence.mjs'].imports, [])

const digest = data => createHash('sha256').update(data).digest('hex')
console.log(JSON.stringify({
  schedulerBundleSha256: digest(bundledScheduler.outputFiles[0].contents),
  fenceUnbundledSourceSha256: digest(await readFile(path.join(workspace, fence))),
}))

const dist = path.join(workspace, 'dist')
await mkdir(dist, { recursive: true })
await writeFile(path.join(dist, 'worker.mjs'), bundledScheduler.outputFiles[0].contents)
