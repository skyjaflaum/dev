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

function readProject(ts, project) {
  const { config, error } = ts.readConfigFile(project, ts.sys.readFile);
  if (error) throw new Error(diagnosticText(ts, error));
  // TypeScript otherwise treats arbitrary JSON as a config with implicit include-all defaults.
  const projectKeys = ['compilerOptions', 'extends', 'files', 'include', 'exclude', 'references'];
  if (path.basename(project).toLowerCase() === 'package.json' ||
      !config || typeof config !== 'object' || Array.isArray(config) ||
      !projectKeys.some(key => Object.hasOwn(config, key))) {
    throw new Error(`Expected a TypeScript project config with compiler options, inheritance or inputs: ${relativePath(root, project)}`);
  }
  const parsed = ts.parseJsonConfigFileContent(config, ts.sys, path.dirname(project), undefined, project);
  if (parsed.errors.length) throw new Error(parsed.errors.map(diagnostic => diagnosticText(ts, diagnostic)).join('\n'));
  if (parsed.projectReferences?.length || parsed.options.noCheck) {
    throw new Error('Project references and noCheck are unsupported.');
  }
  return parsed;
}

function writtenAny(ts, type) {
  if (!type) return false;
  if (type.kind === ts.SyntaxKind.AnyKeyword) return true;
  return ts.forEachChild(type, child => writtenAny(ts, child) || undefined) ?? false;
}

function nativePromiseArgument(ts, program, checker, type, libraryRoot) {
  if (!(type.objectFlags & ts.ObjectFlags.Reference)) return undefined;
  const symbol = type.target?.getSymbol();
  if (symbol?.getName() !== 'Promise') return undefined;
  const isNative = symbol.declarations?.some(declaration => {
    const file = declaration.getSourceFile();
    return program.isSourceFileDefaultLibrary(file) && path.dirname(file.fileName) === libraryRoot;
  });
  return isNative ? checker.getTypeArguments(type)[0] : undefined;
}

function checkReturns(ts, program, source, libraryRoot) {
  const checker = program.getTypeChecker();
  // Permissive indexed access can produce a distinct compiler intrinsic carrying the Any flag.
  const isAny = type => Boolean(type?.flags & ts.TypeFlags.Any);
  const findings = [];

  function check(node) {
    if (!node.body || checker.isImplementationOfOverload(node) || writtenAny(ts, node.type)) return;
    const signature = checker.getSignatureFromDeclaration(node);
    if (!signature) return;
    const resolved = checker.getReturnTypeOfSignature(signature);
    if (!isAny(resolved) && !isAny(nativePromiseArgument(ts, program, checker, resolved, libraryRoot))) return;
    const { line, character } = source.getLineAndCharacterOfPosition((node.name ?? node).getStart(source));
    findings.push(`${relativePath(root, source.fileName)}:${line + 1}:${character + 1} TS-133.02`);
  }

  function visit(node) {
    if (ts.isFunctionDeclaration(node) || ts.isFunctionExpression(node) || ts.isArrowFunction(node) || ts.isMethodDeclaration(node)) {
      check(node);
    }
    ts.forEachChild(node, visit);
  }

  visit(source);
  return findings;
}

function eligibleSources(program, workspace) {
  const sources = new Map();
  for (const source of program.getSourceFiles()) {
    const { fileName } = source;
    if (source.isDeclarationFile || !sourceExtension.test(fileName) || !inside(workspace, fileName)
      || excluded.test(relativePath(workspace, fileName))) continue;
    const actual = fs.realpathSync(fileName);
    if (inside(workspace, actual) && sourceExtension.test(actual) && !/\.d\.(?:ts|mts|cts)$/i.test(actual)
      && !excluded.test(relativePath(workspace, actual)) && !sources.has(actual)) {
      sources.set(actual, source);
    }
  }
  return [...sources.values()];
}

function main() {
  const [flag, input, ...extra] = process.argv.slice(2);
  if (flag !== '--project' || !input || extra.length) {
    throw new Error('Usage: npm run type-refinement:review -- --project <tsconfig>');
  }
  if (!fs.existsSync(input)) throw new Error(`Missing project configuration: ${input}`);
  const project = fs.realpathSync(input);
  const [category, name, child] = path.relative(root, project).split(path.sep);
  if (!['workers', 'packages'].includes(category) || !child || path.extname(project) !== '.json') {
    throw new Error('Select one project config under workers/<name> or packages/<name>.');
  }
  const workspace = path.join(root, category, name);
  if (!fs.existsSync(path.join(workspace, 'package.json'))) {
    throw new Error('The selected project must belong to a workspace package with package.json.');
  }

  const ts = compilerFor(project);
  const { fileNames, options } = readProject(ts, project);
  const program = ts.createProgram({ rootNames: fileNames, options });
  const diagnostics = ts.getPreEmitDiagnostics(program);
  if (diagnostics.length) throw new Error(diagnostics.map(diagnostic => diagnosticText(ts, diagnostic)).join('\n'));
  const sources = eligibleSources(program, workspace);
  const libraryRoot = path.dirname(ts.getDefaultLibFilePath(options));
  const findings = sources.flatMap(source => checkReturns(ts, program, source, libraryRoot));

  console.log(`Eligible authored sources: ${sources.length}`);
  for (const finding of findings) console.log(finding);
  if (!findings.length) console.log('No advisory findings.');
}

try {
  main();
} catch (error) {
  console.error(error.message);
  process.exitCode = 2;
}
