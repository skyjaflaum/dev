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

function main() {
  const [flag, input, ...extra] = process.argv.slice(2);
  if (flag !== '--project' || !input || extra.length) throw new Error('Usage: npm run type-refinement:review -- --project <tsconfig>');
  const context = loadProject(input);
  const findings = context.sources.flatMap(source => checkReturns(context, source));
  console.log(`Eligible authored sources: ${context.sources.length}`);
  for (const finding of findings) console.log(finding);
  if (!findings.length) console.log('No advisory findings.');
}

try {
  main();
} catch (error) {
  console.error(error.message);
  process.exitCode = 2;
}
