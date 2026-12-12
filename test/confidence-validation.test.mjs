import test from "node:test";
import assert from "node:assert/strict";
import { decide } from "../src/policy.mjs";
const base = { prompt: "Summarize code", current: "opus", available: ["haiku", "sonnet", "opus"], contextTokens: 100 };
test("invalid confidence cannot authorize an ordinary downgrade", () => {
  for (const confidence of [undefined, null, NaN, Infinity, -0.1, 1.1, "0.95"]) {
    const result = decide({ ...base, jev: { choice: "haiku", confidence } });
    assert.equal(result.tier, "opus");
    assert.equal(result.changed, false);
    assert.match(result.reason, /invalid-confidence/);
  }
  assert.equal(decide({ ...base, jev: { choice: "haiku", confidence: 0.95 } }).tier, "haiku");
  assert.equal(decide({ ...base, jev: { choice: "haiku", confidence: 0 } }).tier, "opus");
});
test("enforced evidence keeps its separate path", () => {
  assert.equal(decide({ ...base, jev: { choice: "haiku", confidence: null, evidence: { enforced: true } } }).tier, "haiku");
});
