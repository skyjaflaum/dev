import { describe, expect, it } from "vitest";
import { extractBearer, isAuthorized } from "../../src/auth";

const req = (authorization?: string) =>
  new Request("https://gw.test/v1/x", { method: "POST", headers: authorization ? { authorization } : {} });

describe("extractBearer", () => {
  it("parses well-formed headers case-insensitively", () => {
    expect(extractBearer("Bearer abc")).toBe("abc");
    expect(extractBearer("bearer   abc  ")).toBe("abc");
  });
  it("rejects anything else", () => {
    expect(extractBearer(null)).toBeUndefined();
    expect(extractBearer("Basic abc")).toBeUndefined();
    expect(extractBearer("Bearer")).toBeUndefined();
    expect(extractBearer("Bearer a b")).toBeUndefined();
  });
});

describe("isAuthorized", () => {
  const keys = ["old-key-0123456789", "new-key-0123456789"];

  it("accepts any configured key (rotation)", async () => {
    expect(await isAuthorized(req("Bearer old-key-0123456789"), keys)).toBe(true);
    expect(await isAuthorized(req("Bearer new-key-0123456789"), keys)).toBe(true);
  });

  it("rejects missing, wrong, prefix and extended tokens", async () => {
    expect(await isAuthorized(req(), keys)).toBe(false);
    expect(await isAuthorized(req("Bearer nope"), keys)).toBe(false);
    expect(await isAuthorized(req("Bearer old-key-012345678"), keys)).toBe(false);
    expect(await isAuthorized(req("Bearer old-key-0123456789x"), keys)).toBe(false);
  });

  it("rejects everything when no keys are configured", async () => {
    expect(await isAuthorized(req("Bearer anything"), [])).toBe(false);
  });
});
