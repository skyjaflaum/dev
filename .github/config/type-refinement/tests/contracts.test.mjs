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

async function run(t, files, options = { strict: true }, inspect) {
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
  return compileFixtureProject({ project, fixtureRoot, inspect });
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

test('[issue-124] return-only generic explicit and contextual calls infer string while the free result is unknown', async t => {
  const result = await run(t, { 'return-only.ts': `${exactTypes}
function get<T>(): T { throw new Error("unavailable"); }
const explicit = get<string>();
const contextual: string = get();
const free = get();
type Explicit = Expect<Equal<typeof explicit, string>>;
type Contextual = Expect<Equal<typeof contextual, string>>;
type Free = Expect<Equal<typeof free, unknown>>;
` });
  assert.equal(result.ok, true, JSON.stringify(result.diagnostics));
});

test('[issue-128] overload and union rewrite preserve different literal and union call contracts', async t => {
  const overload = await run(t, { 'overload.ts': `${exactTypes}
declare function code(x: 'a'): 1; declare function code(x: 'b'): 2;
declare const input: 'a' | 'b';
const literal: 1 = code('a');
const otherLiteral: 2 = code('b');
code(/* @expect-error TS2769:start */input/* @expect-error TS2769:end */);
type LastParameters = Parameters<typeof code>;
type ExactLastParameters = Expect<Equal<LastParameters, [x: 'b']>>;
const lastParameters: LastParameters = ['b'];
const notLastParameters: LastParameters = [/* @expect-error TS2322:start */'a'/* @expect-error TS2322:end */];
` });
  assert.equal(overload.ok, true, JSON.stringify(overload.diagnostics));
  const union = await run(t, { 'union.ts': `${exactTypes}
declare function code(x: 'a' | 'b'): 1 | 2;
declare const input: 'a' | 'b';
const literal = code('a');
const otherLiteral = code('b');
type LiteralResult = Expect<Equal<typeof literal, 1 | 2>>;
type OtherLiteralResult = Expect<Equal<typeof otherLiteral, 1 | 2>>;
code(input);
type UnionParameters = Parameters<typeof code>;
type ExactUnionParameters = Expect<Equal<UnionParameters, [x: 'a' | 'b']>>;
const unionParameters: UnionParameters = ['a'];
const alsoUnionParameters: UnionParameters = ['b'];
` });
  assert.equal(union.ok, true, JSON.stringify(union.diagnostics));
});

test('[issue-130] distributive conditional and tuple-wrapped forms differ for mixed, never and boolean inputs', async t => {
  const result = await run(t, { 'distribution.ts': `${exactTypes}
type Distributed<T> = T extends string ? true : false;
type Wrapped<T> = [T] extends [string] ? true : false;
type MixedD = Expect<Equal<Distributed<string | number>, boolean>>;
type MixedW = Expect<Equal<Wrapped<string | number>, false>>;
type NeverD = Expect<Equal<Distributed<never>, never>>;
type NeverW = Expect<Equal<Wrapped<never>, true>>;
type BooleanD = Expect<Equal<Distributed<boolean>, false>>;
type BooleanW = Expect<Equal<Wrapped<boolean>, false>>;
type SingletonD = Expect<Equal<Distributed<string>, true>>;
type SingletonW = Expect<Equal<Wrapped<string>, true>>;
declare const mixedDistributed: Distributed<string | number>;
const /* @expect-error TS2322:start */mustBeTrue/* @expect-error TS2322:end */: true = mixedDistributed;
const wrappedFalse: false = null as unknown as Wrapped<string | number>;
` });
  assert.equal(result.ok, true, JSON.stringify(result.diagnostics));
});

test('[issue-150] assertion call narrows only with an explicitly annotated assertion target', async t => {
  const inferred = await run(t, { 'inferred.ts': `
declare const input: unknown;
const isString = (value: unknown): asserts value is string => {
  if (typeof value !== "string") throw new Error("Expected string");
};
/* @expect-error TS2775:start */isString/* @expect-error TS2775:end */(input);
/* @expect-error TS18046:start */input/* @expect-error TS18046:end */.toUpperCase();
` });
  assert.equal(inferred.ok, true, JSON.stringify(inferred.diagnostics));
  const annotated = await run(t, { 'annotated.ts': `
declare const input: unknown;
type IsString = (value: unknown) => asserts value is string;
const isString: IsString = value => {
  if (typeof value !== "string") throw new Error("Expected string");
};
isString(input);
input.toUpperCase();
` });
  assert.equal(annotated.ok, true, JSON.stringify(annotated.diagnostics));
});

test('[issue-153] conflicting named intersection is accepted while interface extension is rejected with TS2320', async t => {
  const result = await run(t, { 'intersection.ts': `
type Left = { value: string };
type Right = { value: number };
type Combined = Left & Right;
interface ILeft { value: string }
interface IRight { value: number }
interface /* @expect-error TS2320:start */ICombined/* @expect-error TS2320:end */ extends ILeft, IRight {}
` });
  assert.equal(result.ok, true, JSON.stringify(result.diagnostics));
});


test('[issue-156] overload signatures reject union call and Parameters tuple that the union signature accepts', async t => {
  const overload = await run(t, { 'overload.ts': `
function select(v: string): number;
function select(v: number): number;
function select(v: string | number): number { return typeof v === 'number' ? v : v.length; }
select('a');
select(1);
select(/* @expect-error TS2769:start */Math.random() < 0.5 ? 'a' : 1/* @expect-error TS2769:end */);
const tuple: Parameters<typeof select> = [/* @expect-error TS2322:start */'a'/* @expect-error TS2322:end */];
` });
  assert.equal(overload.ok, true, JSON.stringify(overload.diagnostics));
  const union = await run(t, { 'union.ts': `
function select(v: string | number): number { return typeof v === 'number' ? v : v.length; }
select('a');
select(1);
select(Math.random() < 0.5 ? 'a' : 1);
const tuple: Parameters<typeof select> = ['a'];
` });
  assert.equal(union.ok, true, JSON.stringify(union.diagnostics));
});

test('[issue-152] Array.at requires es2022.array under ES2020 but not under ES2022', async t => {
  const withReference = await run(t, { 'array-at.ts': `/// <reference lib="es2022.array" />
const values: number[] = [];
values.at(0);
` }, { lib: ['ES2020'] });
  assert.equal(withReference.ok, true, JSON.stringify(withReference.diagnostics));
  const withoutReference = await run(t, { 'array-at.ts': `const values: number[] = [];
values./* @expect-error TS2550:start */at/* @expect-error TS2550:end */(0);
` }, { lib: ['ES2020'] });
  assert.equal(withoutReference.ok, true, JSON.stringify(withoutReference.diagnostics));
  const es2022 = await run(t, { 'array-at.ts': `const values: number[] = [];
values.at(0);
` }, { lib: ['ES2022'] });
  assert.equal(es2022.ok, true, JSON.stringify(es2022.diagnostics));
});

test('[issue-133] direct and accumulator recursive tuple aliases produce equal results across representative inputs', async t => {
  const result = await run(t, { 'recursive.ts': `${exactTypes}
type Chars<S> = S extends readonly [infer H, ...infer R] ? H | Chars<R> : never;
type CharsAcc<S, A = never> = S extends readonly [infer H, ...infer R] ? CharsAcc<R, A | H> : A;
type A0 = Expect<Equal<Chars<readonly []>, CharsAcc<readonly []>>>;
type A1 = Expect<Equal<Chars<readonly ['a']>, CharsAcc<readonly ['a']>>>;
type A2 = Expect<Equal<Chars<readonly ['a', 'b']>, CharsAcc<readonly ['a', 'b']>>>;
type A3 = Expect<Equal<Chars<readonly [1, 'x', true]>, CharsAcc<readonly [1, 'x', true]>>>;
` }, { strict: true }, ({ ts, program, checker }) => {
    const source = program.getSourceFiles().find(file => file.fileName.endsWith('recursive.ts'));
    const aliases = new Map(source.statements.filter(node => ts.isTypeAliasDeclaration(node) && ['Chars', 'CharsAcc'].includes(node.name.text)).map(node => [node.name.text, node]));
    return Object.fromEntries([...aliases].map(([name, declaration]) => {
      const owner = checker.getSymbolAtLocation(declaration.name);
      let recursive = 0;
      const visit = node => {
        if (ts.isTypeReferenceNode(node) && ts.isIdentifier(node.typeName) && node.typeName.text === name && checker.getSymbolAtLocation(node.typeName) === owner) recursive += 1;
        ts.forEachChild(node, visit);
      };
      visit(declaration.type);
      return [name, recursive > 0];
    }));
  });
  assert.equal(result.ok, true, JSON.stringify(result.diagnostics));
  assert.deepEqual(result.inspection, { Chars: true, CharsAcc: true });
});
