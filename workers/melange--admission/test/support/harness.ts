import { loadChecks, loadRelationships, NS, OBJECT_TYPES, schemaText, toApiRelationship } from "./fixtures";
import type { SpiceClient } from "./spicedb-client";

/** Opt-in guard: the suites write a schema and relationships, so they must never run by accident. */
export function requireDestructiveOptIn(): void {
  if (process.env.ALLOW_DESTRUCTIVE_TESTS !== "1") {
    throw new Error(
      "These suites WRITE a schema and relationships to the target SpiceDB. " +
        "Point them only at a disposable environment and set ALLOW_DESTRUCTIVE_TESTS=1.",
    );
  }
}

/** Aborts if the target already holds definitions that are not ours. */
export async function assertOnlyTestSchema(client: SpiceClient, label: string): Promise<void> {
  const response = await client.schemaRead();
  if (response.status === 404) return; // no schema yet
  if (response.status !== 200) {
    throw new Error(`${label}: schema read failed with HTTP ${response.status}: ${JSON.stringify(response.body)}`);
  }
  const text: string = response.body.schemaText ?? "";
  const foreign = [...text.matchAll(/^(?:definition|caveat)\s+(\S+)/gm)]
    .map((match) => match[1] as string)
    .filter((name) => !name.startsWith(`${NS}/`));
  if (foreign.length > 0) {
    throw new Error(
      `${label} holds definitions outside the "${NS}/" namespace (${foreign.join(", ")}). ` +
        "Refusing to overwrite a schema that is not a test schema.",
    );
  }
}

/** Writes the fixture schema and relationships. Returns the write's consistency token. */
export async function loadFixtures(client: SpiceClient, label: string): Promise<string> {
  requireDestructiveOptIn();
  await assertOnlyTestSchema(client, label);
  const schema = await client.schemaWrite(schemaText());
  if (schema.status !== 200) throw new Error(`${label}: schema write failed: ${JSON.stringify(schema.body)}`);
  const written = await client.writeRelationships(loadRelationships().map(toApiRelationship));
  if (written.status !== 200) throw new Error(`${label}: relationship write failed: ${JSON.stringify(written.body)}`);
  return written.body.writtenAt.token as string;
}

export async function cleanupFixtures(client: SpiceClient): Promise<void> {
  for (const type of OBJECT_TYPES) {
    await client.deleteRelationships(`${NS}/${type}`);
  }
}

export interface Matrix {
  schema: string[];
  relationships: string[];
  checks: unknown[];
  checkBulk: unknown;
  lookupResources: unknown[];
  lookupSubjects: unknown[];
}

const stripTokens = (value: unknown): unknown =>
  JSON.parse(
    JSON.stringify(value, (key, item) =>
      ["checkedAt", "readAt", "writtenAt", "lookedUpAt", "afterResultCursor", "deletedAt"].includes(key)
        ? undefined
        : item,
    ),
  );

/** Runs every fixture query and returns a normalised, token-free snapshot for comparison. */
export async function collectMatrix(client: SpiceClient): Promise<Matrix> {
  const fixtures = loadChecks();

  const schemaRead = await client.schemaRead();
  const schema = String(schemaRead.body.schemaText ?? "")
    .split(/\n\s*\n/)
    .map((block) => block.trim())
    .sort();

  const relationships: string[] = [];
  for (const type of OBJECT_TYPES) {
    for (const item of (await client.readRelationships(`${NS}/${type}`)) as any[]) {
      const r = item.relationship;
      const caveat = r.optionalCaveat
        ? `[${r.optionalCaveat.caveatName}:${JSON.stringify(r.optionalCaveat.context ?? {})}]`
        : "";
      const subjectRelation = r.subject.optionalRelation ? `#${r.subject.optionalRelation}` : "";
      relationships.push(
        `${r.resource.objectType}:${r.resource.objectId}#${r.relation}@${r.subject.object.objectType}:${r.subject.object.objectId}${subjectRelation}${caveat}`,
      );
    }
  }
  relationships.sort();

  const checks = [];
  for (const check of fixtures.checks) {
    const result = await client.check(check.resource, check.permission, check.subject, {
      ...(check.context ? { context: check.context } : {}),
    });
    checks.push({ check, status: result.status, body: stripTokens(result.body) });
  }

  const checkBulk = stripTokens(
    (
      await client.checkBulk(
        fixtures.checks
          .filter((c) => !c.context)
          .map(({ resource, permission, subject }) => ({ resource, permission, subject })),
      )
    ).body,
  );

  const lookupResources = [];
  for (const lookup of fixtures.lookupResources) {
    lookupResources.push({
      lookup,
      ids: await client.lookupResources(lookup.resourceType, lookup.permission, lookup.subject),
    });
  }
  const lookupSubjects = [];
  for (const lookup of fixtures.lookupSubjects) {
    lookupSubjects.push({
      lookup,
      ids: await client.lookupSubjects(lookup.resource, lookup.permission, lookup.subjectType),
    });
  }

  return { schema, relationships, checks, checkBulk, lookupResources, lookupSubjects };
}
