import assert from "node:assert/strict";
import test from "node:test";
import { claimsProblems, gatedPhraseAllowed } from "./claims-check.mjs";

test("the claims check finds no blocked gated phrase", () => {
  assert.deepEqual(claimsProblems(), []);
});

test("a pass is not enough to allow the gated phrase", () => {
  assert.equal(gatedPhraseAllowed({ status: "pass" }), false);
  assert.equal(gatedPhraseAllowed({ status: "pass", independentReproduction: false }), false);
  assert.equal(gatedPhraseAllowed({ status: "pass", independentReproduction: true }), true);
  assert.equal(gatedPhraseAllowed({ status: "blocked", independentReproduction: true }), false);
});
