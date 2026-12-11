# Compact 2-of-3

`contracts/qvitrn-committee-7.compact` is an application committee. It is not Midnight's maintenance authority, and it is not a change to `qvitrn-hybrid-7.compact`.

hybrid-7's ledger layout is already deployed. Adding seats there would make the source a different contract from runs 15 and 17. Those runs replaced verifier keys through the node maintenance authority. Compact cannot make that call.

What this circuit does:

- Three seats enroll by proving the preimage of each seat hash.
- Threshold is 2. `approve` names two different seat numbers in public and proves the preimage of each named seat.
- One seat, the same seat twice, an outsider, an empty hash, a replay, and an unenrolled committee are refused.
- The call stores `approvedVerifier` (a hash) and increments `appCounter`.
- `proofTag` is set to `ec-snark` in the constructor. No circuit writes it.

What it does not do:

- It does not insert a verifier key.
- It does not replace the proof system. Compact 0.37.0 has no `mlDsa65Verify`. The compiler rejects that call.
- It does not re-key hybrid-6 or the frozen lost-key contracts.
- It is not two named holders signing a maintenance update. That custody rehearsal is still not done.
- It is not a Preview deploy.

`npm test` compiles it with `--skip-zk` and executes enroll and approve in the Compact runtime. That execution is not a chain pass.

zkir-v3 then wrote proving keys for `enroll` and `approve`. These hashes are of the local verifier files. They are not on-chain verifier keys, and no committee inserted them.

- `enroll` verifier SHA-256 `f93812bccbd9987f86154fb348e598cdc98b2cba57ee0c311063f87370eb8b6c`
- `approve` verifier SHA-256 `49a0df87844325ae2b7c469cacd14c673cd36d45d571c88bac8849baa22e1319`
