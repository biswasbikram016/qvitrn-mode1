# Repository map

The canonical source is [BikramBiswas786/qvitrn-mode1](https://github.com/BikramBiswas786/qvitrn-mode1), branch `agent/61-hybrid7`. Pull request 42 merged the run 15 evidence onto that branch. This login still cannot push to the canonical repository. Follow-up commits go to [biswasbikram016/qvitrn-mode1](https://github.com/biswasbikram016/qvitrn-mode1). The owner merges them.

Preview proving CI is [biswasbikram016/qvitrn-prove-run](https://github.com/biswasbikram016/qvitrn-prove-run). It exists because the older account ran out of free GitHub-hosted proving minutes. The fee wallet stays outside this repository.

Run 15 evidence is [evidence/rehearsal.json](../evidence/rehearsal.json). The same bytes are kept as [evidence/rehearsal-run15.json](../evidence/rehearsal-run15.json). SHA-256 `0df66c023910d3cbfbe84283e486e2928e85c315842208ac2a11e9110de12769`. Run: [48614647270](https://github.com/biswasbikram016/qvitrn-prove-run/actions/runs/48614647270).

Run 17 is [evidence/rehearsal-run17.json](../evidence/rehearsal-run17.json). It is a second run on a fresh contract, not an independent reproduction. Run: [48718620320](https://github.com/biswasbikram016/qvitrn-prove-run/actions/runs/48718620320).

`node scripts/check-rehearsal.mjs` accepts both records without calling the indexer. `npm run check-evidence` checks the indexed runs.
