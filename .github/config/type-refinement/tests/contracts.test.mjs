import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { compileFixtureProject } from '../../../../scripts/type-refinement/compiler.mjs';
import { materializeFixtureProject } from './fixture-project.mjs';

const exactTypes = `
type Equal<A, B> = (<T>() => T extends A ? 1 : 2) extends (<T>() => T extends B ? 1 : 2) ? true : false;
type Expect<T extends true> = T;
`;

async function run(t, files, options = { strict: true }) {
  const root = await fs.mkdtemp(path.join(os.tmpdir(), 'type-contract-'));
  t.after(() => fs.rm(root, { recursive: true, force: true }));
  const fixtureRoot = path.join(root, 'fixtures');
  await fs.mkdir(fixtureRoot);
  for (const [name, text] of Object.entries(files)) await fs.writeFile(path.join(fixtureRoot, name), text);
  const project = path.join(root, 'tsconfig.json');
  await fs.writeFile(project, JSON.stringify({
    compilerOptions: { types: [], strict: true, ...options, noEmit: true },
    include: ['fixtures/**/*'],
  }));
  return compileFixtureProject({ project, fixtureRoot });
}

test('[inference] fixtures retain inference, callback contextual parameters and receiver contracts', async t => {
  const result = await run(t, { 'inference.ts': `${exactTypes}
type Route = { path: '/users/:id'; handler(id: string): number };
declare function route<T extends Route>(value: T): T;
const r = route({
  path: '/users/:id',
  handler(id) {
    type Parameter = Expect<Equal<typeof id, string>>;
    return id.length;
  },
});
const inferred = r.handler('x');
type Return = Expect<Equal<typeof inferred, number>>;
r.handler(/* @expect-error TS2345:start */123/* @expect-error TS2345:end */);
interface Receiver { count: number; run(this: Receiver, callback: (this: Receiver, n: number) => void): void }
declare const receiver: Receiver;
receiver.run(function (n) {
  type Parameter = Expect<Equal<typeof n, number>>;
  type This = Expect<Equal<typeof this, Receiver>>;
  const c: number = this.count + n;
});
interface Owner { label: string; bind(): void }
const owner: Owner = {
  label: 'local',
  bind() {
    receiver.run(n => {
      type LexicalThis = Expect<Equal<typeof this, Owner>>;
      const label: string = this.label + n;
    });
  },
};
` });
  assert.equal(result.ok, true, JSON.stringify(result));
});

test('[optional] exact optional never and optional property semantics are config sensitive', async t => {
  for (const exactOptionalPropertyTypes of [true, false]) {
    const mark = name => exactOptionalPropertyTypes
      ? `/* @expect-error TS2375:start */${name}/* @expect-error TS2375:end */`
      : name;
    const result = await run(t, { 'optional.ts': `
type Choice = { text: string; bytes?: never } | { bytes: Uint8Array; text?: never };
const text: Choice = { text: 'x' };
const bytes: Choice = { bytes: new Uint8Array(0) };
const ${mark('bothKeys')}: Choice = { text: 'x', bytes: undefined };
type Options = { flag?: boolean };
const omitted: Options = {};
const present: Options = { flag: true };
const ${mark('unset')}: Options = { flag: undefined };
` }, { exactOptionalPropertyTypes });
    assert.equal(result.ok, true, JSON.stringify(result));
  }
});

test('[overrides-products-tuples] override compatibility, template products and argument tuple mapping compile', async t => {
  const result = await run(t, { 'contracts.ts': `
class Base { run(value: string | number): void {} }
class Child extends Base { /* @expect-error TS4114:start */run/* @expect-error TS4114:end */(value: string | number): void {} }
class Narrow extends Base { override run(value: string): void {} }
const viewedAsBase: Base = new Narrow();
viewedAsBase.run(0);
type Region = 'eu' | 'us'; type Action = 'read' | 'write';
type Pair = \`\${Region}:\${Action}\`;
const complete: Record<Pair, true> = { 'eu:read': true, 'eu:write': true, 'us:read': true, 'us:write': true };
const /* @expect-error TS2741:start */incomplete/* @expect-error TS2741:end */: Record<Pair, true> = { 'eu:read': true, 'eu:write': true, 'us:read': true };
type SparsePair = \`eu:\${Action}\` | 'us:read';
declare function activate(pair: SparsePair): void;
activate('eu:write');
activate(/* @expect-error TS2345:start */'us:write'/* @expect-error TS2345:end */);
type Args<T> = T extends 'remove' ? [id: string] : T extends 'put' ? [id: string, data: Uint8Array] : never;
declare function send<Mode extends 'remove' | 'put'>(mode: Mode, ...args: Args<Mode>): void;
send('remove', 'id');
send('put', 'id', new Uint8Array(0));
send('remove', 'id', /* @expect-error TS2554:start */new Uint8Array(0)/* @expect-error TS2554:end */);
declare const mode: 'remove' | 'put';
send(mode, 'id');
declare function strictSend(...call: ['remove', id: string] | ['put', id: string, data: Uint8Array]): void;
strictSend('remove', 'id');
strictSend(/* @expect-error TS2345:start */mode, 'id'/* @expect-error TS2345:end */);
` }, { noImplicitOverride: true });
  assert.equal(result.ok, true, JSON.stringify(result.diagnostics));
});

test('[generics] generic defaults, explicit conflicting arguments and overload selection preserve call contracts', async t => {
  const result = await run(t, { 'generics.ts': `${exactTypes}
function identity<T = string>(value?: T): T | undefined { return value; }
const defaulted = identity();
type Defaulted = Expect<Equal<typeof defaulted, string | undefined>>;
const explicit = identity<number>(1);
type Explicit = Expect<Equal<typeof explicit, number | undefined>>;
declare function pair<A, B = A>(left: A, right: B): [A, B];
const inferred = pair(1, 'one');
type Inferred = Expect<Equal<typeof inferred, [number, string]>>;
const same = pair<number>(1, 2);
type Same = Expect<Equal<typeof same, [number, number]>>;
pair<number>(1, /* @expect-error TS2345:start */'two'/* @expect-error TS2345:end */);
declare function select(key: 'text'): string;
declare function select(key: 'count'): number;
const selected = select('count');
type Selected = Expect<Equal<typeof selected, number>>;
select(/* @expect-error TS2769:start */'other'/* @expect-error TS2769:end */);
` });
  assert.equal(result.ok, true, JSON.stringify(result));
});

test('[objects] fresh excess properties and weak option assignments are checked distinctly', async t => {
  const result = await run(t, { 'objects.ts': `
type Options = { retries?: number };
const fresh: Options = { /* @expect-error TS2561:start */retrise/* @expect-error TS2561:end */: 1 };
const checked = { retries: 1, /* @expect-error TS2353:start */extra/* @expect-error TS2353:end */: true } satisfies Options;
const empty: Options = {};
const shared = { retries: 2, extra: true }; const accepted: Options = shared;
const nonfresh = { retrise: 1 };
const /* @expect-error TS2559:start */weak/* @expect-error TS2559:end */: Options = nonfresh;
const incompatible = { retries: 'later' };
const /* @expect-error TS2322:start */wrong/* @expect-error TS2322:end */: Options = incompatible;
` });
  assert.equal(result.ok, true, JSON.stringify(result));
});

for (const ext of ['ts', 'tsx']) {
  test(`[indexed-${ext}] unchecked dictionary and array reads depend on the flag, guarded reads and tuples do not`, async t => {
    for (const noUncheckedIndexedAccess of [true, false]) {
      const expected = noUncheckedIndexedAccess ? 'number | undefined' : 'number';
      const mark = name => noUncheckedIndexedAccess
        ? `/* @expect-error TS2322:start */${name}/* @expect-error TS2322:end */` : name;
      const result = await run(t, { [`indexed.${ext}`]: `${exactTypes}
declare const map: Record<string, number>;
declare const array: number[];
const value = map['missing'];
const first = array[0];
type MapRead = Expect<Equal<typeof value, ${expected}>>;
type ArrayRead = Expect<Equal<typeof first, ${expected}>>;
if (value !== undefined) { type GuardedMap = Expect<Equal<typeof value, number>>; }
if (first !== undefined) { type GuardedArray = Expect<Equal<typeof first, number>>; }
const ${mark('unsafeMap')}: number = value;
const ${mark('unsafeArray')}: number = first;
const tuple = [1, 'label'] as const;
const element = tuple[0];
type ClosedRead = Expect<Equal<typeof element, 1>>;
` }, { noUncheckedIndexedAccess, jsx: 'preserve', lib: ['ES2022'] });
      assert.ok(result.ok, JSON.stringify(result));
      assert.equal(result.diagnostics.length, noUncheckedIndexedAccess ? 2 : 0);
    }
  });

  test(`[equality-${ext}] exact equality is stronger than directional assignment`, async t => {
    const result = await run(t, { [`equality.${ext}`]: `${exactTypes}
declare const literal: 'x';
declare const wide: string;
const accepts: string = literal;
const /* @expect-error TS2322:start */rejects/* @expect-error TS2322:end */: 'x' = wide;
type Same = Expect<Equal<typeof literal, 'x'>>;
type Different = Expect</* @expect-error TS2344:start */Equal<'x', string>/* @expect-error TS2344:end */>;
type AnySame = Expect<Equal<any, any>>;
type UnknownSame = Expect<Equal<unknown, unknown>>;
type NeverSame = Expect<Equal<never, never>>;
type AnyDiffers = Expect<Equal<Equal<any, unknown>, false>>;
type NeverDiffers = Expect<Equal<Equal<never, string>, false>>;
type UnknownDiffers = Expect<Equal<Equal<unknown, string>, false>>;
` }, { jsx: 'preserve', lib: ['ES2022'] });
    assert.ok(result.ok, JSON.stringify(result));
    assert.deepEqual(result.diagnostics.map(d => d.code), [2322, 2344]);
  });
}

test('[readonly-parameters] implementation aliases, callees and downstream callers are compiler checked', async t => {
  async function check(files) {
    const fixture = await materializeFixtureProject({ files });
    t.after(fixture.cleanup);
    return compileFixtureProject({ project: fixture.project, fixtureRoot: fixture.fixtureRoot });
  }

  const reader = await check({
    'api.ts': 'export function count(ids: readonly string[]) { const alias = ids; return alias.length }\n',
    'consumer.ts': 'import { count } from "./api"; const values: string[] = ["a"]; count(values);\n',
  });
  assert.ok(reader.ok, JSON.stringify(reader.diagnostics));

  const mutableCallee = await check({
    'api.ts': 'function normalize(ids: string[]) { ids.sort(); }\nexport function count(ids: readonly string[]) { const alias = ids; normalize(/* @expect-error TS2345:start */alias/* @expect-error TS2345:end */); return alias.length }\n',
  });
  assert.ok(mutableCallee.ok, JSON.stringify(mutableCallee.diagnostics));
  assert.deepEqual(mutableCallee.diagnostics.map(d => d.code), [2345]);

  const aliasMutation = await check({
    'api.ts': 'export function count(ids: readonly string[]) { const alias = ids; alias./* @expect-error TS2339:start */push/* @expect-error TS2339:end */("x"); return alias.length }\n',
  });
  assert.ok(aliasMutation.ok, JSON.stringify(aliasMutation.diagnostics));
  assert.deepEqual(aliasMutation.diagnostics.map(d => d.code), [2339]);

  const downstreamCaller = await check({
    'api.ts': 'export function count(ids: readonly string[]) { return ids.length }\n',
    'consumer.ts': 'import { count } from "./api"; function consume(values: string[]) { return values.length } export function use(values: readonly string[]) { count(values); return consume(/* @expect-error TS2345:start */values/* @expect-error TS2345:end */); }\n',
  });
  assert.ok(downstreamCaller.ok, JSON.stringify(downstreamCaller.diagnostics));
  assert.deepEqual(downstreamCaller.diagnostics.map(d => d.code), [2345]);

  const assertionEscape = await check({
    'api.ts': 'export function count(ids: readonly string[]) { (ids as string[]).push("x"); return ids.length }\n',
  });
  assert.ok(assertionEscape.ok, JSON.stringify(assertionEscape.diagnostics));
});
