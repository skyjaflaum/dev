import fs from 'node:fs';
import path from 'node:path';
import { obligations } from './obligations.mjs';

const routes = new Set(['compiler', 'project', 'skill', 'compiler+project']);
const deliveries = new Set(['fixture', 'advisory', 'existing', 'recipe']);

function poorIds(root) {
  const review = JSON.parse(fs.readFileSync(path.join(root, 'docs/src/ast-grep/typescript/review.json'), 'utf8'));
  return review.assessments.filter(row => row.category === 'Poor AST-Grep').map(row => row.id).sort();
}

function anchors(content) {
  const found = new Set();
  let fence;
  for (const line of content.split(/\r?\n/)) {
    const delimiter = line.match(/^ {0,3}(`{3,}|~{3,})(.*)$/);
    if (fence) {
      if (delimiter?.[1].startsWith(fence) && !delimiter[2].trim()) fence = undefined;
      continue;
    }
    if (delimiter) { fence = delimiter[1]; continue; }
    for (const match of line.matchAll(/<a\s+id=["']([^"']+)["']/gi)) found.add(match[1]);
    const heading = line.match(/^ {0,3}#{1,6}\s+(.+?)\s*#*$/);
    if (heading) found.add(heading[1].toLowerCase().replace(/[^\p{L}\p{N}\s-]/gu, '').trim().replace(/\s+/g, '-'));
  }
  return found;
}

function compareDecision(row, expected, errors) {
  if (row.route !== expected.route) errors.push(`${row.id}: expected route ${expected.route}`);
  for (const field of ['delivery', 'verification', 'helpers']) {
    const actual = field === 'helpers' && row.helpers === undefined ? [] : row[field];
    const required = expected[field] ?? [];
    if (!Array.isArray(actual) || actual.length !== required.length ||
        new Set(actual).size !== actual.length || required.some(value => !actual.includes(value))) {
      errors.push(`${row.id}: expected unique ${field} entries [${required.join(', ')}]`);
    }
  }
}

export function validateRegistry({
  root = process.cwd(), registryPath = 'docs/src/ast-grep/typescript/poor-routing.json', expectations = obligations,
} = {}) {
  const fullRoot = fs.realpathSync(path.resolve(root));
  const registryFile = path.resolve(fullRoot, registryPath);
  const errors = [];
  let rows;
  try { rows = JSON.parse(fs.readFileSync(registryFile, 'utf8')); }
  catch (error) { return { ok: false, errors: [`Cannot read registry ${registryPath}: ${error.message}`] }; }
  if (!Array.isArray(rows)) return { ok: false, errors: ['Registry must be a flat JSON array'] };
  const byId = new Map();
  for (const row of rows) {
    if (!row || typeof row.id !== 'string' || byId.has(row.id)) { errors.push(`Invalid or duplicate registry id: ${row?.id ?? '<missing>'}`); continue; }
    byId.set(row.id, row);
    if (Object.hasOwn(expectations, row.id)) compareDecision(row, expectations[row.id], errors);
    else errors.push(`${row.id}: missing independent assessment expectations`);
    if (!routes.has(row.route)) errors.push(`${row.id}: invalid route ${row.route}`);
    if (!Array.isArray(row.delivery) || !row.delivery.length || row.delivery.some(value => !deliveries.has(value))) errors.push(`${row.id}: invalid delivery`);
    if (typeof row.limitation !== 'string' || !row.limitation.trim()) errors.push(`${row.id}: limitation is required`);
    if (!Array.isArray(row.verification) || !row.verification.length) errors.push(`${row.id}: verification references are required`);
    for (const ref of Array.isArray(row.verification) ? row.verification : []) {
      if (typeof ref !== 'string') { errors.push(`${row.id}: verification references must be strings`); continue; }
      if (ref.split('#').length > 2) { errors.push(`${row.id}: invalid verification reference ${ref}`); continue; }
      const [relative, anchor] = ref.split('#', 2);
      if (anchor !== undefined && !anchor.trim()) { errors.push(`${row.id}: empty verification anchor ${ref}`); continue; }
      if (!relative || path.isAbsolute(relative) || relative.split(/[\\/]/).includes('..')) { errors.push(`${row.id}: unsafe verification path ${ref}`); continue; }
      const target = path.resolve(fullRoot, relative);
      if (!fs.existsSync(target) || !fs.statSync(target).isFile()) { errors.push(`${row.id}: missing verification target ${ref}`); continue; }
      const actualTarget = fs.realpathSync(target);
      if (actualTarget !== fullRoot && !actualTarget.startsWith(`${fullRoot}${path.sep}`)) { errors.push(`${row.id}: verification target escapes repository ${ref}`); continue; }
      if (anchor) {
        const ids = anchors(fs.readFileSync(actualTarget, 'utf8'));
        if (!ids.has(anchor)) errors.push(`${row.id}: missing verification anchor ${ref}`);
      }
    }
  }
  const expected = poorIds(fullRoot);
  for (const id of Object.keys(expectations)) if (!expected.includes(id)) errors.push(`Unexpected assessment expectation ${id}`);
  for (const id of expected) if (!byId.has(id)) errors.push(`Missing Poor AST-Grep assessment ${id}`);
  for (const id of byId.keys()) if (!expected.includes(id)) errors.push(`Unexpected assessment ${id}`);
  const manifest = JSON.parse(fs.readFileSync(path.join(fullRoot, '.github/config/ast-grep/manifest.json'), 'utf8'));
  const helperIds = new Set(manifest.rules.map(item => item.id));
  for (const row of rows) {
    if (!row || typeof row !== 'object') continue;
    if (row.helpers !== undefined && !Array.isArray(row.helpers)) { errors.push(`${row.id}: helpers must be an array`); continue; }
    for (const helper of row.helpers ?? []) if (!helperIds.has(helper)) errors.push(`${row.id}: unknown helper ${helper}`);
  }
  return { ok: errors.length === 0, errors, count: byId.size };
}

// Only real, named tests count. Node can emit a passing file event for an empty module.
export function executionErrors(events, { root = process.cwd(), expectations = obligations } = {}) {
  const results = new Map();
  for (const { type, data } of events) {
    const id = /^\[([\w-]+)\] /.exec(data.name)?.[1];
    if (!id || !data.file || data.details?.type !== 'test') continue;
    const key = path.relative(root, data.file).split(path.sep).join('/') + '#' + id;
    const outcome = data.skip !== undefined ? 'skipped' : data.todo !== undefined ? 'TODO'
      : type === 'test:pass' ? 'passed' : 'failed or cancelled';
    results.set(key, results.has(key) ? 'duplicated' : outcome);
  }
  const errors = [];
  for (const [assessment, { tests }] of Object.entries(expectations)) {
    for (const { file, id } of tests) {
      const key = file + '#' + id;
      const outcome = results.get(key) ?? 'missing';
      if (outcome !== 'passed') errors.push(`${assessment}: required test ${key} ${outcome}`);
    }
  }
  return errors;
}
