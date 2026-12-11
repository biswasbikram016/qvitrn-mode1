import assert from "node:assert/strict";
import { mkdtempSync, readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { spawnSync } from "node:child_process";
import test from "node:test";

const source = readFileSync(new URL("../contracts/qvitrn-committee-7.compact", import.meta.url), "utf8");
const hybrid7 = readFileSync(new URL("../contracts/qvitrn-hybrid-7.compact", import.meta.url), "utf8");

test("committee-7 is a compact 2-of-3 and does not switch the proof system", () => {
  assert.match(source, /appThreshold = 2/);
  assert.match(source, /seatCount = 3/);
  assert.match(source, /export circuit enroll/);
  assert.match(source, /export circuit approve/);
  assert.match(source, /same seat/);
  assert.match(source, /It does not insert a Midnight verifier key/);
  assert.match(source, /does not change the proof system/);
  assert.match(source, /proofTag = pad\(32, "ec-snark"\)/);
  assert.equal(source.split("proofTag =").length - 1, 1);
  assert.doesNotMatch(source, /mlDsa65Verify\(/);
  assert.doesNotMatch(source, /VerifierKeyInsert/);
  assert.doesNotMatch(source, /export circuit replace/);
});

test("hybrid-7 stays register, spend, and exit", () => {
  assert.doesNotMatch(hybrid7, /export ledger seat0/);
  assert.doesNotMatch(hybrid7, /export circuit approve/);
  assert.doesNotMatch(hybrid7, /mlDsa65Verify\(/);
  assert.match(hybrid7, /It is not a circuit edit/);
});

test("the compiler rejects a proof-system switch", () => {
  const dir = mkdtempSync(join(tmpdir(), "qvitrn-probe-"));
  const src = join(dir, "probe.compact");
  writeFileSync(
    src,
    `pragma language_version 0.29.0;
import CompactStandardLibrary;
export circuit switchProof(message: Bytes<32>, sig: Bytes<32>, pk: Bytes<32>): [] {
  assert(mlDsa65Verify(message, sig, pk), "pq");
}
`,
  );
  const compiled = spawnSync("compact", ["compile", "--skip-zk", src, join(dir, "out")], { encoding: "utf8" });
  assert.notEqual(compiled.status, 0);
  const text = `${compiled.stdout}\n${compiled.stderr}`;
  assert.match(text, /mlDsa65Verify/);
});
