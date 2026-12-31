import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

/** Fixed schema prefix. Everything the suites create lives under `gwtest/`. */
export const NS = "gwtest";
export const OBJECT_TYPES = ["user", "group", "folder", "document"] as const;

const fixturesDir = fileURLToPath(new URL("../../fixtures/", import.meta.url));
const read = (name: string): string => readFileSync(`${fixturesDir}${name}`, "utf8");

export const schemaText = (): string => read("schema.zed").replaceAll("{{ns}}", NS);

export interface ObjectRef {
  type: string;
  id: string;
}

export interface RelationshipFixture {
  resource: ObjectRef;
  relation: string;
  subject: ObjectRef;
  subjectRelation?: string;
  caveat?: { name: string; context?: Record<string, unknown> };
}

export interface CheckFixture {
  resource: string;
  permission: string;
  subject: string;
  context?: Record<string, unknown>;
  expect: "HAS_PERMISSION" | "NO_PERMISSION" | "CONDITIONAL_PERMISSION";
}

export interface LookupResourcesFixture {
  resourceType: string;
  permission: string;
  subject: string;
  expect: string[];
}

export interface LookupSubjectsFixture {
  resource: string;
  permission: string;
  subjectType: string;
  expect: string[];
}

export interface ChecksFixture {
  checks: CheckFixture[];
  lookupResources: LookupResourcesFixture[];
  lookupSubjects: LookupSubjectsFixture[];
}

export function parseObject(value: string): ObjectRef {
  const index = value.indexOf(":");
  if (index < 1) throw new Error(`bad object reference: ${value}`);
  return { type: value.slice(0, index), id: value.slice(index + 1) };
}

const RELATIONSHIP = /^(\w+):([^#@\s]+)#(\w+)@(\w+):([^#\s[]+)(?:#(\w+))?(?:\[(\w+)(?::(\{.*\}))?\])?$/;

export function parseRelationship(line: string): RelationshipFixture {
  const match = RELATIONSHIP.exec(line.trim());
  if (!match) throw new Error(`bad relationship: ${line}`);
  const [, type, id, relation, subjectType, subjectId, subjectRelation, caveat, context] = match;
  return {
    resource: { type: type as string, id: id as string },
    relation: relation as string,
    subject: { type: subjectType as string, id: subjectId as string },
    ...(subjectRelation ? { subjectRelation } : {}),
    ...(caveat ? { caveat: { name: caveat, ...(context ? { context: JSON.parse(context) } : {}) } } : {}),
  };
}

export const loadRelationships = (): RelationshipFixture[] =>
  read("relationships.txt")
    .split("\n")
    .map((line) => line.trim())
    .filter((line) => line !== "" && !line.startsWith("#"))
    .map(parseRelationship);

export const loadChecks = (): ChecksFixture => JSON.parse(read("checks.json")) as ChecksFixture;

export const qualify = (type: string): string => `${NS}/${type}`;

export const toApiObject = (ref: ObjectRef) => ({ objectType: qualify(ref.type), objectId: ref.id });

export function toApiRelationship(r: RelationshipFixture) {
  return {
    resource: toApiObject(r.resource),
    relation: r.relation,
    subject: {
      object: toApiObject(r.subject),
      ...(r.subjectRelation ? { optionalRelation: r.subjectRelation } : {}),
    },
    ...(r.caveat
      ? {
          optionalCaveat: {
            caveatName: qualify(r.caveat.name),
            ...(r.caveat.context ? { context: r.caveat.context } : {}),
          },
        }
      : {}),
  };
}
