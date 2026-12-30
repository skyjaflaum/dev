import path from 'node:path';
import { loadProject, projectRelative } from './project.mjs';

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

function checkReturns(context, source) {
  const { ts, program, checker, libraryRoot } = context;
  const isAny = type => Boolean(type?.flags & ts.TypeFlags.Any);
  const findings = [];
  function check(node) {
    if (!node.body || checker.isImplementationOfOverload(node) || writtenAny(ts, node.type)) return;
    const signature = checker.getSignatureFromDeclaration(node);
    if (!signature) return;
    const resolved = checker.getReturnTypeOfSignature(signature);
    if (!isAny(resolved) && !isAny(nativePromiseArgument(ts, program, checker, resolved, libraryRoot))) return;
    const { line, character } = source.getLineAndCharacterOfPosition((node.name ?? node).getStart(source));
    findings.push(`${projectRelative(source.fileName)}:${line + 1}:${character + 1} TS-133.02`);
  }
  function visit(node) {
    if (ts.isFunctionDeclaration(node) || ts.isFunctionExpression(node) || ts.isArrowFunction(node) || ts.isMethodDeclaration(node)) check(node);
    ts.forEachChild(node, visit);
  }
  visit(source);
  return findings;
}


function checkSwitchBindings(context) {
  const { ts, checker } = context;
  const findings = [];
  const isFunction = node => ts.isFunctionDeclaration(node) || ts.isFunctionExpression(node) ||
    ts.isArrowFunction(node) || ts.isMethodDeclaration(node) || ts.isGetAccessorDeclaration(node) ||
    ts.isSetAccessorDeclaration(node);
  for (const source of context.sources) {
    function inspectOwner(owner) {
      if (!owner.body || !owner.parameters) return;
      const parameters = owner.parameters.filter(parameter => ts.isIdentifier(parameter.name) &&
        !parameter.questionToken && parameter.type && parameter.type.kind === ts.SyntaxKind.StringKeyword);
      const parameterSymbols = new Map(parameters.map(parameter => [parameter.name.text, checker.getSymbolAtLocation(parameter.name)]));
      function visit(node) {
        if (node !== owner.body && isFunction(node)) return;
        if (ts.isSwitchStatement(node) && ts.isIdentifier(node.expression)) {
          const cases = node.caseBlock.clauses.filter(clause => ts.isCaseClause(clause) && ts.isStringLiteral(clause.expression));
          if (cases.length >= 2) {
            const parameter = parameters.find(item => item.name.text === node.expression.text);
            if (parameter) {
              const expected = parameterSymbols.get(parameter.name.text);
              const actual = checker.getSymbolAtLocation(node.expression);
              const status = !expected || !actual ? 'unknown' : expected === actual ? 'verified' : 'shadowed';
              const { line, character } = source.getLineAndCharacterOfPosition(node.getStart(source));
              findings.push(`${projectRelative(source.fileName)}:${line + 1}:${character + 1} TS-402.02 binding=${status} parameter=${parameter.name.text}`);
            }
          }
        }
        ts.forEachChild(node, visit);
      }
      visit(owner.body);
    }
    function visit(node) {
      if (ts.isFunctionDeclaration(node)) inspectOwner(node);
      ts.forEachChild(node, visit);
    }
    visit(source);
  }
  return findings;
}

function main() {
  const args = process.argv.slice(2);
  const projectIndex = args.indexOf('--project');
  const input = projectIndex >= 0 ? args[projectIndex + 1] : undefined;
  const checkIndex = args.indexOf('--check');
  const check = checkIndex >= 0 ? args[checkIndex + 1] : undefined;
  if (projectIndex < 0 || !input || (checkIndex >= 0 && check !== 'TS-402.02') ||
      args.length !== (checkIndex >= 0 ? 4 : 2)) {
    throw new Error('Usage: npm run type-refinement:review -- --project <tsconfig> [--check TS-402.02]');
  }
  const context = loadProject(input);
  const findings = context.sources.flatMap(source => checkReturns(context, source));
  console.log(`Eligible authored sources: ${context.sources.length}`);
  for (const finding of findings) console.log(finding);
  if (!findings.length) console.log('No advisory findings.');
  if (check === 'TS-402.02') {
    const bindings = checkSwitchBindings(context);
    console.log(`TS-402.02 parameter binding checks: ${bindings.length}`);
    for (const finding of bindings) console.log(finding);
    if (!bindings.length) console.log('No eligible switch bindings.');
  }
}

try {
  main();
} catch (error) {
  console.error(error.message);
  process.exitCode = 2;
}
