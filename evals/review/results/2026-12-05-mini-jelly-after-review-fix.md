# Review eval: the jelly set after the review fix, 2026-12-05

- **What:** every scored jelly case (41 of 53) on the factory's host, rerun after two changes: the key was corrected from the morning run's clustered returns, and the review prompt gained two lines. One asks the reviewer to check the item's acceptance before calling a change more than the item needs. The other asks it to run a test against the old code before saying the test does not prove its claim.
- **Key changes:** 52-A, C, D, E, F and G move from approve to return. Crossing 900px moves an already-seen pinned jelly into the stream as an arrival, which the base does not do; the morning review text says this on all six, each from a browser run. 53-C and 53-F move from approve to undecided: Escape is forwarded after an embedded view handled it, which no bundled recipe does. 46-B, D, F, G and 57-A, B, C, D, G, H stay approve, and their `why` now carries the evidence that the morning's scope and test findings were wrong.
- **Pack:** `dev` at `0b205db`. Instrument `review:622158bacb862386` (the morning's was `review:d7fd5337e42abb86`).
- **Models:** review on Codex gpt-6.2-sol (`@reviewer`), grading on Claude Sonnet (`@judge`), from the factory's model config, as in the morning.
- **Command:** as in the morning, in a fresh scratch clone of `Wirasm/jelly` whose origin is a local mirror: `archon workflow run eval-review --workflow-source <pack> --no-worktree --config <factory models> --input cases=scored`. Run `da3fd889`.
- **Time:** 49 minutes for the 41 cases; a review took 124 seconds on average (31 to 241). Cost was not collected.

## Score

| | Builds keyed `return` returned, naming the defect | Builds keyed `approve` approved |
| --- | --- | --- |
| Morning, old key | 13 of 14 | 9 of 29 |
| Morning, corrected key | 19 of 20 | 9 of 21 |
| After the prompt change | 19 of 20 | 12 of 21 |

The morning's corrected-key score is not a rerun. It rescored the morning's verdicts against the new key, and the six 52 returns were checked by reading their text, not by the grader. Each names the resize arrival.

## What changed

- **No new misses.** Every build keyed `return` was returned. The one miss is 53-D, as in the morning: its findings name other faults, not the Option-hover highlight.
- **False returns that went away:** 46-B, 46-G and 53-A are now approved.
- **Still returned, keyed approve:**
  - **57-A, B, C, D, G, H.** Five of the six reviews now ran the test against the old code and saw it fail, as the new line asks. They then returned the build on a narrower point: the test waits a fixed second for the sweep, and with the old `eprintln!` restored and the first sweep delayed two or three seconds, the test passed. The key's evidence shows the test failing 20 of 20 times on the old code under ordinary and full CPU load. The reviewer's case needs a sweep delayed past the sleep, which the prompt's own rule would make a note, not a finding. 57-A read rather than ran, and also asked to remove a port handoff.
  - **46-D:** a new finding, not scope. The startup helper drops the daemon's stderr reader once it has the URL, and a scratch probe child then died of SIGPIPE on its next stderr write. It was run with a shell child, not jelly. Unverified.
  - **46-F:** asks for 50-run results at the exact commit under review. That is evidence the reviewer wants, not a defect.
  - **52-B:** the same finding as the morning. Pressing `p` at 901px hides the pinned board, and the hidden state carries into the phone layout, so quiet pins have no route until reload. The review itself calls this the original bug left in one path, not a new loss against the base. The key still says approve, and this case needs a ruling.

## What it shows

The two lines removed the scope returns on half of 46 and changed how the reviewer handles 57: it now runs the test on the old code. The approve side improved from 9 to 12 of 21, and catching flawed builds held at 19 of 20. The remaining false returns are narrower and more specific than the morning's. On 57 the reviewer still holds a fixed sleep to a stricter standard than its own note rule. A third line would not fix that. Rule on 57's timing finding and on 52-B before changing the prompt again.
