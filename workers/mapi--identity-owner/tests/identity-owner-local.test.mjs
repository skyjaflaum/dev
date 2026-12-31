import assert from 'node:assert/strict';
import { registerHooks } from 'node:module';
import test from 'node:test';

const entrypointStub = `
  export class WorkerEntrypoint {
    constructor(ctx, env) {
      this.ctx = ctx;
      this.env = env;
    }
  }
`;
const fixtureHooks = registerHooks({
  resolve(specifier, context, nextResolve) {
    if (specifier === 'cloudflare:workers') {
      return {
        url: `data:text/javascript,${encodeURIComponent(entrypointStub)}`,
        shortCircuit: true,
      };
    }
    return nextResolve(specifier, context);
  },
});

const { default: worker, IdentityOwner, normalizePasswordIdentifier } =
  await import('../upstream/src/workers/kratos/identity-owner-service.mjs')
    .finally(() => fixtureHooks.deregister());

const validScope = Object.freeze({
  projectId: 'project-a',
  orgId: 'org-a',
  database: 'db-a',
  schemaId: 'schema-a',
  generation: 1,
  schemaVersion: 1,
});

function rejectingPostgresEnvironment(overrides = {}) {
  let reads = 0;
  const env = {
    OWNER_ORGANIZATION: 'org-a',
    OWNER_DATABASE: 'db-a',
    OWNER_NETWORK: '00000000-0000-0000-0000-000000000001',
    ...overrides,
  };
  Object.defineProperty(env, 'KRATOS_POSTGRES', {
    get() {
      reads += 1;
      throw new Error('KRATOS_POSTGRES must not be accessed for invalid input');
    },
  });
  return { env, reads: () => reads };
}

test('normalizes bounded ASCII password identifiers', () => {
  assert.equal(normalizePasswordIdentifier('  Alice+Tag@EXAMPLE.INVALID\t'), 'alice+tag@example.invalid');
  assert.equal(normalizePasswordIdentifier('User.Name-1'), 'user.name-1');
});

test('rejects non-ASCII, invalid, empty, non-string and oversized identifiers', () => {
  for (const value of [
    'josé@example.invalid',
    '用户@example.invalid',
    'user\u007f@example.invalid',
    '',
    ' \t\r\n ',
    null,
    undefined,
    42,
    'a'.repeat(1025),
  ]) {
    assert.equal(normalizePasswordIdentifier(value), null, `expected rejection for ${String(value).slice(0, 32)}`);
  }
});

test('default fetch responds with 404', async () => {
  const response = await worker.fetch(new Request('https://unit.invalid/'));
  assert.equal(response.status, 404);
});

test('invalid identifier is rejected before reading KRATOS_POSTGRES', async () => {
  const guarded = rejectingPostgresEnvironment();
  const owner = new IdentityOwner({}, guarded.env);
  assert.equal(await owner.lookup(validScope, 'not-an-identifier\u00e9'), null);
  assert.equal(guarded.reads(), 0);
});

test('invalid scope and configuration are rejected before reading KRATOS_POSTGRES', async (t) => {
  const cases = [
    ['missing project', { scope: { ...validScope, projectId: '' } }],
    ['non-string project', { scope: { ...validScope, projectId: 7 } }],
    ['wrong organization', { scope: { ...validScope, orgId: 'org-other' } }],
    ['missing configured organization', { env: { OWNER_ORGANIZATION: '' } }],
    ['wrong database', { scope: { ...validScope, database: 'db-other' } }],
    ['missing configured database', { env: { OWNER_DATABASE: '' } }],
    ['invalid network identifier', { env: { OWNER_NETWORK: 'not-a-uuid' } }],
    ['missing schema identifier', { scope: { ...validScope, schemaId: '' } }],
    ['non-string schema identifier', { scope: { ...validScope, schemaId: 9 } }],
    ['non-integer generation', { scope: { ...validScope, generation: 1.5 } }],
    ['unsafe generation', { scope: { ...validScope, generation: Number.MAX_SAFE_INTEGER + 1 } }],
    ['zero generation', { scope: { ...validScope, generation: 0 } }],
    ['non-integer schema version', { scope: { ...validScope, schemaVersion: 1.5 } }],
    ['unsafe schema version', { scope: { ...validScope, schemaVersion: Number.MAX_SAFE_INTEGER + 1 } }],
    ['zero schema version', { scope: { ...validScope, schemaVersion: 0 } }],
  ];

  for (const [name, change] of cases) {
    await t.test(name, async () => {
      const guarded = rejectingPostgresEnvironment(change.env);
      const owner = new IdentityOwner({}, guarded.env);
      assert.equal(await owner.lookup(change.scope ?? validScope, 'user@example.invalid'), null);
      assert.equal(guarded.reads(), 0);
    });
  }
});
