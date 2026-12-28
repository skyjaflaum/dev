import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';

const root = fs.realpathSync(path.resolve(import.meta.dirname, '../..'));
const baseline = '5.9.3';
const sourceExtension = /\.(?:ts|tsx|mts|cts)$/i;
const excluded = /(?:^|\/)(?:node_modules|dist|build|coverage|\.wrangler|\.git|\.agents|worktrees|generated|__generated__|test|tests|__tests__|fixtures|__fixtures__|type-tests)(?:\/|$)|\.(?:test|spec|test-d|fixture|generated|gen)\.[^/]+$/i;

function inside(parent, file) {
  const relative = path.relative(parent, file);
  return relative !== '' && relative !== '..' && !relative.startsWith(`..${path.sep}`) && !path.isAbsolute(relative);
}

function relativePath(parent, file) {
  return path.relative(parent, file).split(path.sep).join('/');
}

function compilerFor(project) {
  const require = createRequire(project);
  const manifest = fs.realpathSync(require.resolve('typescript/package.json'));
  const packageRoot = path.dirname(manifest);
  const lock = JSON.parse(fs.readFileSync(path.join(root, 'package-lock.json'), 'utf8'));
  const { version } = JSON.parse(fs.readFileSync(manifest, 'utf8'));
  const locked = lock.packages?.[relativePath(root, packageRoot)]?.version;
  const entry = fs.realpathSync(require.resolve('typescript'));
  if (!inside(root, packageRoot) || !inside(packageRoot, entry) || locked !== baseline || version !== baseline) {
    throw new Error(`Workspace TypeScript must resolve to the locked ${baseline} installation.`);
  }
  const compiler = require(entry);
  if (compiler.version !== baseline) throw new Error(`Workspace TypeScript API must be ${baseline}, found ${compiler.version}.`);
  return compiler;
}

function diagnosticText(ts, diagnostic) {
  const message = `TS${diagnostic.code} ${ts.flattenDiagnosticMessageText(diagnostic.messageText, '\n')}`;
  if (!diagnostic.file || diagnostic.start === undefined) return message;
  const { line, character } = diagnostic.file.getLineAndCharacterOfPosition(diagnostic.start);
  return `${relativePath(root, diagnostic.file.fileName)}:${line + 1}:${character + 1} ${message}`;
}

function readProject(ts, project, readFile) {
  const { config, error } = ts.readConfigFile(project, readFile);
  if (error) throw new Error(diagnosticText(ts, error));
  const projectKeys = ['compilerOptions', 'extends', 'files', 'include', 'exclude', 'references'];
  if (path.basename(project).toLowerCase() === 'package.json' || !config || typeof config !== 'object' || Array.isArray(config) ||
      !projectKeys.some(key => Object.hasOwn(config, key))) {
    throw new Error(`Expected a TypeScript project config with compiler options, inheritance or inputs: ${relativePath(root, project)}`);
  }
  const parsed = ts.parseJsonConfigFileContent(config, { ...ts.sys, readFile }, path.dirname(project), undefined, project);
  if (parsed.errors.length) throw new Error(parsed.errors.map(diagnostic => diagnosticText(ts, diagnostic)).join('\n'));
  if (parsed.projectReferences?.length || parsed.options.noCheck) throw new Error('Project references and noCheck are unsupported.');
  return parsed;
}

export function eligibleSources(program, workspace) {
  const sources = new Map();
  for (const source of program.getSourceFiles()) {
    const { fileName } = source;
    if (source.isDeclarationFile || !sourceExtension.test(fileName) || !inside(workspace, fileName) || excluded.test(relativePath(workspace, fileName))) continue;
    const actual = fs.realpathSync(fileName);
    if (inside(workspace, actual) && sourceExtension.test(actual) && !/\.d\.(?:ts|mts|cts)$/i.test(actual) &&
        !excluded.test(relativePath(workspace, actual)) && !sources.has(actual)) sources.set(actual, source);
  }
  return [...sources.values()];
}

/** Load one leaf workspace TypeScript project with the review CLI's locked compiler and scope checks. */
export function loadProject(input, { trackRead } = {}) {
  if (!input || !fs.existsSync(input)) throw new Error(`Missing project configuration: ${input}`);
  const project = fs.realpathSync(input);
  const [category, name, child] = path.relative(root, project).split(path.sep);
  if (!['workers', 'packages'].includes(category) || !child || path.extname(project) !== '.json') {
    throw new Error('Select one project config under workers/<name> or packages/<name>.');
  }
  const workspace = path.join(root, category, name);
  if (!fs.existsSync(path.join(workspace, 'package.json'))) throw new Error('The selected project must belong to a workspace package with package.json.');
  const ts = compilerFor(project);
  const readFile = trackRead ? file => trackRead(file, ts.sys.readFile) : ts.sys.readFile;
  const { fileNames, options } = readProject(ts, project, readFile);
  const host = ts.createCompilerHost(options);
  host.readFile = readFile;
  const program = ts.createProgram({ rootNames: fileNames, options, host });
  const diagnostics = ts.getPreEmitDiagnostics(program);
  if (diagnostics.length) throw new Error(diagnostics.map(diagnostic => diagnosticText(ts, diagnostic)).join('\n'));
  const sources = eligibleSources(program, workspace);
  const libraryRoot = path.dirname(ts.getDefaultLibFilePath(options));
  return { ts, program, checker: program.getTypeChecker(), workspace, project, libraryRoot, sources };
}

export function projectRelative(file) {
  return relativePath(root, file);
}
