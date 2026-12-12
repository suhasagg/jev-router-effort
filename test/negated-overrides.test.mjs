import test from "node:test";
import assert from "node:assert/strict";
import { decide, detectOverride } from "../src/policy.mjs";
test("negative model requests do not become affirmative overrides", () => {
  for (const prompt of ["Do not use Haiku", "Don't switch to Haiku", "Never use haiku", "Do not use luna"]) {
    assert.equal(detectOverride(prompt), null, prompt);
    assert.equal(decide({ prompt, current: "opus", available: ["haiku", "opus"], jev: { choice: "opus", confidence: 0.95 } }).tier, "opus");
  }
});
test("affirmative alternatives and aliases remain supported", () => {
  assert.equal(detectOverride("Do not use Haiku; use Opus"), "opus");
  assert.equal(detectOverride("Don't switch to Haiku, but use Opus"), "opus");
  assert.equal(detectOverride("Use Haiku"), "haiku");
  assert.equal(detectOverride("use luna"), "haiku");
  assert.equal(detectOverride("use Haiku or use Opus"), null);
  assert.equal(detectOverride("use Haiku; never use Haiku"), null);
});
