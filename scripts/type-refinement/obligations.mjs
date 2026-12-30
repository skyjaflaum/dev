// Independent review decisions. Never derive these expectations from poor-routing.json.
const contracts = anchor => 'contracts.md#' + anchor;
const environment = anchor => 'environment.md#ts-' + anchor;
const performance = anchor => 'performance.md#' + anchor;
const testFile = suite => `.github/config/type-refinement/tests/${suite}.test.mjs`;

function obligation(route, delivery, recipe, suites = {}, helpers = []) {
  const tests = Object.entries(suites).flatMap(([suite, ids]) =>
    ids.map(id => ({ file: testFile(suite), id })));
  const verification = Object.keys(suites).map(testFile);
  if (delivery.includes('advisory')) verification.push('scripts/type-refinement/review.mjs');
  if (delivery.includes('existing')) verification.push('scripts/ast-grep.mjs');
  verification.push('.agents/skills/typescript-worker-refinement/references/' + recipe);
  return { route, delivery, verification, tests, helpers: helpers.map(id => 'ts-refinement-' + id) };
}

const recipe = (route, ref, helpers) => obligation(route, ['recipe'], ref, {}, helpers);
const fixture = (route, ref, suites, helpers) => obligation(route, ['fixture', 'recipe'], ref, suites, helpers);
const contract = (anchor, ...ids) => obligation('compiler', ['fixture'], contracts(anchor), { contracts: ids });
const combinations = 'type-combinations-and-callers';

export const obligations = {
  'TS-007': obligation('compiler', ['fixture'], contracts('contract-fixtures'), {
    contracts: ['inference'],
    compiler: ['markers', 'extras', 'malformed', 'template', 'literal', 'imports', 'membership', 'no-emit',
      'suppressions-ts', 'suppressions-tsx'],
  }, ['007-01']),
  'TS-012': fixture('compiler+project', environment('012'), { environment: ['hosts', 'leak'] }),
  'TS-025': recipe('skill', contracts('review-bindings-and-generics')),
  'TS-118.01': fixture('compiler', contracts('contract-fixtures'), { contracts: ['inference'] }),
  'TS-133.02': obligation('compiler', ['advisory'], contracts('resolved-any-returns'), {
    advisory: ['locations', 'written', 'native', 'extensions', 'empty', 'errors', 'inherits', 'version',
      'resolution', 'scope', 'resolved-matrix', 'implicit-matrix', 'project-target', 'jsx-result'],
  }, ['133-01', '158-01', '010-01']),
  'TS-147.03': recipe('skill', contracts('review-bindings-and-generics'), ['176-01']),
  'TS-153.03': recipe('project', environment('153-03'), ['395-02']),
  'TS-158.04': contract('compiler-options', 'indexed-ts', 'indexed-tsx'),
  'TS-158.05': fixture('compiler', contracts('compiler-options'), { contracts: ['overrides-products-tuples'] }),
  'TS-158.06': fixture('compiler', contracts('compiler-options'), { contracts: ['optional'] }),
  'TS-165': recipe('compiler', contracts('coverage-and-display')),
  'TS-198': contract('contract-fixtures', 'inference', 'equality-ts', 'equality-tsx'),
  'TS-198.01': contract('contract-fixtures', 'inference'),
  'TS-204.02': recipe('compiler', contracts('coverage-and-display')),
  'TS-214.01': obligation('project', ['existing', 'recipe'], environment('214-01')),
  'TS-220.04': contract(combinations, 'overrides-products-tuples'),
  'TS-236.01': contract(combinations, 'overrides-products-tuples'),
  'TS-241.01': fixture('compiler', contracts('compiler-options'), { contracts: ['optional'] }),
  'TS-252.02': fixture('project', environment('252-02'), { environment: ['compiler'] }, ['252-01']),
  'TS-257': recipe('project', environment('257')),
  'TS-257.01': recipe('skill', environment('257-01')),
  'TS-277.01': recipe('project', environment('277-01'), ['277-02']),
  'TS-282.02': recipe('project', environment('282-02')),
  'TS-298': contract(combinations, 'objects'),
  'TS-298.01': contract(combinations, 'objects'),
  'TS-335.05': recipe('compiler+project', environment('335-05')),
  'TS-340': recipe('skill', environment('340')),
  'TS-340.01': recipe('skill', environment('340-01')),
  'TS-340.02': recipe('skill', environment('340-02')),
  'TS-358': recipe('compiler+project', environment('358')),
  'TS-358.01': recipe('project', environment('358-01')),
  'TS-358.02': recipe('project', environment('358-02')),
  'TS-358.03': fixture('compiler', environment('358-03'), { environment: ['hosts', 'leak'] }),
  'TS-370': recipe('compiler+project', performance('inputs-to-pin'), ['370-05']),
  'TS-370.01': fixture('project', performance('ts-37001-prove-transpilation-and-checking-are-separate'), { tooling: ['transpile'] }),
  'TS-370.02': fixture('compiler', performance('ts-37002-establish-compiler-membership'), { tooling: ['membership'] }),
  'TS-370.03': recipe('compiler', performance('ts-37003-verify-incremental-cache-correctness')),
  'TS-370.04': recipe('skill', performance('ts-37004-and-ts-37006-trace-before-changing-types')),
  'TS-370.06': recipe('skill', performance('ts-37004-and-ts-37006-trace-before-changing-types')),
  'TS-388': contract(combinations, 'generics'),
  'TS-394': recipe('project', environment('394'), ['394-01']),
};
