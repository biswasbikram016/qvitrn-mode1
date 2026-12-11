import test from "node:test";
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { existsSync } from "node:fs";
import { pad, start, view, witness } from "./lib/circuit-session.mjs";

if (!existsSync(new URL("../managed/committee7/contract/index.js", import.meta.url))) {
  const compiled = spawnSync(
    "compact",
    ["compile", "--skip-zk", "contracts/qvitrn-committee-7.compact", "managed/committee7"],
    { stdio: "inherit" },
  );
  assert.equal(compiled.status, 0);
}

const { Contract, pureCircuits, ledger } = await import("../managed/committee7/contract/index.js");

const s0 = pad("seat-0");
const s1 = pad("seat-1");
const s2 = pad("seat-2");
const outsider = pad("outsider");
const hashA = pad("verifier-hash-a");
const hashB = pad("verifier-hash-b");

function witnesses(left, right) {
  return {
    seatSecret0: witness(s0),
    seatSecret1: witness(s1),
    seatSecret2: witness(s2),
    leftSecret: witness(left),
    rightSecret: witness(right),
  };
}

function tagOf(ctx) {
  return Buffer.from(view(ledger, ctx).proofTag).toString("hex");
}

async function enrolled() {
  const session = await start(Contract, witnesses(s0, s1), []);
  const k0 = pureCircuits.keyOf(session.self, s0);
  const k1 = pureCircuits.keyOf(session.self, s1);
  const k2 = pureCircuits.keyOf(session.self, s2);
  const ctx = (await session.contract.circuits.enroll(session.ctx, k0, k1, k2)).context;
  return { ...session, ctx, k0, k1, k2 };
}

test("three seats enroll at threshold 2 and the proof tag stays ec-snark", async () => {
  const { ctx } = await enrolled();
  const book = view(ledger, ctx);
  assert.equal(book.enrolled, true);
  assert.equal(book.appThreshold, 2n);
  assert.equal(book.seatCount, 3n);
  assert.equal(book.appCounter, 0n);
  assert.equal(tagOf(ctx), Buffer.from(pad("ec-snark")).toString("hex"));
  assert.notEqual(Buffer.from(book.seat0).toString("hex"), Buffer.from(book.seat1).toString("hex"));
  assert.notEqual(Buffer.from(book.seat0).toString("hex"), Buffer.from(book.seat2).toString("hex"));
});

test("one seat, a repeated seat, an outsider, and an empty hash are refused", async () => {
  const { ctx } = await enrolled();
  const one = new Contract(witnesses(s0, s0));
  const stranger = new Contract(witnesses(s0, outsider));
  const blank = new Contract(witnesses(s0, s1));
  const swapped = new Contract(witnesses(s1, s0));
  await assert.rejects(() => one.circuits.approve(ctx, 0n, 0n, hashA, 0n), /same seat|auth/);
  await assert.rejects(() => stranger.circuits.approve(ctx, 0n, 1n, hashA, 0n), /auth/);
  await assert.rejects(() => blank.circuits.approve(ctx, 0n, 1n, pad(""), 0n), /empty verifier/);
  await assert.rejects(() => swapped.circuits.approve(ctx, 0n, 1n, hashA, 0n), /auth/);
  await assert.rejects(() => blank.circuits.approve(ctx, 0n, 3n, hashA, 0n), /seat/);
  assert.equal(view(ledger, ctx).appCounter, 0n);
  assert.equal(tagOf(ctx), Buffer.from(pad("ec-snark")).toString("hex"));
});

test("each pair of seats records a verifier hash and does not change the proof tag", async () => {
  const session = await enrolled();
  let ctx = session.ctx;
  const before = tagOf(ctx);
  const calls = [
    [s0, s1, 0n, 1n, hashA],
    [s2, s0, 2n, 0n, hashB],
    [s1, s2, 1n, 2n, pad("verifier-hash-c")],
  ];
  for (let i = 0; i < calls.length; i++) {
    const [left, right, leftSeat, rightSeat, hash] = calls[i];
    const caller = new Contract(witnesses(left, right));
    ctx = (await caller.circuits.approve(ctx, leftSeat, rightSeat, hash, BigInt(i))).context;
    const book = view(ledger, ctx);
    assert.equal(book.appCounter, BigInt(i + 1));
    assert.equal(Buffer.from(book.approvedVerifier).toString("hex"), Buffer.from(hash).toString("hex"));
    assert.equal(tagOf(ctx), before);
  }
  const replay = new Contract(witnesses(s0, s1));
  await assert.rejects(() => replay.circuits.approve(ctx, 0n, 1n, hashA, 0n), /replay/);
  await assert.rejects(() => replay.circuits.approve(ctx, 0n, 1n, hashA, 2n), /replay/);
  assert.equal(view(ledger, ctx).appCounter, 3n);
});

test("an unenrolled committee and a bad enroll secret are refused", async () => {
  const session = await start(Contract, witnesses(s0, s1), []);
  const caller = new Contract(witnesses(s0, s1));
  await assert.rejects(() => caller.circuits.approve(session.ctx, 0n, 1n, hashA, 0n), /enrolled/);
  const k0 = pureCircuits.keyOf(session.self, s0);
  const k1 = pureCircuits.keyOf(session.self, s1);
  const k2 = pureCircuits.keyOf(session.self, s2);
  const bad = new Contract({
    ...witnesses(s0, s1),
    seatSecret2: witness(outsider),
  });
  await assert.rejects(() => bad.circuits.enroll(session.ctx, k0, k1, k2), /auth/);
  assert.equal(view(ledger, session.ctx).enrolled, false);
  assert.equal(view(ledger, session.ctx).seatCount, 3n);
});
