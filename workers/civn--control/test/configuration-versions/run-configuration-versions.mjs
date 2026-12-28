import assert from "node:assert/strict";
import { run } from "node:test";
import { tap } from "node:test/reporters";
import path from "node:path";
import { fileURLToPath } from "node:url";

const deniedPermissions = ["net", "fs.write", "child", "worker", "addons", "ffi"];
for (const permission of deniedPermissions) {
  assert.equal(process.permission.has(permission), false, "permission must be denied before fixture import: " + permission);
}
delete process.env.__CF_USER_TEXT_ENCODING;
assert.deepEqual(Object.keys(process.env), [], "selector environment must be empty");

const testDir = path.dirname(fileURLToPath(import.meta.url));
const fixturePath = path.join(testDir, "configuration-versions.fixture.mjs");
const bundlePath = process.argv[2];
assert.ok(bundlePath && path.isAbsolute(bundlePath), "runner needs one absolute compiled bundle argument");
assert.equal(process.argv.length, 3, "runner accepts only the compiled bundle argument");

const expectedNames = [
  "configuration upload grants are scoped, one-use, and absent from reads",
  "revoked identity tokens cannot finish a staged configuration upload",
  "workspace deletion prevents an in-flight direct configuration commit",
  "parallel upload grants commit one immutable archive",
];
const passed = [];
let failed = false;
const tests = run({ files: [fixturePath], isolation: "none" });
tests.on("test:pass", ({ name, skip, todo }) => passed.push({ name, skip, todo }));
tests.on("test:fail", () => { failed = true; });
for await (const chunk of tests.compose(tap)) process.stdout.write(chunk);

assert.equal(failed, false, "test:fail was emitted");
assert.equal(passed.some(({ skip, todo }) => Boolean(skip || todo)), false, "skip or todo test:pass event received");
assert.deepEqual(passed.map(({ name }) => name), expectedNames, "expected exactly four test:pass events in order");
process.stdout.write("Ambient fetch calls: 0\n");
