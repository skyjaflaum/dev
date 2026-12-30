import assert from 'node:assert/strict';
import { test } from 'node:test';
import { compileFixtureProject } from '../../../../scripts/type-refinement/compiler.mjs';
import { materializeFixtureProject } from './fixture-project.mjs';

test('[ingress-alias-validation] validate the decoded value before trusted use', async () => {
  const request = value => new Request('https://example.invalid', {
    method: 'POST',
    body: JSON.stringify(value),
  });
  async function unchecked(input) {
    const decoded = await input.json();
    const alias = decoded;
    return alias;
  }
  async function checked(input) {
    const decoded = await input.json();
    if (!decoded || typeof decoded !== 'object' || typeof decoded.id !== 'string') {
      throw new TypeError('Expected a string id');
    }
    return { id: decoded.id };
  }
  for (const decode of [unchecked, checked]) {
    assert.deepEqual(await decode(request({ id: 'job' })), { id: 'job' });
  }
  assert.deepEqual(await unchecked(request({})), {});
  await assert.rejects(checked(request({})), /Expected a string id/);
});

test('[contract-ownership] instantiate and compare independently constrained consumers', async t => {
  const fixture = await materializeFixtureProject({
    files: {
      'contracts.ts': `
type User<T extends string> = { id: T };
type Order<T extends number> = { id: T };
declare const user: User<"u">;
declare const order: Order<1>;
declare function useUser(value: User<"u">): void;
declare function useOrder(value: Order<1>): void;
useUser(user);
useOrder(order);
useUser(/* @expect-error TS2345:start */order/* @expect-error TS2345:end */);
useOrder(/* @expect-error TS2345:start */user/* @expect-error TS2345:end */);

type A<T extends string> = { id: T };
type B<T extends string> = { id: T };
declare const a: A<"u">;
declare const b: B<"u">;
declare function useA(value: A<"u">): void;
declare function useB(value: B<"u">): void;
useA(b);
useB(a);
`,
    },
    compilerOptions: { strict: true, noEmit: true, types: [] },
  });
  t.after(fixture.cleanup);
  const result = await compileFixtureProject({ project: fixture.project, fixtureRoot: fixture.fixtureRoot });
  assert.equal(result.ok, true, JSON.stringify(result.diagnostics));
  assert.deepEqual(result.diagnostics.map(diagnostic => diagnostic.code), [2345, 2345]);
});
