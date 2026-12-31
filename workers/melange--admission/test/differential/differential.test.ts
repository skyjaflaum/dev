/**
 * Differential test: the stack under test (gateway -> container -> Neon/Postgres) must answer every
 * fixture query exactly like a plain, disposable reference SpiceDB of the same version.
 *
 *   GATEWAY_BASE_URL / GATEWAY_API_KEY      the stack under test
 *   REFERENCE_BASE_URL / REFERENCE_API_KEY  a throwaway SpiceDB (compose `spicedb-ref`, memory datastore)
 *   ALLOW_DESTRUCTIVE_TESTS=1               both targets receive the test schema and relationships
 *
 * Zedtokens and cursors are stripped before comparison; everything else must be identical.
 */
import { afterAll, describe, expect, it } from "vitest";
import { cleanupFixtures, collectMatrix, loadFixtures } from "../support/harness";
import { SpiceClient } from "../support/spicedb-client";

const target = { url: process.env.GATEWAY_BASE_URL, key: process.env.GATEWAY_API_KEY };
const reference = { url: process.env.REFERENCE_BASE_URL, key: process.env.REFERENCE_API_KEY };
const enabled = Boolean(target.url && target.key && reference.url && reference.key);

describe.skipIf(!enabled)("differential: gateway stack vs reference SpiceDB", () => {
  const targetClient = new SpiceClient(target.url as string, target.key as string);
  const referenceClient = new SpiceClient(reference.url as string, reference.key as string);

  afterAll(async () => {
    await Promise.allSettled([cleanupFixtures(targetClient), cleanupFixtures(referenceClient)]);
  });

  it("answers the full fixture matrix identically", async () => {
    await Promise.all([loadFixtures(targetClient, "target"), loadFixtures(referenceClient, "reference")]);
    const [actual, expected] = await Promise.all([collectMatrix(targetClient), collectMatrix(referenceClient)]);

    // Compare section by section so a failure points at the diverging API.
    expect(actual.schema, "schema").toEqual(expected.schema);
    expect(actual.relationships, "relationships").toEqual(expected.relationships);
    expect(actual.checks, "checks").toEqual(expected.checks);
    expect(actual.checkBulk, "checkBulk").toEqual(expected.checkBulk);
    expect(actual.lookupResources, "lookupResources").toEqual(expected.lookupResources);
    expect(actual.lookupSubjects, "lookupSubjects").toEqual(expected.lookupSubjects);
    expect(actual.relationships.length).toBeGreaterThan(0);
  });

  it("matches the reference after incremental writes and deletes", async () => {
    const mutate = async (client: SpiceClient) => {
      await client.writeRelationships([
        {
          resource: { objectType: "gwtest/document", objectId: "spec" },
          relation: "banned",
          subject: { object: { objectType: "gwtest/user", objectId: "carol" } },
        },
      ]);
      await client.writeRelationships(
        [
          {
            resource: { objectType: "gwtest/document", objectId: "spec" },
            relation: "banned",
            subject: { object: { objectType: "gwtest/user", objectId: "bob" } },
          },
        ],
        "OPERATION_DELETE",
      );
      return collectMatrix(client);
    };
    const [actual, expected] = await Promise.all([mutate(targetClient), mutate(referenceClient)]);
    expect(actual).toEqual(expected);
    // Sanity: the mutation really changed the answers (bob regained access, carol lost it).
    const spec = actual.lookupSubjects.find((l: any) => l.lookup.resource === "document:spec") as any;
    expect(spec.ids).toEqual(["alice", "bob", "erin"]);
  });
});
