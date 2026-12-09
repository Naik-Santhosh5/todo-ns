import test from "node:test";
import assert from "node:assert/strict";
import { safeReturnTo } from "../src/lib/auth/safe-return-to.js";

test("keeps a local path with query and hash", () => {
  assert.equal(safeReturnTo("/app/tasks?view=today#task"), "/app/tasks?view=today#task");
});

test("rejects external and protocol-relative destinations", () => {
  assert.equal(safeReturnTo("https://example.com"), "/app");
  assert.equal(safeReturnTo("//example.com"), "/app");
  assert.equal(safeReturnTo("/\\example.com"), "/app");
});

test("rejects malformed inputs and uses the supplied fallback", () => {
  assert.equal(safeReturnTo(null), "/app");
  assert.equal(safeReturnTo("/ok", "/welcome"), "/ok");
  assert.equal(safeReturnTo("https://example.com", "/welcome"), "/welcome");
});
