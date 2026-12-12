import test from "node:test";
import assert from "node:assert/strict";
import { mkdtempSync, writeFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { loadEvidencePolicy, selectEvidence } from "../src/evidence-policy.mjs";
test("malformed evidence entries are rejected with an actionable diagnostic", () => {
  const dir = mkdtempSync(join(tmpdir(), "jev-evidence-"));
  try {
    const file = join(dir, "policy.json");
    for (const entry of [null, 42, "invalid", []]) {
      const policy = { schemaVersion: 1, rules: [{ taskType: "general" }, entry] };
      writeFileSync(file, JSON.stringify(policy));
      assert.throws(() => loadEvidencePolicy(file), /rule at index 1/);
      assert.throws(() => selectEvidence({ policy, taskType: "general", cli: "claude" }), /rule at index 1/);
    }
    writeFileSync(file, JSON.stringify({ schemaVersion: 1, rules: [] }));
    assert.equal(selectEvidence({ policy: loadEvidencePolicy(file), taskType: "general", cli: "claude" }).kind, "fallback");
  } finally { rmSync(dir, { recursive: true, force: true }); }
});
