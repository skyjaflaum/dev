import path from 'node:path';
import { readdir, realpath } from 'node:fs/promises';
import ts from 'typescript';

function collectMarkers(file, text) {
  const source = ts.createSourceFile(file, text, ts.ScriptTarget.Latest, true,
    /\.tsx$/i.test(file) ? ts.ScriptKind.TSX : /\.jsx$/i.test(file) ? ts.ScriptKind.JSX : ts.ScriptKind.TS);
  // Use the pinned parser's directive ranges so JSX and template text stay inert.
  const noCheck = source.checkJsDirective?.enabled === false;
  const directive = source.commentDirectives?.[0];
  if (noCheck || directive) {
    const position = noCheck ? source.checkJsDirective.pos : directive.range.pos;
    const { line, character } = source.getLineAndCharacterOfPosition(position);
    const name = noCheck ? '@ts-nocheck'
      : directive.type === ts.CommentDirectiveType.Ignore ? '@ts-ignore' : '@ts-expect-error';
    throw new Error(`${file}:${line + 1}:${character + 1} ${name} hides fixture diagnostics. Use exact @expect-error markers.`);
  }
  const protectedKinds = new Set([
    ts.SyntaxKind.StringLiteral,
    ts.SyntaxKind.NoSubstitutionTemplateLiteral,
    ts.SyntaxKind.TemplateHead,
    ts.SyntaxKind.TemplateMiddle,
    ts.SyntaxKind.TemplateTail,
    ts.SyntaxKind.RegularExpressionLiteral,
    ts.SyntaxKind.JsxText,
  ]);
  const protectedText = text.split('');
  const visit = node => {
    if (protectedKinds.has(node.kind) && node.end > node.pos) {
      const start = node.kind === ts.SyntaxKind.JsxText ? node.pos : node.getStart(source);
      for (let i = start; i < node.end; i += 1) if (protectedText[i] !== '\n' && protectedText[i] !== '\r') protectedText[i] = ' ';
    }
    ts.forEachChild(node, visit);
  };
  visit(source);
  const scanner = ts.createScanner(ts.ScriptTarget.Latest, false, ts.LanguageVariant.Standard, protectedText.join(''));
  const markers = [];
  for (let token = scanner.scan(); token !== ts.SyntaxKind.EndOfFileToken; token = scanner.scan()) {
    if (token !== ts.SyntaxKind.MultiLineCommentTrivia && token !== ts.SyntaxKind.SingleLineCommentTrivia) continue;
    const index = scanner.getTokenPos();
    const end = scanner.getTextPos();
    const raw = text.slice(index, end);
    if (!raw.includes('@expect-error')) continue;
    const match = raw.match(/^\/\*\s*@expect-error\s+(TS\d+):(start|end)\s*\*\/$/);
    if (!match) throw new Error(`Malformed diagnostic marker in ${file}`);
    markers.push({ raw, code: match[1], edge: match[2], index });
  }
  return markers;
}

async function sourceFiles(directory) {
  const found = [];
  for (const entry of await readdir(directory, { withFileTypes: true })) {
    const full = path.join(directory, entry.name);
    if (entry.isDirectory()) found.push(...await sourceFiles(full));
    else if (/\.(?:ts|tsx|mts|cts)$/.test(entry.name)) found.push(full);
  }
  return found;
}

function markedSource(file, text) {
  const expected = [];
  const markers = collectMarkers(file, text);
  if (markers.length % 2) throw new Error(`Unpaired diagnostic marker in ${file}`);
  for (let i = 0; i < markers.length; i += 2) {
    const start = markers[i];
    const end = markers[i + 1];
    if (start.code !== end.code || start.edge !== 'start' || end.edge !== 'end') {
      throw new Error(`Mismatched diagnostic markers in ${file}`);
    }
    const from = start.index + start.raw.length;
    if (end.index < from) throw new Error(`Reversed diagnostic markers in ${file}`);
    expected.push({ file, code: Number(start.code.slice(2)), start: from, end: end.index });
  }
  let clean = text;
  for (const marker of markers.reverse()) {
    const blank = marker.raw.replace(/[^\r\n]/g, ' ');
    clean = clean.slice(0, marker.index) + blank + clean.slice(marker.index + marker.raw.length);
  }
  return { clean, expected };
}

/** Compile only fixture sources using an isolated noEmit project's effective options. */
export async function compileFixtureProject({ project, fixtureRoot, expected = 'markers', inspect }) {
  const configPath = path.resolve(project);
  const fixturePath = path.resolve(fixtureRoot);
  const config = ts.readConfigFile(configPath, ts.sys.readFile);
  if (config.error) throw new Error(ts.flattenDiagnosticMessageText(config.error.messageText, '\n'));
  const parsed = ts.parseJsonConfigFileContent(config.config, ts.sys, path.dirname(configPath), undefined, configPath);
  if (parsed.errors.length) throw new Error(parsed.errors.map(d => ts.flattenDiagnosticMessageText(d.messageText, '\n')).join('\n'));
  if (!parsed.options.noEmit) throw new Error(`Fixture project must set noEmit: true: ${configPath}`);
  if (parsed.options.noCheck) throw new Error(`Fixture project must not set noCheck: true: ${configPath}`);
  if (parsed.projectReferences?.length) throw new Error(`Fixture projects must not use project references: ${configPath}`);

  const allowedFiles = new Set((await sourceFiles(fixturePath)).map(file => path.resolve(file)));
  const files = parsed.fileNames.map(file => path.resolve(file));
  const outsideRoots = files.filter(file => !allowedFiles.has(file));
  if (outsideRoots.length) throw new Error(`Fixture project includes files outside fixtureRoot: ${outsideRoots.join(', ')}`);
  if (!files.length) throw new Error(`No TypeScript fixtures under ${fixturePath}`);
  const markedFiles = new Map();
  const host = ts.createCompilerHost(parsed.options);
  const getSourceFile = host.getSourceFile.bind(host);
  host.getSourceFile = (file, languageVersion, onError, shouldCreateNewSourceFile) => {
    const source = getSourceFile(file, languageVersion, onError, shouldCreateNewSourceFile);
    const fullPath = path.resolve(file);
    if (!source || !allowedFiles.has(fullPath)) return source;
    const marked = markedFiles.get(fullPath) ?? markedSource(fullPath, source.text);
    markedFiles.set(fullPath, marked);
    if (!marked.expected.length) return source;
    return ts.createSourceFile(file, marked.clean, languageVersion, true);
  };
  const program = ts.createProgram({ rootNames: files, options: parsed.options, host });
  const realFixtureRoot = await realpath(fixturePath);
  const realLibRoot = await realpath(path.dirname(ts.getDefaultLibFilePath(parsed.options)));
  const outsideImports = program.getSourceFiles().filter(source => {
    let real;
    try { real = ts.sys.realpath ? ts.sys.realpath(source.fileName) : path.resolve(source.fileName); }
    catch { real = path.resolve(source.fileName); }
    if (program.isSourceFileDefaultLibrary(source) && (real === realLibRoot || real.startsWith(`${realLibRoot}${path.sep}`))) return false;
    return real !== realFixtureRoot && !real.startsWith(`${realFixtureRoot}${path.sep}`);
  });
  if (outsideImports.length) throw new Error(`Fixture project loads sources outside fixtureRoot: ${outsideImports.map(file => file.fileName).join(', ')}`);
  const expectationList = [...markedFiles.values()].flatMap(marked => marked.expected);
  if (expected !== 'markers') expectationList.push(...expected);
  const actual = ts.getPreEmitDiagnostics(program).map(diagnostic => ({
    code: diagnostic.code,
    file: diagnostic.file && path.resolve(diagnostic.file.fileName),
    start: diagnostic.start ?? null,
    end: diagnostic.start === undefined ? null : diagnostic.start + (diagnostic.length ?? 0),
    message: ts.flattenDiagnosticMessageText(diagnostic.messageText, '\n'),
  }));
  const normalize = item => `${item.code}|${item.file ? path.resolve(item.file) : '<global>'}|${item.start}|${item.end}`;
  const want = expectationList.map(normalize).sort();
  const got = actual.map(normalize).sort();
  const ok = want.length === got.length && want.every((value, index) => value === got[index]);
  const result = { ok, expected: expectationList, diagnostics: actual };
  if (inspect !== undefined && typeof inspect !== 'function') throw new TypeError('inspect must be a synchronous function.');
  if (inspect && ok) {
    const inspection = inspect({ ts, program, checker: program.getTypeChecker() });
    if (inspection && typeof inspection.then === 'function') {
      Promise.resolve(inspection).catch(() => {});
      throw new TypeError('inspect must be synchronous.');
    }
    result.inspection = inspection;
  }
  return result;
}
