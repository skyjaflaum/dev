import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { resolve } from 'node:path';

const require = createRequire(import.meta.url);
const verifiedRules = new Set([
  'ts-refinement-170-01', 'ts-refinement-266-01', 'ts-refinement-288-03',
  'ts-refinement-335-02', 'ts-refinement-335-04', 'ts-refinement-403-01',
]);
const canonical = id => id.replace(/-tsx$/, '');
export const hasVerifiedRules = ids => ids.some(id => verifiedRules.has(canonical(id)));

const leadingTypeParam = /^[ \t]*(?:\/\*\*|\*)[ \t]*@typeParam[ \t]+[$_\p{ID_Start}][$_\p{ID_Continue}\u200c\u200d]*(?=[ \t\r\n*]|$)/mu;

function parseSource(match, path) {
  const ts = require('typescript');
  const bytes = readFileSync(path);
  const source = bytes.toString();
  const scriptKind = match.language === 'Tsx' ? ts.ScriptKind.TSX : ts.ScriptKind.TS;
  const tree = ts.createSourceFile(path, source, ts.ScriptTarget.Latest, true, scriptKind);
  const lineStarts = [0];
  const byteStarts = [0];
  for (const newline of source.matchAll(/\n/g)) {
    const next = newline.index + 1;
    byteStarts.push(byteStarts.at(-1) + Buffer.byteLength(source.slice(lineStarts.at(-1), next)));
    lineStarts.push(next);
  }

  const statementOwners = new Map();
  const constructorParameters = new Set();
  const constructorVisibility = new Set();
  const comparisons = new Map();
  const equalityOperators = new Set([
    ts.SyntaxKind.EqualsEqualsToken, ts.SyntaxKind.EqualsEqualsEqualsToken,
    ts.SyntaxKind.ExclamationEqualsToken, ts.SyntaxKind.ExclamationEqualsEqualsToken,
  ]);
  const isTypeOf = node => ts.isTypeOfExpression(ts.skipParentheses(node));
  function isNullTag(node) {
    const value = ts.skipParentheses(node);
    return ts.isStringLiteral(value) && /^("null"|'null')$/.test(value.getText(tree));
  }
  function visit(node) {
    if (ts.isStatement(node)) {
      statementOwners.set(node.getStart(tree), node);
      // Raw 288-03 highlights the declaration without the export modifier.
      if (ts.isVariableStatement(node)) statementOwners.set(node.declarationList.getStart(tree), node);
    }
    if (ts.isConstructorDeclaration(node) &&
        !node.modifiers?.some(modifier => modifier.kind === ts.SyntaxKind.StaticKeyword)) {
      for (const parameter of node.parameters) constructorParameters.add(parameter.getStart(tree));
      for (const modifier of node.modifiers ?? []) constructorVisibility.add(modifier.getStart(tree));
    }
    if (ts.isBinaryExpression(node) && equalityOperators.has(node.operatorToken.kind) &&
        ((isTypeOf(node.left) && isNullTag(node.right)) || (isNullTag(node.left) && isTypeOf(node.right)))) {
      comparisons.set(node.operatorToken.getStart(tree), node);
    }
    ts.forEachChild(node, visit);
  }
  visit(tree);

  function candidateStart(match, label = match) {
    const { start, end } = label.range.byteOffset;
    const line = label.range.start.line;
    const lineByte = byteStarts[line];
    if (lineByte === undefined || start < lineByte ||
        start >= (byteStarts[line + 1] ?? bytes.length) || end > bytes.length ||
        bytes.subarray(start, end).toString() !== label.text) {
      throw new Error('Cannot verify the source range for ' + match.ruleId + ' in ' + match.file);
    }
    return lineStarts[line] + bytes.subarray(lineByte, start).toString().length;
  }

  function leadingComment(position) {
    const owner = statementOwners.get(position);
    if (!owner) return '';
    const comment = ts.getLeadingCommentRanges(source, owner.getFullStart())?.at(-1);
    if (!comment || source.slice(comment.end, owner.getStart(tree)).trim()) return '';
    const compilerLines = tree.getLineStarts();
    const lineStart = compilerLines[ts.computeLineOfPosition(compilerLines, comment.pos)];
    return source.slice(lineStart, comment.pos).trim() ? '' : source.slice(comment.pos, comment.end);
  }

  function point(position) {
    const line = ts.computeLineOfPosition(lineStarts, position);
    const prefix = source.slice(lineStarts[line], position);
    return { line, column: [...prefix].length, byteOffset: byteStarts[line] + Buffer.byteLength(prefix) };
  }

  function nodeRange(node) {
    const { byteOffset: startByte, ...start } = point(node.getStart(tree));
    const { byteOffset: endByte, ...end } = point(node.getEnd());
    return { byteOffset: { start: startByte, end: endByte }, start, end };
  }

  // Native ignore handling uses the candidate range. When the compiler
  // moves its start, check the leading line of the actual comparison too.
  function ignoresComparison(node, ruleId) {
    const line = tree.getLineAndCharacterOfPosition(node.getStart(tree)).line;
    const comments = ts.getLeadingCommentRanges(source, node.getFullStart()) ?? [];
    return comments.some(comment => {
      if (tree.getLineAndCharacterOfPosition(comment.end - 1).line !== line - 1) return false;
      const text = source.slice(comment.pos, comment.end).replace(/^\/\/|^\/\*|\*\/$/g, '').trim();
      const directive = /^ast-grep-ignore(?:\s*:\s*(.*))?$/s.exec(text);
      return directive && (directive[1] === undefined || directive[1].split(',').some(id => id.trim() === ruleId));
    });
  }

  function comparisonDiagnostic(match, operator, candidate) {
    // Both parsers put the equality token at the same offset, even when
    // Tree-sitter has absorbed another expression into the left operand.
    const node = comparisons.get(operator);
    if (!node) return [];
    const start = node.getStart(tree);
    if (start !== candidate && ignoresComparison(node, match.ruleId)) return [];
    const end = node.getEnd();
    const range = nodeRange(node);
    const { start: first, end: last } = range;
    const lineEnd = (lineStarts[last.line + 1] ?? source.length + 1) - 1;
    const text = source.slice(start, end);
    const lines = source.slice(lineStarts[first.line], lineEnd);
    const charCount = { leading: first.column, trailing: [...source.slice(end, lineEnd)].length };
    const [typeOf, nullTag] = isTypeOf(node.left) ? [node.left, node.right] : [node.right, node.left];
    const secondary = [node.operatorToken, typeOf, nullTag].map(part => ({
      text: part.getText(tree), range: nodeRange(part),
    }));
    const labels = [{ text, range, style: 'primary' }, ...secondary.map(label => ({ ...label, style: 'secondary' }))];
    const metaVariables = { ...match.metaVariables, multi: { ...match.metaVariables?.multi, secondary } };
    return [{ ...match, text, range, lines, charCount, labels, metaVariables }];
  }

  return { candidateStart, leadingComment, constructorParameters, constructorVisibility, comparisonDiagnostic };
}

export function createDiagnosticVerifier() {
  const sources = new Map();
  const reportedComparisons = new Set();
  return matches => matches.flatMap(match => {
    const rule = canonical(match.ruleId);
    if (!verifiedRules.has(rule)) return [match];

    const path = resolve(match.file);
    const key = match.language + ':' + path;
    let source = sources.get(key);
    if (!source) {
      source = parseSource(match, path);
      sources.set(key, source);
    }
    const start = source.candidateStart(match);
    switch (rule) {
      case 'ts-refinement-170-01': {
        const comment = source.leadingComment(start);
        return comment.startsWith('/**') && leadingTypeParam.test(comment) ? [] : [match];
      }
      case 'ts-refinement-266-01':
        return source.leadingComment(start).startsWith('/**') ? [] : [match];
      case 'ts-refinement-288-03':
        return source.leadingComment(start) ? [] : [match];
      case 'ts-refinement-335-02':
        return source.constructorParameters.has(start) ? [match] : [];
      case 'ts-refinement-335-04':
        return source.constructorVisibility.has(start) ? [] : [match];
      case 'ts-refinement-403-01': {
        const label = match.labels.find(part => part.style === 'secondary' && /^(?:===|==|!==|!=)$/.test(part.text));
        if (!label) throw new Error('Missing equality operator in the AST-Grep match for ' + match.file);
        const operator = source.candidateStart(match, label);
        const comparisonKey = key + ':' + operator;
        if (reportedComparisons.has(comparisonKey)) return [];
        reportedComparisons.add(comparisonKey);
        return source.comparisonDiagnostic(match, operator, start);
      }
    }
  });
}

export function printScanDiagnostics(matches) {
  for (const { ruleId, message, severity, file, range, lines, note } of matches) {
    console.log(severity + '[' + ruleId + ']: ' + message);
    console.log('  --> ' + file + ':' + (range.start.line + 1) + ':' + (range.start.column + 1));
    const [firstLine, ...continuation] = lines.split('\n');
    const firstCharacters = [...firstLine.trimEnd()];
    const column = range.start.column;
    const endColumn = range.end.line === range.start.line ? range.end.column : firstCharacters.length;
    const indent = firstCharacters.slice(0, column).map(character => character === '\t' ? '\t' : ' ').join('');
    console.log(firstLine);
    console.log(indent + '^'.repeat(Math.max(1, endColumn - column)));
    if (continuation.length) console.log(continuation.join('\n'));
    if (note) console.log(note);
  }
}
