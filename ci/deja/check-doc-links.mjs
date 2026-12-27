// Modified by Skyaflaum on 2026-12-27 for explicit checkout and output roots.
// See README.md and the adjacent license notices.
import fs from 'node:fs'
import path from 'node:path'

const [sourceRoot, builtRoot] = process.argv.slice(2)
if (process.argv.length !== 4) {
  console.error('Usage: node ci/deja/check-doc-links.mjs <source-checkout> <built-docs>')
  process.exit(2)
}

const root = path.resolve(sourceRoot)
const dist = path.resolve(builtRoot)
const guidesDir = path.join(root, 'docs', 'src')
const isFile = (file) => fs.statSync(file, { throwIfNoEntry: false })?.isFile()
const isDirectory = (directory) => fs.statSync(directory, { throwIfNoEntry: false })?.isDirectory()

if (!isDirectory(dist) || !isDirectory(guidesDir)) {
  console.error('The guide source or built documentation directory is missing.')
  process.exit(1)
}

function* walk(dir) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    if (entry.name === 'node_modules' || entry.name === 'dist' || entry.name.startsWith('.')) continue
    const full = path.join(dir, entry.name)
    if (entry.isDirectory()) yield* walk(full)
    else if (entry.isFile()) yield full
  }
}

const guideFiles = [...walk(guidesDir)].filter((file) => file.endsWith('.md'))
if (!guideFiles.length) {
  console.error('No documentation guides found.')
  process.exit(1)
}
const consumers = ['apps', 'packages'].map((dir) => path.join(root, dir)).filter(isDirectory)
const files = [
  ...guideFiles,
  ...consumers.flatMap((dir) => [...walk(dir)].filter((file) => /\.(ts|tsx)$/.test(file))),
]

const pageExists = (urlPath) => {
  let clean
  try {
    clean = decodeURIComponent(urlPath.split(/[?#]/)[0])
  } catch {
    return false
  }
  const target = path.resolve(dist, `.${clean}`)
  const relative = path.relative(dist, target)
  if (relative === '..' || relative.startsWith(`..${path.sep}`) || path.isAbsolute(relative)) return false
  if (clean.endsWith('/')) return isFile(path.join(target, 'index.html'))
  return isFile(target) || isFile(`${target}.html`) || isFile(path.join(target, 'index.html'))
}

const problems = []
const siteLink = /https:\/\/docs\.betterstatuspage\.dev(?![A-Za-z0-9.:-])(\/[^\s)"'`<>\]\\]*)?/g
const guideLink = /\]\(([A-Za-z0-9_-]+\.md)(?:#[^)]*)?\)/g
for (const file of files) {
  const text = fs.readFileSync(file, 'utf8')
  const rel = path.relative(root, file).split(path.sep).join('/')
  for (const match of text.matchAll(siteLink)) {
    const urlPath = match[1] ?? '/'
    // A template such as `<slug>` or a `${...}` interpolation is not a link.
    if (/[<${]/.test(urlPath)) continue
    if (!pageExists(urlPath)) problems.push(`${rel}: ${match[0]} has no page in the built site`)
  }
  if (path.dirname(file) === guidesDir && file.endsWith('.md')) {
    for (const match of text.matchAll(guideLink)) {
      if (!guideFiles.includes(path.join(guidesDir, match[1]))) problems.push(`${rel}: link to ${match[1]}, which is not a guide in docs/src/`)
    }
  }
}

if (problems.length) {
  console.error(`${problems.length} broken documentation link(s):\n${problems.map((p) => `  ${p}`).join('\n')}`)
  process.exit(1)
}
console.log(`Documentation links are fine (${files.length} files checked).`)
