# Reproduce the hybrid-7 rehearsal

Preview only. Use your own fee wallet. Do not put a seed in the repository, a log, or an issue.

## What a pass is

The same nine steps as [rehearsal.md](rehearsal.md). The record status is `pass` only when each chain step has a public transaction reference, one committee key is refused, two keys replace every verifier key, the application state hash does not change, the old artifacts fail in the client, the new artifacts spend, rollback restores the old artifacts, the committee counter increments, and an empty committee refuses a later replacement.

The Actions conclusion must also be `success`. A cancelled job is not a pass.

One completed pass is not an outside review. Do not use a stronger word for this result until a reviewer has reproduced it.

## Run it

1. Clone `BikramBiswas786/qvitrn-mode1` at `agent/61-hybrid7`. After the follow-up that records run 17 is merged, that branch contains the indexer retries, the ledger-v9 state decode, and the per-stage readback. `patch-rehearsal.py` exits 0 when `function publicReadback` is already in `scripts/hybrid7/run-rehearsal.mjs`.
2. Put a Preview fee-wallet file at `~/.qvitrn/wallet.json` with `network` set to `preview` and a 64-hex or 128-hex `seed`. That file stays outside the clone.
3. Install Compact 0.37.0 and run `sh scripts/hybrid7/compile-keys.sh` for `contracts/qvitrn-hybrid-7.compact` and `contracts/qvitrn-hybrid-7b.compact`.
4. Start proof server `midnightntwrk/proof-server:9.0.2` on `127.0.0.1:6300`.
5. Run `node scripts/hybrid7/run-rehearsal.mjs`.
6. Read `evidence/rehearsal.json`. Status `pass`, `blocked`, or `fail` is the result. A tooling failure is `blocked`. A failed check is `fail`. Allow at most two retries, and fix tooling only.

These two completed passes are two runs of the same pipeline, not an independent reproduction. Both used this account, this wallet, and this workflow.

- [Run 48614647270](https://github.com/biswasbikram016/qvitrn-prove-run/actions/runs/48614647270) (run 15), conclusion `success`. Contract `96da92585feb8370201cb3b7a7c62e5d325aaeda01f9376d0eff953cf6c8059a`.
- [Run 48718620320](https://github.com/biswasbikram016/qvitrn-prove-run/actions/runs/48718620320) (run 17), conclusion `success`. Contract `a0abc88db08d6c088f761ff9f0677dba80a799464ebcd9e825fdffc8108cf1ce`, deploy `00a50dd9290086b2b5e0974740922c777015821a478f3367fa259bd6e17973ed5d`, block 490980. The hardened copy is [evidence/rehearsal-run17.json](../../evidence/rehearsal-run17.json). `independentReproduction` is false.

[Run 48655237855](https://github.com/biswasbikram016/qvitrn-prove-run/actions/runs/48655237855) is run 16. Its conclusion is `cancelled`, not `success`. It is not a pass. An uploaded JSON from that job is not a completed reproduction.

The pass-criteria strings are unchanged between run 15 and run 17. Their SHA-256 is `55e2c58ece82b09f7a01a8cef7747fe7e99e1a5c33a0c821f858335069e6187c`.

An independent reproduction is a different person running these steps with their own wallet. That has not happened. Do not set `independentReproduction` from this pipeline.

## Known labels

Run 15 and run 17 both recorded step 3 node code 136 and step 8 node code 134. Step 5 old artifacts failed in the client (`ZKArtifactNotFoundError`), not at the node. Committee verifying-key SHA-256 and on-chain verifier-key SHA-256 were not printed after every step. The next run writes those readbacks into the record. The 2-of-3 committee is Midnight's maintenance authority. It is not a circuit in `qvitrn-hybrid-7.compact`, and this source cannot change the proof system.
